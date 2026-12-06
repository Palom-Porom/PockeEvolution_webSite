import { nameOf, signed, total, findPath } from '../calculations.js';

export default function BranchStats({ tree, nodes, target, onTarget }) {
  const path = findPath(tree, target.id);
  const leaves = nodes.filter(node => node.children.length === 0);
  const maxTotal = Math.max(1, ...nodes.map(total));
  return (
    <section className="panel">
      <div className="panel-heading"><div><span className="eyebrow">03 / Ветки</span><h2>Рост по этапам и альтернативы</h2></div></div>
      <p className="hint">Выбранная ветка до B: {path.map(nameOf).join(' → ')}</p>
      <div className="growth-chart">
        {path.map((node, index) => <div className="growth-row" key={node.id}>
          <span>{nameOf(node)}</span><div className="track growth-track"><div className="bar b" style={{ width: `${total(node) / maxTotal * 100}%` }} /></div><strong>{total(node)}</strong><span className="growth-delta">{index ? signed(total(node) - total(path[index - 1])) : 'База'}</span>
        </div>)}
      </div>
      {leaves.length > 1 && <>
        <h3>Конечные формы</h3>
        <p className="hint">Нажмите на ветку, чтобы установить её конечную форму как B. Все полосы используют один масштаб BST.</p>
        <div className="growth-chart alternatives">
          {leaves.map(node => <button key={node.id} className={`growth-row branch-button ${node.id === target.id ? 'active-branch' : ''}`} onClick={() => onTarget(node.id)}>
            <span>{nameOf(node)}</span><div className="track growth-track"><div className="bar b" style={{ width: `${total(node) / maxTotal * 100}%` }} /></div><strong>{total(node)}</strong><span className="growth-delta">{signed(total(node) - total(tree))}</span>
          </button>)}
        </div>
        <p className="hint bottom">Справа — прирост BST относительно корневой формы. Для сравнения отдельных характеристик двух веток выберите их в A и B выше.</p>
      </>}
      {path.length === 1 && leaves.length === 1 && <p className="hint bottom">Для выбранного узла нет предыдущего этапа на этом пути.</p>}
    </section>
  );
}
