import { useEffect, useRef } from 'react';
import { conditionText, nameOf, total, signed } from '../calculations.js';

function PokemonNode({ node, parent, selectedA, selectedB, onSelect }) {
  const isA = node.id === selectedA;
  const isB = node.id === selectedB;
  return (
    <li className="tree-node">
      <div className="node-wrap">
        {parent && <span className="condition" title={conditionText(node.conditions)}>{conditionText(node.conditions)}</span>}
        <button type="button" className={`pokemon-card ${isA ? 'selected-a' : ''} ${isB ? 'selected-b' : ''}`} onClick={() => onSelect(node)} aria-pressed={isA || isB}>
          <span className="node-top">
            <span>
              #{String(node.id).padStart(3, '0')}
            </span>
            <span>
              {isA && 'A'}
              {isA && isB && ' / '}
              {isB && 'B'}
            </span>
          </span>
          {node.image ? <img src={node.image} alt={nameOf(node)} /> : <span className="no-image">?</span>}
          <strong>{nameOf(node)}</strong>
          <span className="types">
            {node.types.join(' / ')}
          </span>
          <span className="node-total">
            BST {total(node)} {parent && <small className={total(node) >= total(parent) ? 'positive' : 'negative'}>{signed(total(node) - total(parent))}</small>}
          </span>
        </button>
      </div>
      {node.children.length > 0 && (
        <ul className="tree-children">
          {node.children.map(child => <PokemonNode key={child.id} node={child} parent={node} selectedA={selectedA} selectedB={selectedB} onSelect={onSelect} />)}
        </ul>
      )}
    </li>
  );
}

export default function EvolutionTree({ tree, selectedA, selectedB, onSelect }) {
  const scrollRef = useRef(null);
  useEffect(() => {
    const area = scrollRef.current;
    area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
  }, [tree]);

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">
            01 / Дерево
          </span>
          <h2>
            Линия эволюции
          </h2>
        </div>
        <div className="legend">
          <span className="dot a" /> A — исходный <span className="dot b" /> B — сравниваемый
        </div>
      </div>
      <p className="hint">Нажмите на карточку, чтобы сравнить покемона с предыдущей стадией. Условия над карточками — краткая подсказка. Широкое дерево можно прокручивать.</p>
      <div className="tree-scroll" ref={scrollRef}>
        <ul className="tree-root">
          <PokemonNode 
            node={tree} 
            selectedA={selectedA}
            selectedB={selectedB} 
            onSelect={onSelect}
          />
        </ul>
      </div>
    </section>
  );
}
