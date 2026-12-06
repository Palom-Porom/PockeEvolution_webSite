import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadEvolution } from '../src/api.js';

const base = 'https://pokeapi.co/api/v2';
const species = (id, name) => ({ id, name, evolution_chain: {url: `${base}/evolution-chain/999/`}, varieties: [{is_default: true, pokemon: {url: `${base}/pokemon/${id}/`}}] });
const link = (id, children = []) => ({species: {url: `${base}/pokemon-species/${id}/`}, evolves_to: children, evolution_details: []});
const pokemon = {sprites: {front_default: 'sprite.png'}, types: [{type: {name: 'normal'}}], stats: [{stat: {name: 'hp'}, base_stat: 50}]};

test('загрузка ветвящегося семейства, кэш и ошибки', async () => {
  const data = new Map([
    [`${base}/pokemon-species/999/`, species(999, 'root')],
    [`${base}/pokemon-species/998/`, species(998, 'child-a')],
    [`${base}/pokemon-species/997/`, species(997, 'child-b')],
    [`${base}/evolution-chain/999/`, {chain: link(999, [link(998), link(997)])}],
    ...[999, 998, 997].map(id => [`${base}/pokemon/${id}/`, pokemon]),
  ]);
  let calls = 0;
  const previous = globalThis.fetch;
  globalThis.fetch = async url => {
    calls++;
    return data.has(url) ? {ok: true, status: 200, json: async () => data.get(url)} : {ok: false, status: 404};
  };
  try {
    const result = await loadEvolution('998');
    assert.equal(result.searchedId, 998);
    assert.equal(result.tree.id, 999);
    assert.deepEqual(result.tree.children.map(n => n.id), [998, 997]);
    assert.equal(result.tree.image, 'sprite.png');
    assert.equal(result.tree.stats.hp, 50);
    assert.equal(calls, 7);
    await loadEvolution('999');
    assert.equal(calls, 7);
    await assert.rejects(loadEvolution('unknown'), /не найдены/);
    await assert.rejects(loadEvolution('unknown'), /не найдены/);
    assert.equal(calls, 9);
  } finally { globalThis.fetch = previous; }
});
