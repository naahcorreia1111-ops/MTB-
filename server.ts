import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { hashPassword, verifyPassword } from './server/seed';
import { getDb, sanitizeUser, saveDb } from './server/store';
import type { CategoriaGenero, Genero, Musica, TipoUsuario, Usuario } from './src/types';

const PORT = 3000;
const TOKEN_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

interface AuthenticatedRequest extends Request {
  currentUser?: Usuario;
}

function signToken(idUsuario: number): string {
  const payload = Buffer.from(
    JSON.stringify({ idUsuario, iat: Date.now(), exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { idUsuario: number } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      idUsuario: number;
      exp?: number;
    };
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) {
      return null;
    }
    return typeof parsed.idUsuario === 'number' ? parsed : null;
  } catch {
    return null;
  }
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  if (!token) {
    res.status(401).json({ error: 'Acesso não autorizado. Faça login para continuar.' });
    return;
  }
  const decoded = verifyToken(token);
  if (!decoded) {
    res.status(401).json({ error: 'Sessão inválida ou expirada. Faça login novamente.' });
    return;
  }
  const db = getDb();
  const user = db.usuarios.find((u) => u.idUsuario === decoded.idUsuario);
  if (!user) {
    res.status(401).json({ error: 'Usuário não encontrado.' });
    return;
  }
  if (!user.Ativo) {
    res.status(403).json({ error: 'Conta desativada. Contate o administrador.' });
    return;
  }
  req.currentUser = sanitizeUser(user);
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.currentUser || req.currentUser.TipoUsuario !== 'Admin') {
    res.status(403).json({ error: 'Acesso restrito a administradores.' });
    return;
  }
  next();
}

function enrichMusica(musica: Musica, generos: Genero[], musicaGeneros: { idMusica: number; idGenero: number }[]): Musica {
  const genreIds = musicaGeneros
    .filter((mg) => mg.idMusica === musica.idMusica)
    .map((mg) => mg.idGenero);
  const linked = generos.filter((g) => genreIds.includes(g.idGenero));
  return { ...musica, generos: linked };
}

function sanitizeExternalMediaUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

async function lookupCoverFromDeezer(titulo: string, artista: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const query = encodeURIComponent(`${titulo} ${artista.split('&')[0].trim()}`);
    const res = await fetch(`https://api.deezer.com/search?q=${query}&limit=1`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as { data?: Array<{ album?: { cover_big?: string } }> };
    return sanitizeExternalMediaUrl(data.data?.[0]?.album?.cover_big ?? null);
  } catch {
    return null;
  }
}

async function lookupVideoFromItunes(titulo: string, artista: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const primaryArtist = artista.split(/[,&]/)[0].trim();
    const query = encodeURIComponent(`${primaryArtist} ${titulo}`);
    const res = await fetch(
      `https://itunes.apple.com/search?term=${query}&entity=musicVideo&limit=1&country=BR`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const text = (await res.text()).trim();
    if (!text.startsWith('{')) return null;
    const data = JSON.parse(text) as { results?: Array<{ previewUrl?: string }> };
    return sanitizeExternalMediaUrl(data.results?.[0]?.previewUrl ?? null);
  } catch {
    return null;
  }
}

