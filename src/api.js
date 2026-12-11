const API = 'https://pokeapi.co/api/v2';
const cache = new Map();


async function getJSON(url) {
  if (!cache.has(url)) {
    const request = fetch(url).then(response => {
      if (response.status === 404) throw new Error('Покемон или данные не найдены. Проверьте имя или номер.');
      if (!response.ok) throw new Error(`Ошибка PokéAPI: ${response.status}`);
      return response.json();
    });
    cache.set(url, request);
  }
  try {
    return await cache.get(url);
  } catch (error) {
    cache.delete(url); // Не сохраняем неудачные запросы.
    throw error;
  }
}


async function loadNode(link) {
  const species = await getJSON(link.species.url);
  const variety = species.varieties.find(item => item.is_default);
  const pokemon = await getJSON(variety.pokemon.url);
  const children = await Promise.all(link.evolves_to.map(loadNode));

  return {
    id: species.id,
    name: species.name,
    image: pokemon.sprites.other?.['official-artwork']?.front_default || pokemon.sprites.front_default,
    types: pokemon.types.map(item => item.type.name),
    stats: Object.fromEntries(pokemon.stats.map(item => [item.stat.name, item.base_stat])),
    conditions: link.evolution_details || [],
    children,
  };
}

export async function loadEvolution(query) {
  const name = query.trim().toLowerCase().replace(/\s+/g, '-');
  if (!name) throw new Error('Введите английское имя или номер покемона.');
  const species = await getJSON(`${API}/pokemon-species/${encodeURIComponent(name)}/`);
  if (!species.evolution_chain) throw new Error('Для этого вида нет данных об эволюции.');
  const chain = await getJSON(species.evolution_chain.url);
  return { tree: await loadNode(chain.chain), searchedId: species.id };
}

export async function loadPokemonNames() {
  const data = await getJSON(
    '${API}/pokemon-species/?limit=10000'
  );
  return data.results.map(item => item.name);
}
