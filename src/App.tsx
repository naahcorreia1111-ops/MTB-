import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Cast,
  Dices,
  Disc3,
  Heart,
  Library,
  ListMusic,
  LogOut,
  Menu,
  Music,
  Plus,
  ShieldCheck,
  Tag,
  Tv,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { AccessibilityMenu, applyAccessibilityPrefs } from './components/AccessibilityMenu';
import { AddToPlaylistModal } from './components/AddToPlaylistModal';
import { AdminGenerosView } from './components/AdminGenerosView';
import { AdminMusicasView } from './components/AdminMusicasView';
import { AdminUsuariosView } from './components/AdminUsuariosView';
import { CatalogView } from './components/CatalogView';
import {
  ConnectDeviceModal,
  DEFAULT_DEVICES,
  type PlaybackDevice,
} from './components/ConnectDeviceModal';
import { EasterEggOverlay } from './components/EasterEggOverlay';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { LibraryView, type LibrarySelection } from './components/LibraryView';
import { LoginView } from './components/LoginView';
import { MtbLogo } from './components/MtbLogo';
import { PlaylistModal } from './components/PlaylistModal';
import { ProfileView } from './components/ProfileView';
import { SongDetailView } from './components/SongDetailView';
import { ToastBanner, type ToastMessage } from './components/ToastBanner';
import { TocaMascot } from './components/TocaMascot';
import { UserAvatar } from './components/UserAvatar';
import { api, getStoredToken, setStoredToken } from './lib/api';
import { LOCALE_OPTIONS, useLanguage } from './lib/i18n';
import { getVibeForMusica } from './lib/musicHelpers';
import type {
  AppRoute,
  Genero,
  MascotMood,
  Musica,
  Playlist,
  Usuario,
  VibeThemeId,
} from './types';

