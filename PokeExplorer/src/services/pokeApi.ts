import axios from 'axios';
import {getItem, setItem, storageKeys} from '@/services/storage';
import {PokemonDetail, PokemonSummary} from '@/types';

const api = axios.create({
  baseURL: 'https://pokeapi.co/api/v2',
  timeout: 8000,
});

const mapPokemonSummary = (pokemon: any): PokemonSummary => ({
  id: pokemon.id,
  name: pokemon.name,
  sprite: pokemon.sprites.other['official-artwork'].front_default,
  types: pokemon.types.map((t: any) => t.type.name),
  habitat: pokemon.habitat?.name,
});

export const fetchPokemonPage = async (
  page: number,
  limit = 50,
): Promise<PokemonSummary[]> => {
  const offset = page * limit;
  const {data} = await api.get('/pokemon', {params: {offset, limit}});

  const results = await Promise.all(
    data.results.map(async (item: any) => {
      const detail = await api.get(item.url);
      return mapPokemonSummary(detail.data);
    }),
  );

  return results;
};

export const fetchPokemonDetail = async (
  idOrName: string | number,
): Promise<PokemonDetail> => {
  const cached = await getItem<Record<string, PokemonDetail>>(
    storageKeys.cachedPokemon,
    {},
  );
  if (cached[idOrName]) {
    return cached[idOrName];
  }

  const [pokemonRes, speciesRes] = await Promise.all([
    api.get(`/pokemon/${idOrName}`),
    api.get(`/pokemon-species/${idOrName}`),
  ]);

  const evolutionChainUrl = speciesRes.data.evolution_chain?.url;
  let evolutionChain: string[] | undefined;
  if (evolutionChainUrl) {
    const evolutionRes = await axios.get(evolutionChainUrl);
    const chain: string[] = [];
    let cursor = evolutionRes.data.chain;
    while (cursor) {
      chain.push(cursor.species.name);
      cursor = cursor.evolves_to?.[0];
    }
    evolutionChain = chain;
  }

  const detail: PokemonDetail = {
    ...mapPokemonSummary(pokemonRes.data),
    stats: pokemonRes.data.stats.reduce(
      (acc: Record<string, number>, stat: any) => ({
        ...acc,
        [stat.stat.name]: stat.base_stat,
      }),
      {},
    ),
    abilities: pokemonRes.data.abilities.map(
      (ability: any) => ability.ability.name,
    ),
    flavorText:
      speciesRes.data.flavor_text_entries?.find(
        (entry: any) => entry.language.name === 'en',
      )?.flavor_text ?? '',
    evolutionChain,
  };

  await setItem(storageKeys.cachedPokemon, {
    ...cached,
    [idOrName]: detail,
  });

  return detail;
};

export const searchPokemon = async (query: string) => {
  if (!query) {
    return [];
  }

  try {
    const detail = await fetchPokemonDetail(query.toLowerCase());
    return [detail];
  } catch (error) {
    return [];
  }
};
