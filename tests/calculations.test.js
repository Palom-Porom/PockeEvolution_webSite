import { test } from 'node:test';
import assert from 'node:assert/strict';
import { total, flattenTree, findPath, compareStats, conditionText } from '../src/calculations.js';

const makeNode = (id, value, children = []) => ({ id, children, stats: { hp: value, attack: 50, defense: 40, 'special-attack': 60, 'special-defense': 70, speed: 80 } });
const root = makeNode(1, 50, [makeNode(2, 60, [makeNode(4, 80)]), makeNode(3, 30)]);

test('дерево: обход и путь через ветвление', () => {
  assert.deepEqual(flattenTree(root).map(n => n.id), [1, 2, 4, 3]);
  assert.deepEqual(findPath(root, 4).map(n => n.id), [1, 2, 4]);
  assert.deepEqual(findPath(root, 3).map(n => n.id), [1, 3]);
  assert.deepEqual(findPath(root, 99), []);
});
test('BST и положительные/отрицательные разницы', () => {
  assert.equal(total(root), 350);
  assert.equal(compareStats(root, root.children[0])[0].difference, 10);
  assert.equal(compareStats(root, root.children[1])[0].difference, -20);
  assert.equal(compareStats(root, root).every(r => r.difference === 0), true);
});
test('условия эволюции', () => {
  assert.equal(conditionText([{ trigger: {name: 'level-up'}, min_level: 16 }]), 'Повышение уровня · ур. 16');
  assert.equal(conditionText([]), 'Условия не указаны');
});
