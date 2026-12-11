import { useEffect, useState } from 'react';
import { loadEvolution, loadPokemonNames } from './api.js';
import { findPath, flattenTree, nameOf } from './calculations.js';
import EvolutionTree from './components/EvolutionTree.jsx';
import StatsComparison from './components/StatsComparison.jsx';
import BranchStats from './components/BranchStats.jsx';

const examples = ['eevee', 'charmander', 'ralts', 'wurmple', 'ditto'];

export default function App() {
  const [query, setQuery] = useState('eevee');
  const [tree, setTree] = useState(null);
  const [selectedA, setSelectedA] = useState(null);
  const [selectedB, setSelectedB] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pokemonNames, setPokemonNames] = useState([]);

  async function load(name) {
    setQuery(name);
    setLoading(true);
    setError('');
    setTree(null);
    try {
      const { tree: result, searchedId } = await loadEvolution(name);
      // При поиске начальной формы сравниваем её с первым потомком.
      const path = findPath(result, searchedId);
      const target = path.length > 1 ? path.at(-1) : result.children[0] || result;
      const targetPath = findPath(result, target.id);
      setSelectedA(targetPath.at(-2)?.id || result.id);
      setSelectedB(target.id);
      setTree(result);
    } catch (err) {
      setError(err instanceof TypeError ? 'Не удалось подключиться к PokéAPI. Проверьте интернет и попробуйте снова.' : err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load('eevee'); }, []);
  useEffect(() => {
    loadPokemonNames()
      .then(names => setPokemonNames(names))
      .catch(error => console.error(error));
  }, []);

  function selectNode(node) {
    const path = findPath(tree, node.id);
    if (path.length > 1) {
      setSelectedA(path.at(-2).id);
      setSelectedB(node.id);
    } else {
      setSelectedA(node.id);
      if (selectedB === node.id) setSelectedB(node.children[0]?.id || node.id);
    }
  }

  const nodes = tree ? flattenTree(tree) : [];
  const a = nodes.find(node => node.id === selectedA);
  const b = nodes.find(node => node.id === selectedB);
  const suggestions = pokemonNames.filter(name => name.startsWith(query.trim().toLowerCase())).slice(0, 8);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <div className="brand">
            <span className="pokeball" aria-hidden="true" />
            <strong>PokéEvolution</strong>
          </div>
          <a href="https://pokeapi.com/" target="_blank" rel="noreferrer">Данные PokéAPI ↗</a>
        </div>
      </header>
      <main className="container">
        <div className="intro">
          <span className="eyebrow">Pokémon / Evolution explorer</span>
          <h1>Исследуйте эволюции</h1>
          <p>Проследите путь от начальной формы до конечной, сравните прирост характеристик и альтернативные ветки развития.</p>
        </div>
        <section className="panel search-panel">
          <form onSubmit={event => { event.preventDefault(); if (!loading) load(query); }}>
            <label htmlFor="pokemon-search">Имя покемона или номер Pokédex</label>
            <div className="search-row">
              <input id="pokemon-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Например, eevee или 133" required disabled={loading} list="pokemon-names" autoComplete="off" />
              <datalist id="pokemon-names">
                {suggestions.map(name => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              <button className="primary" disabled={loading || !query.trim()}>Найти</button>
            </div>
          </form>
          <div className="examples">
            <span>Попробуйте:</span>
            {examples.map(name => <button key={name} className="secondary" disabled={loading} onClick={() => load(name)}>{name}</button>)}
          </div>
        </section>
        {loading && <div className="panel status" role="status">Загрузка дерева из PokéAPI…</div>}
        {error && <div className="panel status error" role="alert">{error}<button className="secondary" onClick={() => load(query)}>Повторить</button></div>}
        {tree && a && b && <>
          <div className="family">
            <strong>Семейство {nameOf(tree)}</strong>
            <span>{nodes.length} форм(ы) · {nodes.filter(node => !node.children.length).length} конечных</span>
          </div>
          <EvolutionTree tree={tree} selectedA={selectedA} selectedB={selectedB} onSelect={selectNode} />
          <div className="analysis-grid">
            <StatsComparison nodes={nodes} a={a} b={b} setA={setSelectedA} setB={setSelectedB} />
            <BranchStats tree={tree} nodes={nodes} target={b} onTarget={setSelectedB} />
          </div>
        </>}
      </main>
      <footer>Учебный неофициальный проект · <a href="https://pokeapi.co/docs/v2" target="_blank" rel="noreferrer">PokéAPI</a> · Pokémon и изображения принадлежат правообладателям.</footer>
    </>
  );
}
