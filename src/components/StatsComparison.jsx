import { compareStats, nameOf, signed, total } from '../calculations.js';

export default function StatsComparison({ nodes, a, b, setA, setB }) {
  const rows = compareStats(a, b);
  const maxStat = Math.max(1, ...rows.flatMap(row => [row.before, row.after]));
  const difference = total(b) - total(a);
  const percent = total(a) ? (difference / total(a) * 100).toFixed(1) : '0.0';
  return (
    <section className="panel">
      <div className="panel-heading"><div><span className="eyebrow">02 / Сравнение</span><h2>Изменение характеристик</h2></div></div>
      <p className="hint">Выберите любые два узла дерева — например, две альтернативные эволюции Eevee. Разница всегда считается как B − A.</p>
      <div className="compare-controls">
        <label><span className="dot a" /> Исходный A<select value={a.id} onChange={event => setA(Number(event.target.value))}>{nodes.map(node => <option key={node.id} value={node.id}>{nameOf(node)}</option>)}</select></label>
        <button className="secondary swap" onClick={() => { setA(b.id); setB(a.id); }} title="Поменять A и B">⇄</button>
        <label><span className="dot b" /> Сравниваемый B<select value={b.id} onChange={event => setB(Number(event.target.value))}>{nodes.map(node => <option key={node.id} value={node.id}>{nameOf(node)}</option>)}</select></label>
      </div>
      <div className="summary">
        <div><span>BST · A</span><strong>{total(a)}</strong></div>
        <div><span>BST · B</span><strong>{total(b)}</strong></div>
        <div><span>Разница BST</span><strong className={difference > 0 ? 'positive' : difference < 0 ? 'negative' : ''}>{signed(difference)}</strong><small>{difference > 0 ? '+' : ''}{percent}% от A</small></div>
      </div>
      <div className="stats-chart" role="group" aria-label="Сравнение шести базовых характеристик">
        {rows.map(row => (
          <div className="stat-row" key={row.key}>
            <span className="stat-name">{row.label}</span>
            <div className="bar-pair">
              <div className="bar-line"><div className="track"><div className="bar a" style={{ width: `${row.before / maxStat * 100}%` }} /></div><span>{row.before}</span></div>
              <div className="bar-line"><div className="track"><div className="bar b" style={{ width: `${row.after / maxStat * 100}%` }} /></div><span>{row.after}</span></div>
            </div>
            <strong className={`delta ${row.difference > 0 ? 'positive' : row.difference < 0 ? 'negative' : ''}`}>{signed(row.difference)}</strong>
          </div>
        ))}
      </div>
      <p className="hint bottom">BST (Base Stat Total) — сумма шести базовых характеристик. Это не боевой рейтинг и не реальные характеристики на конкретном уровне.</p>
    </section>
  );
}