function validateMusicaPayload(body: Record<string, unknown>, validGenreIds: Set<number>) {
  const Titulo = typeof body.Titulo === 'string' ? body.Titulo.trim() : '';
  const Artista = typeof body.Artista === 'string' ? body.Artista.trim() : '';
  const DataLancamento = typeof body.DataLancamento === 'string' ? body.DataLancamento.trim() : '';
  const DuracaoSegundos = Number(body.DuracaoSegundos);
  const Letra = typeof body.Letra === 'string' && body.Letra.trim().length > 0 ? body.Letra.trim() : null;
  const CapaUrl = sanitizeExternalMediaUrl(body.CapaUrl);
  const VideoUrl = sanitizeExternalMediaUrl(body.VideoUrl);
  const rawGeneros = Array.isArray(body.generosIds) ? body.generosIds.map(Number).filter((id) => validGenreIds.has(id)) : [];
  const uniqueGeneros = Array.from(new Set(rawGeneros));

  // RN06
  if (!Titulo || !Artista || !DataLancamento || body.DuracaoSegundos === undefined || body.DuracaoSegundos === '') {
    return { error: 'Título, Artista, Data de Lançamento e Duração são obrigatórios.' };
  }
  // RN07
  if (!Number.isFinite(DuracaoSegundos) || !Number.isInteger(DuracaoSegundos) || DuracaoSegundos <= 0) {
    return { error: 'A duração em segundos deve ser um número inteiro estritamente maior que zero.' };
  }
  // RN08
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(DataLancamento);
  if (!dateMatch) {
    return { error: 'Data de lançamento inválida. Utilize o formato AAAA-MM-DD.' };
  }
  const year = Number(dateMatch[1]);
  const currentYear = 2026;
  if (year < 1860 || year > currentYear) {
    return { error: `O ano de lançamento deve estar entre 1860 e ${currentYear}.` };
  }
  // RN05
  if (uniqueGeneros.length < 1) {
    return { error: 'Toda música deve estar vinculada a pelo menos 1 gênero musical.' };
  }

  return {
    data: {
      Titulo,
      Artista,
      DataLancamento,
      DuracaoSegundos,
      Letra,
      CapaUrl,
      VideoUrl,
      generosIds: uniqueGeneros,
    },
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Initialize database on boot
  getDb();

  // --- AUTH ---
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const Email = typeof req.body?.Email === 'string' ? req.body.Email.trim().toLowerCase() : '';
    const Senha = typeof req.body?.Senha === 'string' ? req.body.Senha : '';

    if (!Email || !Senha) {
      res.status(400).json({ error: 'Informe e-mail e senha para entrar.' });
      return;
    }

    const db = getDb();
    const userIndex = db.usuarios.findIndex((u) => u.Email.toLowerCase() === Email);
    const user = userIndex >= 0 ? db.usuarios[userIndex] : undefined;
    if (!user || !verifyPassword(Senha, user.Senha)) {
      res.status(401).json({ error: 'E-mail ou senha inválidos.' });
      return;
    }

    // RN04
    if (!user.Ativo) {
      res.status(403).json({ error: 'Conta desativada. Contate o administrador.' });
      return;
    }

    // Upgrade legacy unsalted hash to salted scrypt on successful login
    if (!user.Senha.includes(':')) {
      db.usuarios[userIndex] = { ...user, Senha: hashPassword(Senha) };
      saveDb(db);
    }

    const token = signToken(user.idUsuario);
    res.json({ token, user: sanitizeUser(user) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.currentUser });
  });

  // --- PERFIL DO USUÁRIO (RN09) ---
  app.put('/api/perfil', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const userId = req.currentUser!.idUsuario;
    const idx = db.usuarios.findIndex((u) => u.idUsuario === userId);
    if (idx === -1) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }

    const Nome = typeof req.body?.Nome === 'string' ? req.body.Nome.trim() : '';
    const Email = typeof req.body?.Email === 'string' ? req.body.Email.trim().toLowerCase() : '';
    const NovaSenha = typeof req.body?.NovaSenha === 'string' ? req.body.NovaSenha : '';
    const AvatarId =
      req.body?.AvatarId === null
        ? null
        : typeof req.body?.AvatarId === 'string'
        ? req.body.AvatarId.trim() || null
        : db.usuarios[idx].AvatarId ?? null;

    if (!Nome || !Email) {
      res.status(400).json({ error: 'Nome e E-mail são obrigatórios.' });
      return;
    }

    // RN01
    const duplicate = db.usuarios.find((u) => u.Email.toLowerCase() === Email && u.idUsuario !== userId);
    if (duplicate) {
      res.status(409).json({ error: 'Este e-mail já está em uso por outro usuário.' });
      return;
    }

    if (NovaSenha && NovaSenha.length < 6) {
      res.status(400).json({ error: 'A nova senha deve conter no mínimo 6 caracteres.' });
      return;
    }

    db.usuarios[idx] = {
      ...db.usuarios[idx],
      Nome,
      Email,
      AvatarId,
      Senha: NovaSenha ? hashPassword(NovaSenha) : db.usuarios[idx].Senha,
    };
    saveDb(db);

    res.json({ user: sanitizeUser(db.usuarios[idx]), message: 'Perfil atualizado com sucesso!' });
  });

  // --- GÊNEROS ---
  app.get('/api/generos', requireAuth, (_req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const counts = new Map<number, number>();
    for (const mg of db.musicaGeneros) {
      counts.set(mg.idGenero, (counts.get(mg.idGenero) ?? 0) + 1);
    }
    const enriched = db.generos.map((g) => ({
      ...g,
      totalMusicas: counts.get(g.idGenero) ?? 0,
    }));
    res.json({ generos: enriched });
  });

  app.post('/api/generos', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const Nome = typeof req.body?.Nome === 'string' ? req.body.Nome.trim() : '';
    const Descricao = typeof req.body?.Descricao === 'string' ? req.body.Descricao.trim() : '';
    const Categoria: CategoriaGenero = req.body?.Categoria === 'Brasileiro' ? 'Brasileiro' : 'Internacional';

    if (!Nome || !Descricao) {
      res.status(400).json({ error: 'Nome e descrição do gênero são obrigatórios.' });
      return;
    }

    // RN11
    const duplicate = db.generos.find((g) => g.Nome.toLowerCase() === Nome.toLowerCase());
    if (duplicate) {
      res.status(409).json({ error: `Já existe um gênero cadastrado com o nome "${duplicate.Nome}".` });
      return;
    }

    db.counters.genero += 1;
    const newGenero: Genero = {
      idGenero: db.counters.genero,
      Nome,
      Descricao,
      Categoria,
    };
    db.generos.push(newGenero);
    saveDb(db);
    res.status(201).json({ genero: { ...newGenero, totalMusicas: 0 }, message: 'Gênero cadastrado com sucesso!' });
  });

  app.put('/api/generos/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const idGenero = Number(req.params.id);
    const idx = db.generos.findIndex((g) => g.idGenero === idGenero);
    if (idx === -1) {
      res.status(404).json({ error: 'Gênero não encontrado.' });
      return;
    }

    const Nome = typeof req.body?.Nome === 'string' ? req.body.Nome.trim() : '';
    const Descricao = typeof req.body?.Descricao === 'string' ? req.body.Descricao.trim() : '';
    const Categoria: CategoriaGenero = req.body?.Categoria === 'Brasileiro' ? 'Brasileiro' : 'Internacional';

    if (!Nome || !Descricao) {
      res.status(400).json({ error: 'Nome e descrição do gênero são obrigatórios.' });
      return;
    }

    // RN11
    const duplicate = db.generos.find((g) => g.Nome.toLowerCase() === Nome.toLowerCase() && g.idGenero !== idGenero);
    if (duplicate) {
      res.status(409).json({ error: `Já existe outro gênero cadastrado com o nome "${duplicate.Nome}".` });
      return;
    }

    db.generos[idx] = { ...db.generos[idx], Nome, Descricao, Categoria };
    saveDb(db);
    res.json({ genero: db.generos[idx], message: 'Gênero atualizado com sucesso!' });
  });

  // --- MÚSICAS ---
  app.get('/api/musicas', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const generoId = req.query.generoId ? Number(req.query.generoId) : null;

    let list = db.musicas.map((m) => enrichMusica(m, db.generos, db.musicaGeneros));

    if (q) {
      list = list.filter(
        (m) => m.Titulo.toLowerCase().includes(q) || m.Artista.toLowerCase().includes(q)
      );
    }
    if (generoId && Number.isFinite(generoId)) {
      list = list.filter((m) => m.generos?.some((g) => g.idGenero === generoId));
    }

    res.json({ musicas: list });
  });

  app.get('/api/musicas/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const idMusica = Number(req.params.id);
    const musica = db.musicas.find((m) => m.idMusica === idMusica);
    if (!musica) {
      res.status(404).json({ error: 'Música não encontrada.' });
      return;
    }
    res.json({ musica: enrichMusica(musica, db.generos, db.musicaGeneros) });
  });

  app.post('/api/musicas', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const validGenreIds = new Set(db.generos.map((g) => g.idGenero));
    const result = validateMusicaPayload(req.body ?? {}, validGenreIds);
    if (result.error || !result.data) {
      res.status(400).json({ error: result.error });
      return;
    }

    const [resolvedCover, resolvedVideo] = await Promise.all([
      result.data.CapaUrl ? Promise.resolve(result.data.CapaUrl) : lookupCoverFromDeezer(result.data.Titulo, result.data.Artista),
      result.data.VideoUrl ? Promise.resolve(result.data.VideoUrl) : lookupVideoFromItunes(result.data.Titulo, result.data.Artista),
    ]);

    const now = new Date().toISOString();
    db.counters.musica += 1;
    const newMusica: Musica = {
      idMusica: db.counters.musica,
      Titulo: result.data.Titulo,
      Artista: result.data.Artista,
      DataLancamento: result.data.DataLancamento,
      DuracaoSegundos: result.data.DuracaoSegundos,
      Letra: result.data.Letra,
      CapaUrl: resolvedCover,
      VideoUrl: resolvedVideo,
      DataCadastro: now,
      DataAtualizacao: now,
    };
    db.musicas.push(newMusica);
    for (const idGenero of result.data.generosIds) {
      db.musicaGeneros.push({ idMusica: newMusica.idMusica, idGenero });
    }
    saveDb(db);

    res.status(201).json({
      musica: enrichMusica(newMusica, db.generos, db.musicaGeneros),
      message: 'Música cadastrada com sucesso!',
    });
  });

  app.put('/api/musicas/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const idMusica = Number(req.params.id);
    const idx = db.musicas.findIndex((m) => m.idMusica === idMusica);
    if (idx === -1) {
      res.status(404).json({ error: 'Música não encontrada.' });
      return;
    }

    const validGenreIds = new Set(db.generos.map((g) => g.idGenero));
    const result = validateMusicaPayload(req.body ?? {}, validGenreIds);
    if (result.error || !result.data) {
      res.status(400).json({ error: result.error });
      return;
    }

    db.musicas[idx] = {
      ...db.musicas[idx],
      Titulo: result.data.Titulo,
      Artista: result.data.Artista,
      DataLancamento: result.data.DataLancamento,
      DuracaoSegundos: result.data.DuracaoSegundos,
      Letra: result.data.Letra,
      CapaUrl: result.data.CapaUrl ?? db.musicas[idx].CapaUrl ?? null,
      VideoUrl: result.data.VideoUrl ?? db.musicas[idx].VideoUrl ?? null,
      DataAtualizacao: new Date().toISOString(),
    };

    db.musicaGeneros = db.musicaGeneros.filter((mg) => mg.idMusica !== idMusica);
    for (const idGenero of result.data.generosIds) {
      db.musicaGeneros.push({ idMusica, idGenero });
    }
    saveDb(db);

    res.json({
      musica: enrichMusica(db.musicas[idx], db.generos, db.musicaGeneros),
      message: 'Música atualizada com sucesso!',
    });
  });

  app.delete('/api/musicas/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const idMusica = Number(req.params.id);
    const exists = db.musicas.some((m) => m.idMusica === idMusica);
    if (!exists) {
      res.status(404).json({ error: 'Música não encontrada.' });
      return;
    }
    db.musicas = db.musicas.filter((m) => m.idMusica !== idMusica);
    db.musicaGeneros = db.musicaGeneros.filter((mg) => mg.idMusica !== idMusica);
    saveDb(db);
    res.json({ message: 'Música removida do catálogo.' });
  });

  // --- USUÁRIOS (ADMIN) ---
  app.get('/api/usuarios', requireAuth, requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    res.json({ usuarios: db.usuarios.map(sanitizeUser) });
  });

  app.post('/api/usuarios', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const Nome = typeof req.body?.Nome === 'string' ? req.body.Nome.trim() : '';
    const Email = typeof req.body?.Email === 'string' ? req.body.Email.trim().toLowerCase() : '';
    const Senha = typeof req.body?.Senha === 'string' ? req.body.Senha : '';
    const TipoUsuario: TipoUsuario = req.body?.TipoUsuario === 'Admin' ? 'Admin' : 'Comum';
    const Ativo = typeof req.body?.Ativo === 'boolean' ? req.body.Ativo : true;
    const AvatarId = typeof req.body?.AvatarId === 'string' && req.body.AvatarId.trim() ? req.body.AvatarId.trim() : null;

    if (!Nome || !Email || !Senha) {
      res.status(400).json({ error: 'Nome, E-mail e Senha são obrigatórios.' });
      return;
    }
    if (Senha.length < 6) {
      res.status(400).json({ error: 'A senha deve conter no mínimo 6 caracteres.' });
      return;
    }

    // RN01
    const duplicate = db.usuarios.find((u) => u.Email.toLowerCase() === Email);
    if (duplicate) {
      res.status(409).json({ error: 'Já existe um usuário cadastrado com este e-mail.' });
      return;
    }

    db.counters.usuario += 1;
    const newUser = {
      idUsuario: db.counters.usuario,
      Nome,
      Email,
      Senha: hashPassword(Senha),
      TipoUsuario,
      Ativo,
      AvatarId,
      DataCadastro: new Date().toISOString(),
    };
    db.usuarios.push(newUser);
    saveDb(db);
    res.status(201).json({ usuario: sanitizeUser(newUser), message: 'Usuário cadastrado com sucesso!' });
  });

  app.put('/api/usuarios/:id', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const idUsuario = Number(req.params.id);
    const idx = db.usuarios.findIndex((u) => u.idUsuario === idUsuario);
    if (idx === -1) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }

    const Nome = typeof req.body?.Nome === 'string' ? req.body.Nome.trim() : '';
    const Email = typeof req.body?.Email === 'string' ? req.body.Email.trim().toLowerCase() : '';
    const TipoUsuario: TipoUsuario = req.body?.TipoUsuario === 'Admin' ? 'Admin' : 'Comum';
    const Ativo = typeof req.body?.Ativo === 'boolean' ? req.body.Ativo : db.usuarios[idx].Ativo;
    const NovaSenha = typeof req.body?.NovaSenha === 'string' ? req.body.NovaSenha : '';
    const AvatarId =
      req.body?.AvatarId === null
        ? null
        : typeof req.body?.AvatarId === 'string'
        ? req.body.AvatarId.trim() || null
        : db.usuarios[idx].AvatarId ?? null;

    if (!Nome || !Email) {
      res.status(400).json({ error: 'Nome e E-mail são obrigatórios.' });
      return;
    }

    // RN01
    const duplicate = db.usuarios.find((u) => u.Email.toLowerCase() === Email && u.idUsuario !== idUsuario);
    if (duplicate) {
      res.status(409).json({ error: 'Já existe outro usuário cadastrado com este e-mail.' });
      return;
    }

    if (NovaSenha && NovaSenha.length < 6) {
      res.status(400).json({ error: 'A nova senha deve conter no mínimo 6 caracteres.' });
      return;
    }

    // Prevent admin from deactivating themselves accidentally
    if (idUsuario === req.currentUser!.idUsuario && !Ativo) {
      res.status(400).json({ error: 'Você não pode desativar sua própria conta enquanto estiver logado.' });
      return;
    }

    db.usuarios[idx] = {
      ...db.usuarios[idx],
      Nome,
      Email,
      TipoUsuario,
      Ativo,
      AvatarId,
      Senha: NovaSenha ? hashPassword(NovaSenha) : db.usuarios[idx].Senha,
    };
    saveDb(db);
    res.json({ usuario: sanitizeUser(db.usuarios[idx]), message: 'Usuário atualizado com sucesso!' });
  });

  app.patch('/api/usuarios/:id/status', requireAuth, requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const idUsuario = Number(req.params.id);
    const idx = db.usuarios.findIndex((u) => u.idUsuario === idUsuario);
    if (idx === -1) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }

    if (idUsuario === req.currentUser!.idUsuario) {
      res.status(400).json({ error: 'Você não pode desativar sua própria conta enquanto estiver logado.' });
      return;
    }

    const nextActive = typeof req.body?.Ativo === 'boolean' ? req.body.Ativo : !db.usuarios[idx].Ativo;
    db.usuarios[idx] = { ...db.usuarios[idx], Ativo: nextActive };
    saveDb(db);
    res.json({
      usuario: sanitizeUser(db.usuarios[idx]),
      message: nextActive ? 'Usuário ativado com sucesso!' : 'Usuário desativado com sucesso!',
    });
  });

  // --- BIBLIOTECA, PLAYLISTS & CURTIDAS ---
  app.get('/api/biblioteca', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const userId = req.currentUser!.idUsuario;
    const playlists = (db.playlists || []).filter((p) => p.idUsuario === userId);
    const likedIds = (db.curtidas || [])
      .filter((c) => c.idUsuario === userId)
      .map((c) => c.idMusica);
    res.json({ playlists, likedIds });
  });

  app.post('/api/playlists', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const userId = req.currentUser!.idUsuario;
    const Nome = typeof req.body?.Nome === 'string' ? req.body.Nome.trim() : '';
    const Descricao = typeof req.body?.Descricao === 'string' ? req.body.Descricao.trim() : '';
    const validIds = new Set(db.musicas.map((m) => m.idMusica));
    const musicasIds: number[] = Array.isArray(req.body?.musicasIds)
      ? Array.from(
          new Set<number>(
            req.body.musicasIds
              .map((id: unknown) => Number(id))
              .filter((id: number) => validIds.has(id))
          )
        )
      : [];

    if (!Nome) {
      res.status(400).json({ error: 'Informe um nome para a playlist.' });
      return;
    }

    db.playlists = db.playlists || [];
    db.counters.playlist = (db.counters.playlist ?? db.playlists.length) + 1;
    const now = new Date().toISOString();
    const playlist = {
      idPlaylist: db.counters.playlist,
      idUsuario: userId,
      Nome,
      Descricao,
      musicasIds,
      DataCadastro: now,
      DataAtualizacao: now,
    };
    db.playlists.push(playlist);
    saveDb(db);
    res.status(201).json({ playlist, message: `Playlist "${Nome}" criada!` });
  });

  app.put('/api/playlists/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const userId = req.currentUser!.idUsuario;
    const idPlaylist = Number(req.params.id);
    db.playlists = db.playlists || [];
    const idx = db.playlists.findIndex((p) => p.idPlaylist === idPlaylist && p.idUsuario === userId);
    if (idx === -1) {
      res.status(404).json({ error: 'Playlist não encontrada.' });
      return;
    }

    const Nome = typeof req.body?.Nome === 'string' ? req.body.Nome.trim() : '';
    const Descricao = typeof req.body?.Descricao === 'string' ? req.body.Descricao.trim() : '';
    if (!Nome) {
      res.status(400).json({ error: 'O nome da playlist é obrigatório.' });
      return;
    }

    const validIds = new Set(db.musicas.map((m) => m.idMusica));
    const musicasIds: number[] = Array.isArray(req.body?.musicasIds)
      ? Array.from(
          new Set<number>(
            req.body.musicasIds
              .map((id: unknown) => Number(id))
              .filter((id: number) => validIds.has(id))
          )
        )
      : db.playlists[idx].musicasIds;

    db.playlists[idx] = {
      ...db.playlists[idx],
      Nome,
      Descricao,
      musicasIds,
      DataAtualizacao: new Date().toISOString(),
    };
    saveDb(db);
    res.json({ playlist: db.playlists[idx], message: 'Playlist atualizada!' });
  });

  app.delete('/api/playlists/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const userId = req.currentUser!.idUsuario;
    const idPlaylist = Number(req.params.id);
    db.playlists = db.playlists || [];
    const exists = db.playlists.some((p) => p.idPlaylist === idPlaylist && p.idUsuario === userId);
    if (!exists) {
      res.status(404).json({ error: 'Playlist não encontrada.' });
      return;
    }
    db.playlists = db.playlists.filter((p) => !(p.idPlaylist === idPlaylist && p.idUsuario === userId));
    saveDb(db);
    res.json({ message: 'Playlist excluída da sua biblioteca.' });
  });

  app.post('/api/playlists/:id/musicas', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const userId = req.currentUser!.idUsuario;
    const idPlaylist = Number(req.params.id);
    const idMusica = Number(req.body?.idMusica);
    db.playlists = db.playlists || [];
    const idx = db.playlists.findIndex((p) => p.idPlaylist === idPlaylist && p.idUsuario === userId);
    if (idx === -1) {
      res.status(404).json({ error: 'Playlist não encontrada.' });
      return;
    }
    if (!db.musicas.some((m) => m.idMusica === idMusica)) {
      res.status(404).json({ error: 'Música não encontrada.' });
      return;
    }
    if (!db.playlists[idx].musicasIds.includes(idMusica)) {
      db.playlists[idx].musicasIds.push(idMusica);
      db.playlists[idx].DataAtualizacao = new Date().toISOString();
      saveDb(db);
    }
    res.json({ playlist: db.playlists[idx], message: 'Faixa adicionada à playlist!' });
  });

  app.delete('/api/playlists/:id/musicas/:idMusica', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const userId = req.currentUser!.idUsuario;
    const idPlaylist = Number(req.params.id);
    const idMusica = Number(req.params.idMusica);
    db.playlists = db.playlists || [];
    const idx = db.playlists.findIndex((p) => p.idPlaylist === idPlaylist && p.idUsuario === userId);
    if (idx === -1) {
      res.status(404).json({ error: 'Playlist não encontrada.' });
      return;
    }
    db.playlists[idx].musicasIds = db.playlists[idx].musicasIds.filter((id) => id !== idMusica);
    db.playlists[idx].DataAtualizacao = new Date().toISOString();
    saveDb(db);
    res.json({ playlist: db.playlists[idx], message: 'Faixa removida da playlist.' });
  });

  app.post('/api/curtidas/:idMusica', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDb();
    const userId = req.currentUser!.idUsuario;
    const idMusica = Number(req.params.idMusica);
    if (!db.musicas.some((m) => m.idMusica === idMusica)) {
      res.status(404).json({ error: 'Música não encontrada.' });
      return;
    }
    db.curtidas = db.curtidas || [];
    const exists = db.curtidas.some((c) => c.idUsuario === userId && c.idMusica === idMusica);
    if (exists) {
      db.curtidas = db.curtidas.filter((c) => !(c.idUsuario === userId && c.idMusica === idMusica));
    } else {
      db.curtidas.push({ idUsuario: userId, idMusica });
    }
    saveDb(db);
    const likedIds = db.curtidas.filter((c) => c.idUsuario === userId).map((c) => c.idMusica);
    res.json({
      liked: !exists,
      likedIds,
      message: !exists ? 'Adicionada às Músicas Curtidas!' : 'Removida das Músicas Curtidas.',
    });
  });

  // --- VITE / STATIC FRONTEND ---
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(process.cwd(), 'dist'));
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TOCA! server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TOCA! server:', err);
  process.exit(1);
});
