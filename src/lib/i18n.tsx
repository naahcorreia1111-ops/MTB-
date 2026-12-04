import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type AppLocale = 'pt' | 'en' | 'es';

export interface LocaleOption {
  code: AppLocale;
  short: string;
  label: string;
  htmlLang: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { code: 'pt', short: 'PT', label: 'Português (BR)', htmlLang: 'pt-BR' },
  { code: 'en', short: 'EN', label: 'English (US)', htmlLang: 'en-US' },
  { code: 'es', short: 'ES', label: 'Español (ES)', htmlLang: 'es-ES' },
];

const STORAGE_KEY = 'mtb_lang';

const MESSAGES = {
  pt: {
    skipToMain: 'Pular para o conteúdo principal',
    skipToLogin: 'Pular para o formulário de login',
    loadingApp: 'Carregando MTB Musics...',
    navSection: 'Navegação',
    exploreCatalog: 'Explorar Catálogo',
    library: 'Biblioteca',
    myProfile: 'Meu Perfil',
    connectDevice: 'Conectar dispositivo',
    language: 'Idioma',
    playlistsSection: 'Playlists',
    newPlaylist: 'Nova playlist',
    likedSongs: 'Músicas Curtidas',
    adminSection: 'Administração',
    manageSongs: 'Gestão de Músicas',
    manageGenres: 'Gestão de Gêneros',
    manageUsers: 'Gestão de Usuários',
    globalSearch: 'Busca global por título ou artista...',
    globalSearchAria: 'Busca global de músicas',
    connectTv: 'Conectar TV',
    logout: 'Sair',
    sextouBtn: 'Sextou / Vibe Aleatória',
    sextouTitle: 'Sortear música aleatória e mudar a paleta conforme o gênero',
    accessibility: 'Acessibilidade',
    accessibilityTitle: 'Recursos de Acessibilidade',

    // Login
    loginHeroTag: 'Sua cena, seu som',
    loginHeroTitle: 'Dê o play na sua próxima obsessão.',
    loginHeroDesc:
      'Dos clássicos que nunca morrem aos hits do Brasil. Monte suas playlists, acompanhe a letra e sinta o grave.',
    loginTitle: 'Entrar na plataforma',
    loginSubtitle: 'Acesso exclusivo para usuários cadastrados pelo administrador.',
    emailLabel: 'E-mail',
    passwordLabel: 'Senha',
    loginSubmitting: 'Autenticando...',
    loginSubmit: 'Entrar no Catálogo',
    showPassword: 'Mostrar senha',
    hidePassword: 'Ocultar senha',
    authSecurityTitle: 'Acesso protegido por senha',
    authSecurityDesc:
      'Tanto administradores quanto usuários precisam informar e-mail e senha válidos para acessar a plataforma.',

    // Catalog
    featuredTrack: 'Faixa em Destaque',
    openPlayerLyrics: 'Abrir Player & Letra',
    like: 'Curtir',
    liked: 'Curtida',
    saveToPlaylist: 'Salvar na playlist',
    resetTheme: 'Voltar ao Tema Padrão',
    allTab: 'Todos',
    intlTab: 'Internacionais',
    brTab: 'Brasileiros',
    filterPlaceholder: 'Filtrar por título ou artista...',
    allGenres: 'Todos os Gêneros',
    clearGenre: 'Limpar gênero',
    catalogTitle: 'Catálogo de Músicas',
    trackSingular: 'faixa',
    trackPlural: 'faixas',
    noSongsTitle: 'Nenhuma música encontrada',
    noSongsDesc: 'Tente outro termo de busca por título ou artista, ou limpe o filtro de gênero ativo.',
    clearFilters: 'Limpar filtros',
    playlistBtn: 'Playlist',
    noGenre: 'Sem gênero',

    // Library
    backToLibrary: 'Voltar à Biblioteca',
    autoCollection: 'Coleção Automática',
    personalPlaylist: 'Playlist Pessoal',
    likedSongsDesc: 'Todas as faixas que você favoritou no catálogo MTB Musics.',
    defaultPlaylistDesc: 'Playlist personalizada da sua biblioteca.',
    songSingular: 'música',
    songPlural: 'músicas',
    totalLabel: 'total',
    playFirst: 'Reproduzir Primeira',
    exploreCatalogBtn: 'Explorar Catálogo',
    editManageTracks: 'Editar & Gerenciar Faixas',
    deletePlaylistConfirm: 'Excluir playlist?',
    yes: 'Sim',
    no: 'Não',
    delete: 'Excluir',
    noLikedTitle: 'Nenhuma música curtida ainda',
    emptyPlaylistTitle: 'Esta playlist ainda está vazia',
    noLikedDesc: 'Clique no ícone de coração nas músicas do catálogo para salvá-las aqui.',
    emptyPlaylistDesc: 'Clique em "Editar & Gerenciar Faixas" ou adicione músicas direto pelo catálogo.',
    goToCatalog: 'Ir para o Catálogo',
    addTracks: 'Adicionar Faixas',
    personalCollection: 'Coleção Pessoal',
    yourLibrary: 'Sua Biblioteca',
    librarySubtitle: 'Suas playlists criadas e músicas curtidas organizadas em um só lugar.',
    tabAll: 'Tudo',
    newPlaylistDesc: 'Monte uma seleção personalizada',
    autoPlaylist: 'Playlist automática',
    recentLikes: 'Curtidas Recentemente',
    viewAll: 'Ver todas',

    // Song Detail
    backToCatalog: 'Voltar ao Catálogo',
    trackLabel: 'Faixa',
    restartTrack: 'Reiniciar faixa',
    pauseVinyl: 'Pausar Vinil',
    playVinyl: 'Tocar Vinil',
    castingTo: 'Transmitindo para',
    techSheet: 'Ficha Técnica',
    releaseDate: 'Lançamento',
    duration: 'Duração',
    createdAt: 'Data de Cadastro',
    updatedAt: 'Última Atualização',
    linkedGenres: 'Gêneros Vinculados (clique para filtrar)',
    noLinkedGenres: 'Nenhum gênero vinculado',
    lyricsTitle: 'Letra da Música',
    linesLabel: 'linhas',
    unavailable: 'Indisponível',
    noLyricsDesc: 'Esta faixa ainda não possui letra cadastrada no catálogo.',

    // Modals & Device Connect
    connectModalTitle: 'Conectar a um dispositivo',
    connectModalSubtitle: 'Transmita áudio para Smart TVs e caixas de som',
    playingNowOn: 'Reproduzindo agora em',
    disconnect: 'Desconectar',
    deviceVolume: 'Volume do dispositivo',
    availableDevices: 'Dispositivos disponíveis na rede',
    scanning: 'Buscando...',
    refresh: 'Atualizar',
    pairTvByCode: 'Parear TV via código',
    cancel: 'Cancelar',
    tvNameLabel: 'Nome da TV',
    tvCodeLabel: 'Código exibido na TV (opcional)',
    pairAndConnectTv: 'Vincular e Conectar TV',
    linkAnotherTv: 'Vincular outra TV por código',
    saveInPlaylist: 'Salvar na playlist',
    noPlaylistsYet: 'Você ainda não criou nenhuma playlist.',
    newPlaylistWithSong: 'Nova playlist com esta música',
    editPlaylistTitle: 'Editar Playlist',
    newPlaylistTitle: 'Nova Playlist',
    playlistNameLabel: 'Nome da Playlist',
    playlistDescLabel: 'Descrição (opcional)',
    selectSongsLabel: 'Selecionar Músicas',
    saveChanges: 'Salvar Alterações',
    createPlaylistBtn: 'Criar Playlist',
    saving: 'Salvando...',
  },
  en: {
    skipToMain: 'Skip to main content',
    skipToLogin: 'Skip to login form',
    loadingApp: 'Loading MTB Musics...',
    navSection: 'Navigation',
    exploreCatalog: 'Explore Catalog',
    library: 'Library',
    myProfile: 'My Profile',
    connectDevice: 'Connect device',
    language: 'Language',
    playlistsSection: 'Playlists',
    newPlaylist: 'New playlist',
    likedSongs: 'Liked Songs',
    adminSection: 'Administration',
    manageSongs: 'Manage Songs',
    manageGenres: 'Manage Genres',
    manageUsers: 'Manage Users',
    globalSearch: 'Search by title or artist...',
    globalSearchAria: 'Global song search',
    connectTv: 'Connect TV',
    logout: 'Sign out',
    sextouBtn: 'Friday Vibe / Random',
    sextouTitle: 'Pick a random song and adapt the theme palette to its genre',
    accessibility: 'Accessibility',
    accessibilityTitle: 'Accessibility Settings',

    // Login
    loginHeroTag: 'Your scene, your sound',
    loginHeroTitle: 'Press play on your next obsession.',
    loginHeroDesc:
      'From timeless classics to Brazil’s biggest hits. Build your playlists, follow the lyrics, and feel the bass.',
    loginTitle: 'Sign in to platform',
    loginSubtitle: 'Exclusive access for administrator-registered accounts.',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    loginSubmitting: 'Signing in...',
    loginSubmit: 'Enter Catalog',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    authSecurityTitle: 'Password-protected access',
    authSecurityDesc:
      'Both administrators and regular users must enter a valid email and password to access the platform.',

    // Catalog
    featuredTrack: 'Featured Track',
    openPlayerLyrics: 'Open Player & Lyrics',
    like: 'Like',
    liked: 'Liked',
    saveToPlaylist: 'Save to playlist',
    resetTheme: 'Reset Default Theme',
    allTab: 'All',
    intlTab: 'International',
    brTab: 'Brazilian',
    filterPlaceholder: 'Filter by title or artist...',
    allGenres: 'All Genres',
    clearGenre: 'Clear genre',
    catalogTitle: 'Music Catalog',
    trackSingular: 'track',
    trackPlural: 'tracks',
    noSongsTitle: 'No songs found',
    noSongsDesc: 'Try another search term by title or artist, or clear the active genre filter.',
    clearFilters: 'Clear filters',
    playlistBtn: 'Playlist',
    noGenre: 'No genre',

    // Library
    backToLibrary: 'Back to Library',
    autoCollection: 'Auto Collection',
    personalPlaylist: 'Personal Playlist',
    likedSongsDesc: 'All tracks you favorited in the MTB Musics catalog.',
    defaultPlaylistDesc: 'Custom playlist in your library.',
    songSingular: 'song',
    songPlural: 'songs',
    totalLabel: 'total',
    playFirst: 'Play First',
    exploreCatalogBtn: 'Explore Catalog',
    editManageTracks: 'Edit & Manage Tracks',
    deletePlaylistConfirm: 'Delete playlist?',
    yes: 'Yes',
    no: 'No',
    delete: 'Delete',
    noLikedTitle: 'No liked songs yet',
    emptyPlaylistTitle: 'This playlist is empty',
    noLikedDesc: 'Click the heart icon on any catalog track to save it here.',
    emptyPlaylistDesc: 'Click "Edit & Manage Tracks" or add songs straight from the catalog.',
    goToCatalog: 'Go to Catalog',
    addTracks: 'Add Tracks',
    personalCollection: 'Personal Collection',
    yourLibrary: 'Your Library',
    librarySubtitle: 'Your created playlists and liked songs organized in one place.',
    tabAll: 'All',
    newPlaylistDesc: 'Build a custom music selection',
    autoPlaylist: 'Auto playlist',
    recentLikes: 'Recently Liked',
    viewAll: 'View all',

    // Song Detail
    backToCatalog: 'Back to Catalog',
    trackLabel: 'Track',
    restartTrack: 'Restart track',
    pauseVinyl: 'Pause Vinyl',
    playVinyl: 'Play Vinyl',
    castingTo: 'Casting to',
    techSheet: 'Track Info',
    releaseDate: 'Release Date',
    duration: 'Duration',
    createdAt: 'Added On',
    updatedAt: 'Last Updated',
    linkedGenres: 'Linked Genres (click to filter)',
    noLinkedGenres: 'No linked genres',
    lyricsTitle: 'Song Lyrics',
    linesLabel: 'lines',
    unavailable: 'Unavailable',
    noLyricsDesc: 'This track does not have lyrics registered in the catalog yet.',

    // Modals & Device Connect
    connectModalTitle: 'Connect to a device',
    connectModalSubtitle: 'Stream audio to Smart TVs and wireless speakers',
    playingNowOn: 'Playing now on',
    disconnect: 'Disconnect',
    deviceVolume: 'Device volume',
    availableDevices: 'Available devices on network',
    scanning: 'Scanning...',
    refresh: 'Refresh',
    pairTvByCode: 'Pair TV by code',
    cancel: 'Cancel',
    tvNameLabel: 'TV Name',
    tvCodeLabel: 'Code shown on TV (optional)',
    pairAndConnectTv: 'Pair and Connect TV',
    linkAnotherTv: 'Link another TV by code',
    saveInPlaylist: 'Save to playlist',
    noPlaylistsYet: 'You have not created any playlists yet.',
    newPlaylistWithSong: 'New playlist with this song',
    editPlaylistTitle: 'Edit Playlist',
    newPlaylistTitle: 'New Playlist',
    playlistNameLabel: 'Playlist Name',
    playlistDescLabel: 'Description (optional)',
    selectSongsLabel: 'Select Songs',
    saveChanges: 'Save Changes',
    createPlaylistBtn: 'Create Playlist',
    saving: 'Saving...',
  },
  es: {
    skipToMain: 'Ir al contenido principal',
    skipToLogin: 'Ir al formulario de acceso',
    loadingApp: 'Cargando MTB Musics...',
    navSection: 'Navegación',
    exploreCatalog: 'Explorar Catálogo',
    library: 'Biblioteca',
    myProfile: 'Mi Perfil',
    connectDevice: 'Conectar dispositivo',
    language: 'Idioma',
    playlistsSection: 'Playlists',
    newPlaylist: 'Nueva playlist',
    likedSongs: 'Me gusta',
    adminSection: 'Administración',
    manageSongs: 'Gestión de Canciones',
    manageGenres: 'Gestión de Géneros',
    manageUsers: 'Gestión de Usuarios',
    globalSearch: 'Buscar por título o artista...',
    globalSearchAria: 'Búsqueda global de canciones',
    connectTv: 'Conectar TV',
    logout: 'Salir',
    sextouBtn: 'Modo Viernes / Aleatorio',
    sextouTitle: 'Elegir una canción aleatoria y adaptar la paleta al género',
    accessibility: 'Accesibilidad',
    accessibilityTitle: 'Opciones de Accesibilidad',

    // Login
    loginHeroTag: 'Tu escena, tu sonido',
    loginHeroTitle: 'Dale play a tu próxima obsesión.',
    loginHeroDesc:
      'De los clásicos eternos a los hits de Brasil. Arma tus playlists, sigue la letra y siente el grave.',
    loginTitle: 'Iniciar sesión',
    loginSubtitle: 'Acceso exclusivo para cuentas registradas por el administrador.',
    emailLabel: 'Correo electrónico',
    passwordLabel: 'Contraseña',
    loginSubmitting: 'Iniciando sesión...',
    loginSubmit: 'Entrar al Catálogo',
    showPassword: 'Mostrar contraseña',
    hidePassword: 'Ocultar contraseña',
    authSecurityTitle: 'Acceso protegido con contraseña',
    authSecurityDesc:
      'Tanto administradores como usuarios deben ingresar su correo electrónico y contraseña válidos para acceder a la plataforma.',

    // Catalog
    featuredTrack: 'Pista Destacada',
    openPlayerLyrics: 'Abrir Reproductor y Letra',
    like: 'Me gusta',
    liked: 'Te gusta',
    saveToPlaylist: 'Guardar en playlist',
    resetTheme: 'Restaurar Tema',
    allTab: 'Todos',
    intlTab: 'Internacionales',
    brTab: 'Brasileños',
    filterPlaceholder: 'Filtrar por título o artista...',
    allGenres: 'Todos los Géneros',
    clearGenre: 'Limpiar género',
    catalogTitle: 'Catálogo de Música',
    trackSingular: 'pista',
    trackPlural: 'pistas',
    noSongsTitle: 'No se encontraron canciones',
    noSongsDesc: 'Prueba otro término por título o artista, o limpia el filtro de género activo.',
    clearFilters: 'Limpiar filtros',
    playlistBtn: 'Playlist',
    noGenre: 'Sin género',

    // Library
    backToLibrary: 'Volver a la Biblioteca',
    autoCollection: 'Colección Automática',
    personalPlaylist: 'Playlist Personal',
    likedSongsDesc: 'Todas las canciones que marcaste como favoritas en MTB Musics.',
    defaultPlaylistDesc: 'Playlist personalizada de tu biblioteca.',
    songSingular: 'canción',
    songPlural: 'canciones',
    totalLabel: 'total',
    playFirst: 'Reproducir Primera',
    exploreCatalogBtn: 'Explorar Catálogo',
    editManageTracks: 'Editar y Gestionar Pistas',
    deletePlaylistConfirm: '¿Eliminar playlist?',
    yes: 'Sí',
    no: 'No',
    delete: 'Eliminar',
    noLikedTitle: 'Aún no tienes canciones favoritas',
    emptyPlaylistTitle: 'Esta playlist aún está vacía',
    noLikedDesc: 'Pulsa el corazón en cualquier canción del catálogo para guardarla aquí.',
    emptyPlaylistDesc: 'Pulsa "Editar y Gestionar Pistas" o añade canciones desde el catálogo.',
    goToCatalog: 'Ir al Catálogo',
    addTracks: 'Añadir Pistas',
    personalCollection: 'Colección Personal',
    yourLibrary: 'Tu Biblioteca',
    librarySubtitle: 'Tus playlists creadas y canciones favoritas en un solo lugar.',
    tabAll: 'Todo',
    newPlaylistDesc: 'Crea una selección personalizada',
    autoPlaylist: 'Playlist automática',
    recentLikes: 'Favoritas Recientes',
    viewAll: 'Ver todas',

    // Song Detail
    backToCatalog: 'Volver al Catálogo',
    trackLabel: 'Pista',
    restartTrack: 'Reiniciar pista',
    pauseVinyl: 'Pausar Vinilo',
    playVinyl: 'Reproducir Vinilo',
    castingTo: 'Transmitiendo a',
    techSheet: 'Ficha Técnica',
    releaseDate: 'Lanzamiento',
    duration: 'Duración',
    createdAt: 'Fecha de Registro',
    updatedAt: 'Última Actualización',
    linkedGenres: 'Géneros Vinculados (clic para filtrar)',
    noLinkedGenres: 'Sin géneros vinculados',
    lyricsTitle: 'Letra de la Canción',
    linesLabel: 'líneas',
    unavailable: 'No disponible',
    noLyricsDesc: 'Esta pista aún no tiene letra registrada en el catálogo.',

    // Modals & Device Connect
    connectModalTitle: 'Conectar a un dispositivo',
    connectModalSubtitle: 'Transmite audio a Smart TVs y altavoces',
    playingNowOn: 'Reproduciendo ahora en',
    disconnect: 'Desconectar',
    deviceVolume: 'Volumen del dispositivo',
    availableDevices: 'Dispositivos disponibles en la red',
    scanning: 'Buscando...',
    refresh: 'Actualizar',
    pairTvByCode: 'Vincular TV por código',
    cancel: 'Cancelar',
    tvNameLabel: 'Nombre de la TV',
    tvCodeLabel: 'Código mostrado en la TV (opcional)',
    pairAndConnectTv: 'Vincular y Conectar TV',
    linkAnotherTv: 'Vincular otra TV por código',
    saveInPlaylist: 'Guardar en playlist',
    noPlaylistsYet: 'Aún no has creado ninguna playlist.',
    newPlaylistWithSong: 'Nueva playlist con esta canción',
    editPlaylistTitle: 'Editar Playlist',
    newPlaylistTitle: 'Nueva Playlist',
    playlistNameLabel: 'Nombre de la Playlist',
    playlistDescLabel: 'Descripción (opcional)',
    selectSongsLabel: 'Seleccionar Canciones',
    saveChanges: 'Guardar Cambios',
    createPlaylistBtn: 'Crear Playlist',
    saving: 'Guardando...',
  },
} as const;

export type TranslationKey = keyof typeof MESSAGES.pt;

interface LanguageContextValue {
  locale: AppLocale;
  setLocale: (loc: AppLocale) => void;
  currentOption: LocaleOption;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function loadInitialLocale(): AppLocale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'pt' || saved === 'en' || saved === 'es') return saved;
  } catch {
    // Ignore storage error
  }
  return 'pt';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<AppLocale>(loadInitialLocale);

  const currentOption =
    LOCALE_OPTIONS.find((opt) => opt.code === locale) || LOCALE_OPTIONS[0];

  useEffect(() => {
    document.documentElement.lang = currentOption.htmlLang;
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // Ignore storage error
    }
  }, [locale, currentOption.htmlLang]);

  const setLocale = useCallback((loc: AppLocale) => {
    setLocaleState(loc);
  }, []);

  const t = useCallback(
    (key: TranslationKey) => MESSAGES[locale][key] || MESSAGES.pt[key],
    [locale]
  );

  return (
    <LanguageContext.Provider value={{ locale, setLocale, currentOption, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