export default function App() {
  const { t } = useLanguage();
  const [user, setUser] = useState<Usuario | null>(null);
  const [bootstrapping, setBootstrapping] = useState(true);

  const [route, setRoute] = useState<AppRoute>('catalogo');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [musicas, setMusicas] = useState<Musica[]>([]);
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(false);

  // Biblioteca & Playlists (YouTube Music style)
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [likedIds, setLikedIds] = useState<number[]>([]);
  const [librarySelection, setLibrarySelection] = useState<LibrarySelection>(null);
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | null>(null);
  const [initialPlaylistSongIds, setInitialPlaylistSongIds] = useState<number[]>([]);
  const [addToPlaylistSong, setAddToPlaylistSong] = useState<Musica | null>(null);

  // Conectar a outro dispositivo (TV / Caixa de som)
  const [devices, setDevices] = useState<PlaybackDevice[]>(() => {
    try {
      const raw = localStorage.getItem('mtb_cast_custom_devices');
      if (raw) {
        const parsed = JSON.parse(raw) as PlaybackDevice[];
        if (Array.isArray(parsed)) return [...DEFAULT_DEVICES, ...parsed];
      }
    } catch {
      // Ignore storage error
    }
    return DEFAULT_DEVICES;
  });
  const [connectedDeviceId, setConnectedDeviceId] = useState<string>(() => {
    try {
      return localStorage.getItem('mtb_cast_active_id') || 'local-browser';
    } catch {
      return 'local-browser';
    }
  });
  const [remoteVolume, setRemoteVolume] = useState(72);
  const [deviceModalOpen, setDeviceModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
  const [activeSong, setActiveSong] = useState<Musica | null>(null);

  // Vibe Aleatória / Sextou
  const [vibeTheme, setVibeTheme] = useState<VibeThemeId>('default');
  const [vibeLabel, setVibeLabel] = useState<string | null>(null);
  const [featuredSong, setFeaturedSong] = useState<Musica | null>(null);

  // Mascot & Easter Egg
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [mascotTip, setMascotTip] = useState('Escolha um gênero ou gire a Vibe Aleatória!');
  const [easterEggActive, setEasterEggActive] = useState(false);
  const clickCountRef = useRef(0);
  const clickResetTimerRef = useRef<number | null>(null);

  // Toast
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ id: Date.now(), type, text });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4500);
  }, []);

  const triggerMascot = useCallback((mood: MascotMood, tip: string, revertMs = 3500) => {
    setMascotMood(mood);
    setMascotTip(tip);
    if (revertMs > 0) {
      window.setTimeout(() => {
        setMascotMood((current) => (current === mood ? 'idle' : current));
      }, revertMs);
    }
  }, []);

  const loadCatalogData = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [mRes, gRes, bRes] = await Promise.all([
        api.listMusicas(),
        api.listGeneros(),
        api.getBiblioteca(),
      ]);
      setMusicas(mRes.musicas);
      setGeneros(gRes.generos);
      setPlaylists(bRes.playlists);
      setLikedIds(bRes.likedIds);
      setActiveSong((prev) =>
        prev ? mRes.musicas.find((m) => m.idMusica === prev.idMusica) || prev : null
      );
      setFeaturedSong((prev) =>
        prev ? mRes.musicas.find((m) => m.idMusica === prev.idMusica) || null : null
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Erro ao carregar catálogo.');
    } finally {
      setLoadingCatalog(false);
    }
  }, [notify]);

  // Apply persisted accessibility preferences on boot
  useEffect(() => {
    try {
      const raw = localStorage.getItem('mtb_a11y_prefs');
      if (raw) {
        applyAccessibilityPrefs(JSON.parse(raw));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  // Verify existing session on load (RN12)
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setBootstrapping(false);
      return;
    }
    api
      .me()
      .then((res) => {
        setUser(res.user);
        return loadCatalogData();
      })
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      })
      .finally(() => setBootstrapping(false));
  }, [loadCatalogData]);

  const handleLoginSuccess = async (token: string, loggedUser: Usuario) => {
    setStoredToken(token);
    setUser(loggedUser);
    setRoute('catalogo');
    triggerMascot('wink', `Bem-vindo(a), ${loggedUser.Nome.split(' ')[0]}! Hora de dar o play.`);
    await loadCatalogData();
  };

  const handleLogout = () => {
    setStoredToken(null);
    setUser(null);
    setActiveSong(null);
    setPlaylists([]);
    setLikedIds([]);
    setLibrarySelection(null);
    setPlaylistModalOpen(false);
    setEditingPlaylist(null);
    setAddToPlaylistSong(null);
    setSearchQuery('');
    setSelectedGenreId(null);
    setVibeTheme('default');
    setVibeLabel(null);
    setFeaturedSong(null);
    setEasterEggActive(false);
    setRoute('catalogo');
  };

  // Biblioteca & Playlist handlers
  const openCreatePlaylistModal = (seedSongIds: number[] = []) => {
    setEditingPlaylist(null);
    setInitialPlaylistSongIds(seedSongIds);
    setPlaylistModalOpen(true);
    setMobileMenuOpen(false);
  };

  const openEditPlaylistModal = (playlist: Playlist) => {
    setEditingPlaylist(playlist);
    setInitialPlaylistSongIds([]);
    setPlaylistModalOpen(true);
  };

  const handleSavePlaylist = async (payload: {
    Nome: string;
    Descricao: string;
    musicasIds: number[];
  }) => {
    if (editingPlaylist) {
      const res = await api.updatePlaylist(editingPlaylist.idPlaylist, payload);
      setPlaylists((prev) =>
        prev.map((p) => (p.idPlaylist === res.playlist.idPlaylist ? res.playlist : p))
      );
      notify('success', res.message);
      triggerMascot('celebrate', `Playlist "${res.playlist.Nome}" atualizada!`);
    } else {
      const res = await api.createPlaylist(payload);
      setPlaylists((prev) => [res.playlist, ...prev]);
      setLibrarySelection(res.playlist.idPlaylist);
      setRoute('biblioteca');
      notify('success', res.message);
      triggerMascot('celebrate', `Nova playlist "${res.playlist.Nome}" criada!`);
    }
  };

  const handleDeletePlaylist = async (idPlaylist: number) => {
    try {
      const res = await api.deletePlaylist(idPlaylist);
      setPlaylists((prev) => prev.filter((p) => p.idPlaylist !== idPlaylist));
      notify('success', res.message);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Erro ao excluir playlist.');
    }
  };

  const handleToggleTrackInPlaylist = async (playlist: Playlist, idMusica: number) => {
    try {
      const exists = playlist.musicasIds.includes(idMusica);
      const res = exists
        ? await api.removeTrackFromPlaylist(playlist.idPlaylist, idMusica)
        : await api.addTrackToPlaylist(playlist.idPlaylist, idMusica);
      setPlaylists((prev) =>
        prev.map((p) => (p.idPlaylist === res.playlist.idPlaylist ? res.playlist : p))
      );
      notify('success', res.message);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Erro ao atualizar playlist.');
    }
  };

  const handleRemoveTrackFromPlaylist = async (idPlaylist: number, idMusica: number) => {
    try {
      const res = await api.removeTrackFromPlaylist(idPlaylist, idMusica);
      setPlaylists((prev) =>
        prev.map((p) => (p.idPlaylist === res.playlist.idPlaylist ? res.playlist : p))
      );
      notify('success', res.message);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Erro ao remover faixa.');
    }
  };

  const handleToggleLike = async (idMusica: number) => {
    try {
      const res = await api.toggleLike(idMusica);
      setLikedIds(res.likedIds);
      notify('success', res.message);
      if (res.liked) {
        triggerMascot('wink', 'Faixa salva em Músicas Curtidas!');
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Erro ao curtir música.');
    }
  };

  const connectedDevice = useMemo(
    () => devices.find((d) => d.id === connectedDeviceId) || devices[0],
    [devices, connectedDeviceId]
  );

  const handleSelectDevice = (device: PlaybackDevice) => {
    setConnectedDeviceId(device.id);
    try {
      localStorage.setItem('mtb_cast_active_id', device.id);
    } catch {
      // Ignore storage error
    }
    if (device.tipo === 'local') {
      notify('success', 'Reprodução retornada para este navegador.');
      setMascotMood('idle');
      setMascotTip('Áudio tocando direto no seu navegador.');
    } else {
      notify('success', `Conectado a ${device.nome}!`);
      triggerMascot('celebrate', `Transmitindo som para ${device.nome}!`);
    }
  };

  const handleAddCustomDevice = (nome: string, codigoTv: string) => {
    const newTv: PlaybackDevice = {
      id: `tv-custom-${Date.now()}`,
      nome,
      protocolo: codigoTv ? `TV Pareada · Cód. ${codigoTv}` : 'Smart TV · Wi-Fi',
      tipo: 'tv',
    };
    setDevices((prev) => {
      const next = [...prev, newTv];
      try {
        const customOnly = next.filter(
          (d) => !DEFAULT_DEVICES.some((def) => def.id === d.id)
        );
        localStorage.setItem('mtb_cast_custom_devices', JSON.stringify(customOnly));
      } catch {
        // Ignore storage error
      }
      return next;
    });
    handleSelectDevice(newTv);
  };

  const filteredMusicas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return musicas.filter((m) => {
      const matchesQuery =
        !q ||
        m.Titulo.toLowerCase().includes(q) ||
        m.Artista.toLowerCase().includes(q);
      const matchesGenre =
        selectedGenreId === null ||
        (m.generos || []).some((g) => g.idGenero === selectedGenreId);
      return matchesQuery && matchesGenre;
    });
  }, [musicas, searchQuery, selectedGenreId]);

  // React mascot when search yields empty
  useEffect(() => {
    if (!user || loadingCatalog) return;
    if (route === 'catalogo' && (searchQuery.trim() || selectedGenreId !== null)) {
      if (filteredMusicas.length === 0) {
        setMascotMood('confused');
        setMascotTip('Hmm... nenhuma faixa bateu com essa busca!');
      } else if (mascotMood === 'confused') {
        setMascotMood('idle');
        setMascotTip(`Encontrei ${filteredMusicas.length} faixa(s) para você.`);
      }
    }
  }, [filteredMusicas.length, searchQuery, selectedGenreId, route, user, loadingCatalog, mascotMood]);

  // Easter Egg trigger: typing "bohemian" OR 5 clicks on logo/mascot
  const activateEasterEgg = useCallback(() => {
    setEasterEggActive(true);
    setMascotMood('party');
    setMascotTip('Mama, just killed a bug! Modo Rhapsody ligado.');
    notify('success', 'Easter Egg desbloqueado: Modo Rhapsody ativado!');
  }, [notify]);

  const handleSearchInput = (value: string) => {
    setSearchQuery(value);
    if (route !== 'catalogo') {
      setRoute('catalogo');
    }
    if (value.trim().toLowerCase().includes('bohemian') && !easterEggActive) {
      activateEasterEgg();
    }
  };

  const handleFiveClickTrigger = () => {
    clickCountRef.current += 1;
    if (clickResetTimerRef.current) window.clearTimeout(clickResetTimerRef.current);

    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      activateEasterEgg();
      return;
    }

    clickResetTimerRef.current = window.setTimeout(() => {
      clickCountRef.current = 0;
    }, 1800);
  };

  const handleRandomVibe = () => {
    if (musicas.length === 0) return;
    const pool =
      musicas.length > 1 && featuredSong
        ? musicas.filter((m) => m.idMusica !== featuredSong.idMusica)
        : musicas;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const mapped = getVibeForMusica(picked);
    setVibeTheme(mapped.vibe);
    setVibeLabel(`Sextou · ${mapped.label}`);
    setFeaturedSong(picked);
    setRoute('catalogo');
    setMascotMood('party');
    setMascotTip(`Vibe sorteada: ${picked.Titulo} — ${picked.Artista}!`);
    notify('success', `${mapped.label}: ${picked.Titulo} (${picked.Artista})`);
  };

  const handleResetVibe = () => {
    setVibeTheme('default');
    setVibeLabel(null);
    setFeaturedSong(null);
    setMascotMood('idle');
    setMascotTip('Tema padrão restaurado.');
  };

  const navigateTo = (target: AppRoute) => {
    // RN02 & RN03: Guard admin-only routes
    if (
      (target === 'admin-musicas' || target === 'admin-generos' || target === 'admin-usuarios') &&
      user?.TipoUsuario !== 'Admin'
    ) {
      notify('error', 'Acesso restrito a administradores.');
      setRoute('catalogo');
      return;
    }
    setRoute(target);
    setMobileMenuOpen(false);
  };

  if (bootstrapping) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0A10] text-[#F4F3F8]">
        <div className="flex items-center gap-3 text-sm font-medium text-[#A6A2B8]">
          <Disc3 size={20} className="vinyl-spin text-[#FF2A85]" />
          <span>{t('loadingApp')}</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  const isAdmin = user.TipoUsuario === 'Admin';

  return (
    <div
      data-vibe={vibeTheme === 'default' ? undefined : vibeTheme}
      className="min-h-screen bg-[#0B0A10] text-[#F4F3F8] transition-colors duration-300"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-xl focus:bg-[var(--accent-secondary)] focus:px-4 focus:py-2.5 focus:font-display focus:text-xs focus:font-bold focus:text-[#0B0A10]"
      >
        {t('skipToMain')}
      </a>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {route === 'catalogo'
          ? `Exibindo catálogo com ${filteredMusicas.length} ${filteredMusicas.length === 1 ? 'faixa' : 'faixas'}.`
          : ''}
      </div>

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
      <EasterEggOverlay
        active={easterEggActive}
        onDismiss={() => {
          setEasterEggActive(false);
          setMascotMood('idle');
        }}
      />

      <div className="flex min-h-screen">
        {/* Mobile Sidebar Backdrop */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar Navigation (260px desktop) */}
        <aside
          aria-label="Barra lateral de navegação"
          className={`fixed inset-y-0 left-0 z-40 flex w-[264px] shrink-0 flex-col justify-between border-r border-white/10 bg-[#0F0D17] p-5 transition-transform duration-200 lg:static lg:translate-x-0 ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="space-y-6">
            {/* Brand Mark (5x click Easter Egg) */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleFiveClickTrigger}
                className="text-left focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)] rounded-xl"
                title="MTB Musics (clique 5x seguidas)"
              >
                <MtbLogo size="sm" />
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#A6A2B8] hover:bg-white/10 hover:text-white lg:hidden"
                aria-label="Fechar menu"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Primary Nav */}
            <nav aria-label={t('navSection')} className="space-y-1.5">
              <p className="px-3 pb-1 text-xs font-medium text-[#6D6880]">{t('navSection')}</p>

              <button
                type="button"
                onClick={() => navigateTo('catalogo')}
                aria-current={route === 'catalogo' || route === 'detalhes' ? 'page' : undefined}
                className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  route === 'catalogo' || route === 'detalhes'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[#C7C3D8] hover:bg-white/5 hover:text-white'
                }`}
              >
                <ListMusic size={17} aria-hidden="true" />
                {t('exploreCatalog')}
              </button>

              <button
                type="button"
                onClick={() => {
                  setLibrarySelection(null);
                  navigateTo('biblioteca');
                }}
                aria-current={route === 'biblioteca' && librarySelection === null ? 'page' : undefined}
                className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  route === 'biblioteca'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[#C7C3D8] hover:bg-white/5 hover:text-white'
                }`}
              >
                <Library size={17} aria-hidden="true" />
                {t('library')}
              </button>

              <button
                type="button"
                onClick={() => navigateTo('perfil')}
                aria-current={route === 'perfil' ? 'page' : undefined}
                className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  route === 'perfil'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[#C7C3D8] hover:bg-white/5 hover:text-white'
                }`}
              >
                <UserIcon size={17} aria-hidden="true" />
                {t('myProfile')}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setDeviceModalOpen(true);
                }}
                aria-haspopup="dialog"
                className={`flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  connectedDevice.tipo !== 'local'
                    ? 'border border-[var(--accent-secondary)]/45 bg-[var(--accent-secondary)]/12 text-[var(--accent-secondary)]'
                    : 'text-[#C7C3D8] hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  {connectedDevice.tipo === 'tv' ? (
                    <Tv size={17} className="shrink-0" aria-hidden="true" />
                  ) : (
                    <Cast size={17} className="shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">
                    {connectedDevice.tipo !== 'local'
                      ? connectedDevice.nome
                      : t('connectDevice')}
                  </span>
                </span>
              </button>

              <LanguageSwitcher
                variant="sidebar"
                onChanged={(code) => {
                  const chosen = LOCALE_OPTIONS.find((o) => o.code === code);
                  if (chosen) {
                    notify('success', `${t('language')}: ${chosen.label}`);
                  }
                }}
              />
            </nav>

            {/* YouTube Music Style Sidebar Playlists Section */}
            <nav aria-label={t('playlistsSection')} className="space-y-1.5 border-t border-white/10 pt-5">
              <p className="px-3 pb-1 text-xs font-medium text-[#6D6880]">{t('playlistsSection')}</p>

              <button
                type="button"
                onClick={() => openCreatePlaylistModal([])}
                className="flex min-h-[42px] w-full items-center gap-3 rounded-xl border border-white/12 bg-[#13111C] px-3 py-2 text-sm font-semibold text-white transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)] whitespace-nowrap"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/10">
                  <Plus size={14} aria-hidden="true" />
                </span>
                {t('newPlaylist')}
              </button>

              <button
                type="button"
                onClick={() => {
                  setLibrarySelection('liked');
                  navigateTo('biblioteca');
                }}
                aria-current={route === 'biblioteca' && librarySelection === 'liked' ? 'page' : undefined}
                className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                  route === 'biblioteca' && librarySelection === 'liked'
                    ? 'bg-white/10 text-white'
                    : 'text-[#C7C3D8] hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Heart size={15} fill="currentColor" className="shrink-0 text-[#FF2A85]" aria-hidden="true" />
                  <span className="truncate">{t('likedSongs')}</span>
                </span>
                <span className="font-mono text-[11px] text-[#A6A2B8] tabular-nums">
                  {likedIds.length}
                </span>
              </button>

              <div className="toca-scroll max-h-40 space-y-1 overflow-y-auto pr-1">
                {playlists.map((pl) => {
                  const isActive = route === 'biblioteca' && librarySelection === pl.idPlaylist;
                  return (
                    <button
                      key={pl.idPlaylist}
                      type="button"
                      onClick={() => {
                        setLibrarySelection(pl.idPlaylist);
                        navigateTo('biblioteca');
                      }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex min-h-[38px] w-full items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-left text-xs transition-colors ${
                        isActive
                          ? 'bg-white/10 font-semibold text-[var(--accent-secondary)]'
                          : 'text-[#A6A2B8] hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span className="truncate">{pl.Nome}</span>
                      <span className="shrink-0 font-mono text-[10px] text-[#6D6880] tabular-nums">
                        {pl.musicasIds.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Admin Nav (RN02 & RN03) */}
            {isAdmin && (
              <nav aria-label={t('adminSection')} className="space-y-1.5 border-t border-white/10 pt-5">
                <p className="flex items-center gap-1.5 px-3 pb-1 text-xs font-medium text-[var(--accent-secondary)]">
                  <ShieldCheck size={13} aria-hidden="true" />
                  {t('adminSection')}
                </p>

                <button
                  type="button"
                  onClick={() => navigateTo('admin-musicas')}
                  aria-current={route === 'admin-musicas' ? 'page' : undefined}
                  className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    route === 'admin-musicas'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[#C7C3D8] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Music size={17} aria-hidden="true" />
                  {t('manageSongs')}
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('admin-generos')}
                  aria-current={route === 'admin-generos' ? 'page' : undefined}
                  className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    route === 'admin-generos'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[#C7C3D8] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Tag size={17} aria-hidden="true" />
                  {t('manageGenres')}
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('admin-usuarios')}
                  aria-current={route === 'admin-usuarios' ? 'page' : undefined}
                  className={`flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    route === 'admin-usuarios'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[#C7C3D8] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Users size={17} aria-hidden="true" />
                  {t('manageUsers')}
                </button>
              </nav>
            )}
          </div>

          {/* Interactive Mascot */}
          <div className="mt-6">
            <TocaMascot
              mood={mascotMood}
              tip={mascotTip}
              onMascotClick={handleFiveClickTrigger}
            />
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/10 bg-[#0B0A10]/90 px-4 py-3.5 backdrop-blur-md sm:px-8">
            <div className="flex flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-expanded={mobileMenuOpen}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 text-[#C7C3D8] hover:text-white lg:hidden"
                aria-label="Abrir menu"
              >
                <Menu size={18} aria-hidden="true" />
              </button>

              <div className="relative w-full max-w-md">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  placeholder={t('globalSearch')}
                  aria-label={t('globalSearchAria')}
                  className="min-h-[40px] w-full rounded-xl border border-white/12 bg-[#13111C] px-4 py-2 text-sm text-white placeholder-[#6D6880] transition-colors focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setDeviceModalOpen(true)}
                aria-haspopup="dialog"
                aria-label={
                  connectedDevice.tipo !== 'local'
                    ? `${connectedDevice.nome}`
                    : t('connectDevice')
                }
                title={
                  connectedDevice.tipo !== 'local'
                    ? `${t('castingTo')} ${connectedDevice.nome}`
                    : t('connectDevice')
                }
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  connectedDevice.tipo !== 'local'
                    ? 'border-[var(--accent-secondary)]/60 bg-[var(--accent-secondary)]/15 text-[var(--accent-secondary)]'
                    : 'border-white/15 bg-[#13111C] text-[#F4F3F8] hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)]'
                }`}
              >
                {connectedDevice.tipo === 'tv' ? (
                  <Tv size={15} aria-hidden="true" />
                ) : (
                  <Cast size={15} aria-hidden="true" />
                )}
                <span className="hidden md:inline max-w-[140px] truncate">
                  {connectedDevice.tipo !== 'local'
                    ? connectedDevice.nome
                    : t('connectTv')}
                </span>
              </button>

              <AccessibilityMenu compact />

              <button
                type="button"
                onClick={() => navigateTo('perfil')}
                aria-label={`${t('myProfile')}: ${user.Nome}`}
                className="hidden min-h-[40px] items-center gap-2.5 rounded-xl border border-white/10 bg-[#13111C] px-3 py-1.5 text-left transition-colors hover:border-white/25 sm:flex"
              >
                <UserAvatar nome={user.Nome} avatarId={user.AvatarId} size="xs" />
                <span className="max-w-[130px] truncate text-xs font-semibold text-white">
                  {user.Nome}
                </span>
                <span className="font-mono text-[11px] text-[var(--accent-secondary)]">
                  {user.TipoUsuario}
                </span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#13111C] px-3.5 py-2 text-xs font-semibold text-[#F4F3F8] transition-colors hover:border-[#FF2A85] hover:text-[#FF85B8] whitespace-nowrap shrink-0"
              >
                <LogOut size={14} aria-hidden="true" />
                {t('logout')}
              </button>
            </div>
          </header>

          {/* Main Content Viewport */}
          <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 pb-24 focus:outline-none sm:px-8 sm:py-8">
            {route === 'catalogo' && (
              <CatalogView
                musicas={filteredMusicas}
                generos={generos}
                searchQuery={searchQuery}
                onSearchChange={handleSearchInput}
                selectedGenreId={selectedGenreId}
                onSelectGenre={setSelectedGenreId}
                onOpenSong={(musica) => {
                  setActiveSong(musica);
                  setRoute('detalhes');
                }}
                featuredSong={featuredSong}
                vibeLabel={vibeLabel}
                onResetVibe={handleResetVibe}
                likedIds={likedIds}
                onToggleLike={handleToggleLike}
                onOpenAddToPlaylist={(musica) => setAddToPlaylistSong(musica)}
              />
            )}

            {route === 'biblioteca' && (
              <LibraryView
                playlists={playlists}
                likedIds={likedIds}
                musicas={musicas}
                selectedTarget={librarySelection}
                onSelectTarget={setLibrarySelection}
                onOpenCreatePlaylist={() => openCreatePlaylistModal([])}
                onOpenEditPlaylist={openEditPlaylistModal}
                onDeletePlaylist={handleDeletePlaylist}
                onRemoveTrackFromPlaylist={handleRemoveTrackFromPlaylist}
                onToggleLike={handleToggleLike}
                onOpenSong={(musica) => {
                  setActiveSong(musica);
                  setRoute('detalhes');
                }}
                onExploreCatalog={() => navigateTo('catalogo')}
              />
            )}

            {route === 'detalhes' && activeSong && (
              <SongDetailView
                musica={activeSong}
                onBack={() => setRoute('catalogo')}
                onFilterByGenre={(idGenero) => {
                  setSelectedGenreId(idGenero);
                  setRoute('catalogo');
                }}
                isLiked={likedIds.includes(activeSong.idMusica)}
                onToggleLike={handleToggleLike}
                onOpenAddToPlaylist={(musica) => setAddToPlaylistSong(musica)}
                connectedDevice={connectedDevice}
                onOpenConnectDevice={() => setDeviceModalOpen(true)}
              />
            )}

            {route === 'perfil' && (
              <ProfileView
                user={user}
                onUserUpdated={(updated) => {
                  setUser(updated);
                  triggerMascot('celebrate', 'Perfil atualizado com sucesso!');
                }}
                onNotify={notify}
              />
            )}

            {route === 'admin-musicas' && isAdmin && (
              <AdminMusicasView
                musicas={musicas}
                generos={generos}
                onDataChanged={loadCatalogData}
                onNotify={notify}
                onCelebrate={() =>
                  triggerMascot('celebrate', 'Nova faixa adicionada ao catálogo!')
                }
              />
            )}

            {route === 'admin-generos' && isAdmin && (
              <AdminGenerosView
                generos={generos}
                onDataChanged={loadCatalogData}
                onNotify={notify}
                onCelebrate={() =>
                  triggerMascot('celebrate', 'Novo gênero cadastrado com sucesso!')
                }
              />
            )}

            {route === 'admin-usuarios' && isAdmin && (
              <AdminUsuariosView
                currentUserId={user.idUsuario}
                onNotify={notify}
                onCelebrate={() =>
                  triggerMascot('celebrate', 'Novo usuário cadastrado no sistema!')
                }
              />
            )}
          </main>
        </div>
      </div>

      {/* Modals: Nova Playlist / Editar Playlist & Salvar na Playlist */}
      <PlaylistModal
        open={playlistModalOpen}
        editingPlaylist={editingPlaylist}
        initialSongIds={initialPlaylistSongIds}
        musicas={musicas}
        onClose={() => {
          setPlaylistModalOpen(false);
          setEditingPlaylist(null);
        }}
        onSubmit={handleSavePlaylist}
      />

      <AddToPlaylistModal
        musica={addToPlaylistSong}
        playlists={playlists}
        onClose={() => setAddToPlaylistSong(null)}
        onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
        onCreateNewWithSong={(musica) => {
          setAddToPlaylistSong(null);
          openCreatePlaylistModal([musica.idMusica]);
        }}
      />

      <ConnectDeviceModal
        open={deviceModalOpen}
        devices={devices}
        connectedDeviceId={connectedDevice.id}
        remoteVolume={remoteVolume}
        activeSong={activeSong}
        onClose={() => setDeviceModalOpen(false)}
        onSelectDevice={handleSelectDevice}
        onVolumeChange={setRemoteVolume}
        onAddCustomDevice={handleAddCustomDevice}
      />

      {/* Floating Action Button: Modo Sextou / Vibe Aleatória */}
      <button
        type="button"
        onClick={handleRandomVibe}
        className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-2xl border border-[var(--accent-secondary)] bg-[#13111C]/95 px-4 py-3 font-display text-xs font-bold text-[var(--accent-secondary)] shadow-2xl backdrop-blur-md transition-transform duration-150 hover:scale-105 active:scale-95"
        title={t('sextouTitle')}
      >
        <Dices size={17} />
        <span className="whitespace-nowrap">{t('sextouBtn')}</span>
      </button>
    </div>
  );
}
