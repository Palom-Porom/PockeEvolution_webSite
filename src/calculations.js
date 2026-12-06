export const STATS = [
  ['hp', 'Здоровье (HP)'],
  ['attack', 'Атака'],
  ['defense', 'Защита'],
  ['special-attack', 'Спец. атака'],
  ['special-defense', 'Спец. защита'],
  ['speed', 'Скорость'],
];

export const total = pokemon => STATS.reduce((sum, [key]) => sum + pokemon.stats[key], 0);
export const signed = value => value > 0 ? `+${value}` : String(value);

export function flattenTree(node) {
  return [node, ...node.children.flatMap(flattenTree)];
}

// Возвращает путь от корня к указанному покемону.
export function findPath(node, id) {
  if (node.id === id) return [node];
  for (const child of node.children) {
    const path = findPath(child, id);
    if (path.length) return [node, ...path];
  }
  return [];
}

export function compareStats(a, b) {
  return STATS.map(([key, label]) => ({
    key, label, before: a.stats[key], after: b.stats[key],
    difference: b.stats[key] - a.stats[key],
  }));
}

export function nameOf(pokemon) {
  return pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
}

// Краткое описание наиболее распространённых условий эволюции.
// Для сложных условий показываем ссылку на исходные данные в README.
export function conditionText(details) {
  if (!details.length) return 'Условия не указаны';
  return [...new Set(details.map(d => {
    const parts = [];
    if (d.trigger?.name) parts.push(({ 'level-up': 'Повышение уровня', trade: 'Обмен', 'use-item': 'Предмет', shed: 'Особая эволюция' })[d.trigger.name] || d.trigger.name);
    if (d.min_level != null) parts.push(`ур. ${d.min_level}`);
    if (d.item) parts.push(d.item.name);
    if (d.held_item) parts.push(`с ${d.held_item.name}`);
    if (d.min_happiness != null) parts.push(`дружба ≥ ${d.min_happiness}`);
    if (d.min_affection != null) parts.push(`привязанность ≥ ${d.min_affection}`);
    if (d.min_beauty != null) parts.push(`красота ≥ ${d.min_beauty}`);
    if (d.time_of_day) parts.push(d.time_of_day === 'day' ? 'день' : d.time_of_day === 'night' ? 'ночь' : d.time_of_day);
    if (d.known_move) parts.push(d.known_move.name);
    if (d.known_move_type) parts.push(`атака типа ${d.known_move_type.name}`);
    if (d.location) parts.push(d.location.name);
    if (d.gender != null) parts.push(d.gender === 1 ? 'самка' : d.gender === 2 ? 'самец' : `пол ${d.gender}`);
    if (d.relative_physical_stats != null) parts.push(({ '-1': 'атака < защиты', 0: 'атака = защите', 1: 'атака > защиты' })[d.relative_physical_stats]);
    return parts.filter(Boolean).join(' · ') || 'Особые условия';
  }))].join(' / ');
}
