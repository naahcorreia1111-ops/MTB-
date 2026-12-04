import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSchema, Usuario } from '../src/types';
import { createInitialDatabase } from './seed';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'toca-db.json');

let memoryDb: DatabaseSchema | null = null;

export function getDb(): DatabaseSchema {
  if (memoryDb) return memoryDb;

  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (parsed && Array.isArray(parsed.usuarios) && Array.isArray(parsed.generos) && Array.isArray(parsed.musicas)) {
        const defaultAvatars: Record<number, string> = {
          1: 'br-anitta',
          2: 'intl-weeknd',
          3: 'intl-ariana',
        };
        let migrated = false;
        parsed.usuarios = parsed.usuarios.map((u) => {
          if (u.AvatarId === undefined && defaultAvatars[u.idUsuario]) {
            migrated = true;
            return { ...u, AvatarId: defaultAvatars[u.idUsuario] };
          }
          return u;
        });
        if (!Array.isArray(parsed.playlists)) {
          const seed = createInitialDatabase();
          parsed.playlists = seed.playlists;
          parsed.counters.playlist = seed.counters.playlist;
          migrated = true;
        }
        if (!Array.isArray(parsed.curtidas)) {
          const seed = createInitialDatabase();
          parsed.curtidas = seed.curtidas;
          migrated = true;
        }
        if (typeof parsed.counters.playlist !== 'number') {
          parsed.counters.playlist = parsed.playlists?.length ?? 0;
          migrated = true;
        }
        memoryDb = parsed;
        if (migrated) saveDb(memoryDb);
        return memoryDb;
      }
    }
  } catch (err) {
    console.warn('Falha ao ler toca-db.json, recriando seed:', err);
  }

  memoryDb = createInitialDatabase();
  saveDb(memoryDb);
  return memoryDb;
}

export function saveDb(db: DatabaseSchema): void {
  memoryDb = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Erro ao persistir toca-db.json:', err);
  }
}

export function sanitizeUser(user: Usuario & { Senha?: string }): Usuario {
  const { Senha: _removed, ...safe } = user;
  return safe;
}
