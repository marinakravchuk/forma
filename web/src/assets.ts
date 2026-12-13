declare global { interface Window { __FORMA_ASSETS__?: Record<string, string>; } }
const localAsset = (file: string): string => (typeof window !== 'undefined' && window.__FORMA_ASSETS__?.[file]) || import.meta.env.BASE_URL + 'assets/' + file;

export const assets: Record<string, string> = {
  'abstract-shirt': localAsset('abstract-shirt.jpg'),
  'basic-tee': localAsset('basic-tee.jpg'),
  'brown-print-tee': localAsset('brown-print-tee.jpg'),
  'racers-tee': localAsset('racers-tee.jpg'),
  'camouflage-tee': localAsset('camouflage-tee.jpg'),
  'white-outfit': localAsset('white-outfit.jpg'),
  'oversized-tee': localAsset('oversized-tee.jpg'),
  'black-tee': localAsset('black-tee.jpg'),
  'study': localAsset('study.jpg'),
  'easy': localAsset('easy.jpg'),
  'city': localAsset('city.jpg'),
  'cargo': localAsset('cargo.jpg'),
  'layer': localAsset('layer.jpg'),
  'soft': localAsset('soft.jpg'),
  'ground': localAsset('ground.jpg'),
  'north': localAsset('north.jpg'),
  'heroWhite': localAsset('heroWhite.jpg'),
  'heroBlack': localAsset('heroBlack.jpg'),
};
