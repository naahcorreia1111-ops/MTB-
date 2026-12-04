import type { PopAvatarOption } from '../types';

export const POP_AVATARS: PopAvatarOption[] = [
  // Núcleo Brasileiro
  {
    id: 'br-anitta',
    nome: 'Anitta',
    nucleo: 'Brasileiro',
    estilo: 'Funk · Pop Global',
    imagePath: 'https://cdn-images.dzcdn.net/images/artist/e874033338b645f174694ba024a14557/500x500-000000-80-0-0.jpg',
  },
  {
    id: 'br-pabllo',
    nome: 'Pabllo Vittar',
    nucleo: 'Brasileiro',
    estilo: 'Pop · Tecnobrega',
    imagePath: 'https://cdn-images.dzcdn.net/images/artist/9f28756d2dbd49f1d243b5628b40eb17/500x500-000000-80-0-0.jpg',
  },
  {
    id: 'br-iza',
    nome: 'IZA',
    nucleo: 'Brasileiro',
    estilo: 'R&B · Pop Brasil',
    imagePath: 'https://cdn-images.dzcdn.net/images/artist/c535bf888b1fdc81d9e412520164df9e/500x500-000000-80-0-0.jpg',
  },
  {
    id: 'br-luisa',
    nome: 'Luísa Sonza',
    nucleo: 'Brasileiro',
    estilo: 'Pop · Eletrônica',
    imagePath: 'https://cdn-images.dzcdn.net/images/artist/e57e035caeca80b70ebe378662a36aed/500x500-000000-80-0-0.jpg',
  },

  // Núcleo Internacional
  {
    id: 'intl-ariana',
    nome: 'Ariana Grande',
    nucleo: 'Internacional',
    estilo: 'Pop · R&B Vocal',
    imagePath: 'https://cdn-images.dzcdn.net/images/artist/721d8fab84b315502de422b8d0901509/500x500-000000-80-0-0.jpg',
  },
  {
    id: 'intl-dualipa',
    nome: 'Dua Lipa',
    nucleo: 'Internacional',
    estilo: 'Disco · Dance Pop',
    imagePath: 'https://cdn-images.dzcdn.net/images/artist/877872aaf75694f11d53c318700ab2b5/500x500-000000-80-0-0.jpg',
  },
  {
    id: 'intl-weeknd',
    nome: 'The Weeknd',
    nucleo: 'Internacional',
    estilo: 'Synth-Pop · R&B',
    imagePath: 'https://cdn-images.dzcdn.net/images/artist/581693b4724a7fcfa754455101e13a44/500x500-000000-80-0-0.jpg',
  },
  {
    id: 'intl-billie',
    nome: 'Billie Eilish',
    nucleo: 'Internacional',
    estilo: 'Alt-Pop · Indie',
    imagePath: 'https://cdn-images.dzcdn.net/images/artist/8eab1a9a644889aabaca1e193e05f984/500x500-000000-80-0-0.jpg',
  },
];

export function getAvatarById(avatarId?: string | null): PopAvatarOption | null {
  if (!avatarId) return null;
  return POP_AVATARS.find((a) => a.id === avatarId) || null;
}
