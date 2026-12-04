export type TipoUsuario = 'Admin' | 'Comum';

export type CategoriaGenero = 'Internacional' | 'Brasileiro';

export interface Usuario {
  idUsuario: number;
  Nome: string;
  Email: string;
  Senha?: string; // SHA-256 hex stored server-side only; omitted from API responses
  TipoUsuario: TipoUsuario;
  Ativo: boolean;
  AvatarId?: string | null;
  DataCadastro: string;
}

export interface PopAvatarOption {
  id: string;
  nome: string;
  nucleo: 'Brasileiro' | 'Internacional';
  estilo: string;
  imagePath: string;
}

export interface Genero {
  idGenero: number;
  Nome: string;
  Descricao: string;
  Categoria: CategoriaGenero;
  totalMusicas?: number;
}

export interface Musica {
  idMusica: number;
  Titulo: string;
  Artista: string;
  DataLancamento: string; // YYYY-MM-DD
  DuracaoSegundos: number;
  Letra: string | null;
  CapaUrl?: string | null;
  VideoUrl?: string | null;
  DataCadastro: string;
  DataAtualizacao: string;
  generos?: Genero[];
}

export interface MusicaGenero {
  idMusica: number;
  idGenero: number;
}

export interface Playlist {
  idPlaylist: number;
  idUsuario: number;
  Nome: string;
  Descricao: string;
  musicasIds: number[];
  DataCadastro: string;
  DataAtualizacao: string;
}

export interface UsuarioCurtida {
  idUsuario: number;
  idMusica: number;
}

export interface DatabaseSchema {
  usuarios: (Usuario & { Senha: string })[];
  generos: Genero[];
  musicas: Musica[];
  musicaGeneros: MusicaGenero[];
  playlists?: Playlist[];
  curtidas?: UsuarioCurtida[];
  counters: {
    usuario: number;
    genero: number;
    musica: number;
    playlist?: number;
  };
}

export type AppRoute =
  | 'catalogo'
  | 'biblioteca'
  | 'detalhes'
  | 'perfil'
  | 'admin-musicas'
  | 'admin-generos'
  | 'admin-usuarios';

export type MascotMood = 'idle' | 'wink' | 'celebrate' | 'confused' | 'party';

export type VibeThemeId = 'default' | 'gold' | 'brasil' | 'cyber';
