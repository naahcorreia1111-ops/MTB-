import type { Musica, VibeThemeId } from '../types';

export const ASSETS = {
  mtbLogo: '/src/assets/images/mtb_genz_logo_1796387150963.jpg',
  loginCollage: '/src/assets/images/login_collage_art_1794836075928.jpg',
  heroStage: '/src/assets/images/hero_bohemian_stage_1794836075772.jpg',
  coverRetro: '/src/assets/images/vinyl_cover_retro_1794836076016.jpg',
  coverBrazil: '/src/assets/images/vinyl_cover_brazil_1794836077500.jpg',
  coverElectronic: '/src/assets/images/vinyl_cover_electronic_1794836077168.jpg',
} as const;

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDateBR(dateStr: string): string {
  if (!dateStr) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('pt-BR');
}

export function extractYear(dateStr: string): string {
  const match = /^(\d{4})/.exec(dateStr);
  return match ? match[1] : '—';
}

export function getFallbackArtworkForMusica(musica: Musica): string {
  const names = (musica.generos || []).map((g) => g.Nome.toLowerCase());
  if (
    names.some((n) =>
      ['eletrônica', 'k-pop', 'trap', 'tecnobrega', 'funk'].some((kw) => n.includes(kw))
    )
  ) {
    return ASSETS.coverElectronic;
  }
  if (
    (musica.generos || []).some((g) => g.Categoria === 'Brasileiro')
  ) {
    return ASSETS.coverBrazil;
  }
  return ASSETS.coverRetro;
}

export function getArtworkForMusica(musica: Musica): string {
  if (musica.CapaUrl && musica.CapaUrl.trim().length > 0) {
    return musica.CapaUrl;
  }
  return getFallbackArtworkForMusica(musica);
}

export function getVibeForMusica(musica: Musica): {
  vibe: VibeThemeId;
  label: string;
  accentHex: string;
} {
  const names = (musica.generos || []).map((g) => g.Nome.toLowerCase());
  if (
    names.some(
      (n) =>
        n.includes('samba') ||
        n.includes('axé') ||
        n.includes('pagode') ||
        n.includes('pagodão')
    )
  ) {
    return { vibe: 'gold', label: 'Vibe Ouro · Carnaval & Roda', accentHex: '#F5B700' };
  }
  if (
    names.some(
      (n) =>
        n.includes('mpb') ||
        n.includes('bossa') ||
        n.includes('forró') ||
        n.includes('baião') ||
        n.includes('sertanejo') ||
        n.includes('choro')
    )
  ) {
    return { vibe: 'brasil', label: 'Vibe Brasilidades · Raiz & Sol', accentHex: '#00E676' };
  }
  if (
    names.some(
      (n) =>
        n.includes('eletrônica') ||
        n.includes('k-pop') ||
        n.includes('trap') ||
        n.includes('funk') ||
        n.includes('tecnobrega')
    )
  ) {
    return { vibe: 'cyber', label: 'Vibe Neon · Pista & Graves', accentHex: '#00F0FF' };
  }
  return { vibe: 'default', label: 'Vibe MTB Musics · Magenta & Lima', accentHex: '#FF2A85' };
}
