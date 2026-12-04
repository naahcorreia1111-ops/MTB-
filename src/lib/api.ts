import type { Genero, Musica, TipoUsuario, Usuario } from '../types';

let memoryAuthToken: string | null = null;

export function getStoredToken(): string | null {
  return memoryAuthToken;
}

export function setStoredToken(token: string | null): void {
  memoryAuthToken = token;
}

async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Erro na requisição (${res.status}).`);
  }
  return data as T;
}

export const api = {
  login(Email: string, Senha: string) {
    return apiRequest<{ token: string; user: Usuario }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ Email, Senha }),
    });
  },
  me() {
    return apiRequest<{ user: Usuario }>('/api/auth/me');
  },
  updateProfile(payload: { Nome: string; Email: string; NovaSenha?: string; AvatarId?: string | null }) {
    return apiRequest<{ user: Usuario; message: string }>('/api/perfil', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  listMusicas(params?: { q?: string; generoId?: number | null }) {
    const search = new URLSearchParams();
    if (params?.q) search.set('q', params.q);
    if (params?.generoId) search.set('generoId', String(params.generoId));
    const qs = search.toString();
    return apiRequest<{ musicas: Musica[] }>(`/api/musicas${qs ? `?${qs}` : ''}`);
  },
  getMusica(id: number) {
    return apiRequest<{ musica: Musica }>(`/api/musicas/${id}`);
  },
  createMusica(payload: {
    Titulo: string;
    Artista: string;
    DataLancamento: string;
    DuracaoSegundos: number;
    Letra: string | null;
    generosIds: number[];
  }) {
    return apiRequest<{ musica: Musica; message: string }>('/api/musicas', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateMusica(
    id: number,
    payload: {
      Titulo: string;
      Artista: string;
      DataLancamento: string;
      DuracaoSegundos: number;
      Letra: string | null;
      generosIds: number[];
    }
  ) {
    return apiRequest<{ musica: Musica; message: string }>(`/api/musicas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deleteMusica(id: number) {
    return apiRequest<{ message: string }>(`/api/musicas/${id}`, {
      method: 'DELETE',
    });
  },
  listGeneros() {
    return apiRequest<{ generos: Genero[] }>('/api/generos');
  },
  createGenero(payload: { Nome: string; Descricao: string; Categoria: 'Internacional' | 'Brasileiro' }) {
    return apiRequest<{ genero: Genero; message: string }>('/api/generos', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateGenero(id: number, payload: { Nome: string; Descricao: string; Categoria: 'Internacional' | 'Brasileiro' }) {
    return apiRequest<{ genero: Genero; message: string }>(`/api/generos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  listUsuarios() {
    return apiRequest<{ usuarios: Usuario[] }>('/api/usuarios');
  },
  createUsuario(payload: {
    Nome: string;
    Email: string;
    Senha: string;
    TipoUsuario: TipoUsuario;
    Ativo: boolean;
    AvatarId?: string | null;
  }) {
    return apiRequest<{ usuario: Usuario; message: string }>('/api/usuarios', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateUsuario(
    id: number,
    payload: {
      Nome: string;
      Email: string;
      TipoUsuario: TipoUsuario;
      Ativo: boolean;
      NovaSenha?: string;
      AvatarId?: string | null;
    }
  ) {
    return apiRequest<{ usuario: Usuario; message: string }>(`/api/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  toggleUsuarioStatus(id: number, Ativo: boolean) {
    return apiRequest<{ usuario: Usuario; message: string }>(`/api/usuarios/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ Ativo }),
    });
  },
  getBiblioteca() {
    return apiRequest<{ playlists: import('../types').Playlist[]; likedIds: number[] }>('/api/biblioteca');
  },
  createPlaylist(payload: { Nome: string; Descricao?: string; musicasIds?: number[] }) {
    return apiRequest<{ playlist: import('../types').Playlist; message: string }>('/api/playlists', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updatePlaylist(id: number, payload: { Nome: string; Descricao?: string; musicasIds?: number[] }) {
    return apiRequest<{ playlist: import('../types').Playlist; message: string }>(`/api/playlists/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deletePlaylist(id: number) {
    return apiRequest<{ message: string }>(`/api/playlists/${id}`, {
      method: 'DELETE',
    });
  },
  addTrackToPlaylist(idPlaylist: number, idMusica: number) {
    return apiRequest<{ playlist: import('../types').Playlist; message: string }>(
      `/api/playlists/${idPlaylist}/musicas`,
      {
        method: 'POST',
        body: JSON.stringify({ idMusica }),
      }
    );
  },
  removeTrackFromPlaylist(idPlaylist: number, idMusica: number) {
    return apiRequest<{ playlist: import('../types').Playlist; message: string }>(
      `/api/playlists/${idPlaylist}/musicas/${idMusica}`,
      {
        method: 'DELETE',
      }
    );
  },
  toggleLike(idMusica: number) {
    return apiRequest<{ liked: boolean; likedIds: number[]; message: string }>(
      `/api/curtidas/${idMusica}`,
      {
        method: 'POST',
      }
    );
  },
};
