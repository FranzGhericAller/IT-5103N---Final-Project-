import {Biome} from '@/types';

export const resolveBiome = ({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}): Biome => {
  if (latitude === 0 && longitude === 0) {
    return 'urban';
  }

  if (Math.abs(latitude) < 10 && Math.abs(longitude) < 10) {
    return 'desert';
  }

  if (latitude > 40) {
    return 'mountain';
  }

  if (latitude < -20) {
    return 'water';
  }

  if (longitude % 2 === 0) {
    return 'forest';
  }

  return 'grassland';
};

export const biomeTypesMap: Record<Biome, Array<number>> = {
  urban: [39, 52, 96, 137],
  water: [7, 86, 129, 226],
  forest: [1, 10, 13, 187],
  mountain: [66, 74, 95, 208],
  grassland: [16, 43, 161, 399],
  desert: [50, 236, 328, 449],
};

