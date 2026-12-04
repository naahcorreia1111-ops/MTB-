import crypto from 'node:crypto';
import type { DatabaseSchema, Genero, Musica, MusicaGenero } from '../src/types';

export function sha256(text: string): string {
  return crypto.createHash('sha256').update(text).digest('hex');
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash) return false;
  if (storedHash.includes(':')) {
    const [salt, expectedHex] = storedHash.split(':');
    if (!salt || !expectedHex) return false;
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }
  const actual = Buffer.from(sha256(password), 'hex');
  const expected = Buffer.from(storedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

const nowIso = '2026-01-15T10:00:00.000Z';

const SEED_GENEROS: Genero[] = [
  // Internacionais (17)
  { idGenero: 1, Nome: 'Pop', Descricao: 'Refrões chicletes, produção polida e energia mainstream global.', Categoria: 'Internacional' },
  { idGenero: 2, Nome: 'Rock', Descricao: 'Guitarras distorcidas, bateria marcante e atitude atemporal.', Categoria: 'Internacional' },
  { idGenero: 3, Nome: 'Hip-Hop / Rap', Descricao: 'Beats pesados, rimas afiadas e cultura urbana de rua.', Categoria: 'Internacional' },
  { idGenero: 4, Nome: 'Eletrônica (EDM)', Descricao: 'Sintetizadores pulsantes, drops hipnóticos e pistas noturnas.', Categoria: 'Internacional' },
  { idGenero: 5, Nome: 'R&B / Soul', Descricao: 'Groove envolvente, vocais expressivos e harmonias aveludadas.', Categoria: 'Internacional' },
  { idGenero: 6, Nome: 'Jazz', Descricao: 'Improviso livre, metais quentes e sofisticação harmônica.', Categoria: 'Internacional' },
  { idGenero: 7, Nome: 'Blues', Descricao: 'Melancolia elétrica, escala pentatônica e raiz do rock.', Categoria: 'Internacional' },
  { idGenero: 8, Nome: 'Reggae', Descricao: 'Contratempo solar, baixo profundo e vibração positiva.', Categoria: 'Internacional' },
  { idGenero: 9, Nome: 'Country', Descricao: 'Violões de aço, narrativas da estrada e raízes folk.', Categoria: 'Internacional' },
  { idGenero: 10, Nome: 'Metal', Descricao: 'Riffs extremos, pedal duplo veloz e intensidade máxima.', Categoria: 'Internacional' },
  { idGenero: 11, Nome: 'Punk', Descricao: 'Três acordes diretos, urgência crua e espírito DIY.', Categoria: 'Internacional' },
  { idGenero: 12, Nome: 'Indie / Alternativo', Descricao: 'Estética independente, texturas lo-fi e experimentação.', Categoria: 'Internacional' },
  { idGenero: 13, Nome: 'K-Pop', Descricao: 'Coreografias milimétricas, mix de pop, trap e estética futurista.', Categoria: 'Internacional' },
  { idGenero: 14, Nome: 'Reggaeton', Descricao: 'Dembow contagiante, percussão latina e calor das pistas.', Categoria: 'Internacional' },
  { idGenero: 15, Nome: 'Salsa', Descricao: 'Metais vibrantes, clave afro-caribenha e dança incessante.', Categoria: 'Internacional' },
  { idGenero: 16, Nome: 'Música Clássica (Erudita)', Descricao: 'Orquestrações sinfônicas, precisão secular e drama acústico.', Categoria: 'Internacional' },
  { idGenero: 17, Nome: 'Gospel', Descricao: 'Corais poderosos, espiritualidade e emoção vocal.', Categoria: 'Internacional' },

  // Brasileiros (15)
  { idGenero: 18, Nome: 'Samba', Descricao: 'Cavaquinho, pandeiro e a alma rítmica das rodas brasileiras.', Categoria: 'Brasileiro' },
  { idGenero: 19, Nome: 'Pagode', Descricao: 'Samba de roda moderno com romantismo e refrão coletivo.', Categoria: 'Brasileiro' },
  { idGenero: 20, Nome: 'Sertanejo', Descricao: 'Modas de viola, duetos apaixonados e arenas lotadas.', Categoria: 'Brasileiro' },
  { idGenero: 21, Nome: 'MPB (Música Popular Brasileira)', Descricao: 'Poesia melódica que funde tradição e vanguarda nacional.', Categoria: 'Brasileiro' },
  { idGenero: 22, Nome: 'Bossa Nova', Descricao: 'Violão sincopado, voz suave e brisa carioca dos anos 60.', Categoria: 'Brasileiro' },
  { idGenero: 23, Nome: 'Forró', Descricao: 'Sanfona, zabumba e triângulo embalando o arrasta-pé.', Categoria: 'Brasileiro' },
  { idGenero: 24, Nome: 'Funk', Descricao: 'Grave estalado dos bailes, tamborzão e potência das favelas.', Categoria: 'Brasileiro' },
  { idGenero: 25, Nome: 'Axé', Descricao: 'Explosão percussiva de trio elétrico e carnaval baiano.', Categoria: 'Brasileiro' },
  { idGenero: 26, Nome: 'Frevo', Descricao: 'Metais acelerados, sombrinhas no ar e energia de Olinda.', Categoria: 'Brasileiro' },
  { idGenero: 27, Nome: 'Trap Nacional', Descricao: '808 pesado, flow melódico e estética streetwear brasileira.', Categoria: 'Brasileiro' },
  { idGenero: 28, Nome: 'Piseiro', Descricao: 'Teclado marcado, dança viral e batida nordestina atual.', Categoria: 'Brasileiro' },
  { idGenero: 29, Nome: 'Baião', Descricao: 'Ritmo sertanejo raiz imortalizado por Luiz Gonzaga.', Categoria: 'Brasileiro' },
  { idGenero: 30, Nome: 'Choro', Descricao: 'Virtuosismo instrumental brasileiro em flauta, bandolim e violão.', Categoria: 'Brasileiro' },
  { idGenero: 31, Nome: 'Maracatu', Descricao: 'Tambores de nação, cortejo ancestral e força pernambucana.', Categoria: 'Brasileiro' },
  { idGenero: 32, Nome: 'Tecnobrega', Descricao: 'Sintetizadores vibrantes, aparelhagens e pop amazônico do Pará.', Categoria: 'Brasileiro' },
  { idGenero: 33, Nome: 'Pagodão Baiano', Descricao: 'Percussão pesada de Salvador, swingueira de rua e energia dos trios elétricos.', Categoria: 'Brasileiro' },
];

const SEED_MUSICAS: Musica[] = [
  {
    idMusica: 1,
    Titulo: 'Bohemian Rhapsody',
    Artista: 'Queen',
    DataLancamento: '1975-10-31',
    DuracaoSegundos: 354,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/0b56f4eee05fa1ea753c5654b2cdb70c/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video211/v4/6b/2b/a5/6b2ba55e-d935-257b-3252-3b82ad07b7f6/mzvf_7891307742785955818.1920w.h264lc.U.p.m4v',
    Letra: `Is this the real life? Is this just fantasy?
Caught in a landslide, no escape from reality
Open your eyes, look up to the skies and see
I'm just a poor boy, I need no sympathy
Because I'm easy come, easy go, little high, little low
Any way the wind blows doesn't really matter to me, to me

Mama, just killed a man
Put a gun against his head, pulled my trigger, now he's dead
Mama, life had just begun
But now I've gone and thrown it all away
Mama, ooh, didn't mean to make you cry
If I'm not back again this time tomorrow
Carry on, carry on as if nothing really matters

I see a little silhouetto of a man
Scaramouche, Scaramouche, will you do the Fandango?
Thunderbolt and lightning, very, very frightening me
(Galileo) Galileo, (Galileo) Galileo, Galileo Figaro, magnifico!

So you think you can stone me and spit in my eye?
So you think you can love me and leave me to die?
Oh, baby, can't do this to me, baby!
Just gotta get out, just gotta get right outta here!

Nothing really matters, anyone can see
Nothing really matters
Nothing really matters to me`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 2,
    Titulo: 'Evidências',
    Artista: 'Chitãozinho & Xororó',
    DataLancamento: '1990-08-15',
    DuracaoSegundos: 279,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/c828895e9d49ac0477ef027c3d950421/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video118/v4/a8/b4/48/a8b448d7-83f0-13d9-3e0c-74158a22f468/mzvf_5784028645483878613.1920w.h264lc.U.p.m4v',
    Letra: `Quando eu digo que deixei de te amar
É porque eu te amo
Quando eu digo que não quero mais você
É porque eu te quero

Eu tenho medo de te dar meu coração
E confessar que eu estou em tuas mãos
Mas não posso imaginar o que vai ser de mim
Se eu te perder um dia

E nessa loucura de dizer que não te quero
Vou negando as aparências
Disfarçando as evidências
Mas pra que viver fingindo
Se eu não posso enganar meu coração?
Eu sei que te amo!`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 3,
    Titulo: 'Garota de Ipanema',
    Artista: 'Tom Jobim & Vinícius de Moraes',
    DataLancamento: '1964-03-19',
    DuracaoSegundos: 324,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/089a65d4ca9765bd2d27aac40709b797/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video124/v4/68/37/83/683783e6-9d6c-7e1a-9e9b-f04f1ff0ecb3/mzvf_3800445837792666540.640x464.h264lc.U.p.m4v',
    Letra: `Olha que coisa mais linda
Mais cheia de graça
É ela, menina
Que vem e que passa
Num doce balanço
A caminho do mar

Moça do corpo dourado
Do sol de Ipanema
O seu balançado é mais que um poema
É a coisa mais linda que eu já vi passar

Ah, por que estou tão sozinho?
Ah, por que tudo é tão triste?
Ah, a beleza que existe
A beleza que não é só minha
Que também passa sozinha`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 4,
    Titulo: 'Baile de Favela',
    Artista: 'MC João',
    DataLancamento: '2015-11-20',
    DuracaoSegundos: 198,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/c9a75678624f36445632cc119d103aaa/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video115/v4/92/1f/c7/921fc7f2-a597-c04f-7f56-a509e933c21f/mzvf_2514627964415903938.1920w.h264lc.U.p.m4v',
    Letra: `Ela veio quente hoje eu tô fervendo
Quer desafiar, não tô entendendo
Subiu no salto, desceu até o chão
No ritmo pesado do tamborzão

O grave bate forte e faz tremer o som
A pista incendeia e todo mundo entra no tom
É baile de favela, energia sem igual
Batida envolvente no compasso principal`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 5,
    Titulo: 'Asa Branca',
    Artista: 'Luiz Gonzaga',
    DataLancamento: '1947-03-03',
    DuracaoSegundos: 172,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/109d46db7e8f0714bd8c673ab8107b8c/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video114/v4/95/be/cf/95becf68-f69f-4c83-5948-9746ca9f3b80/mzvf_13582397299826875410.640x464.h264lc.U.p.m4v',
    Letra: `Quando olhei a terra ardendo
Qual fogueira de São João
Eu perguntei a Deus do céu, ai
Por que tamanha judiação

Que braseiro, que fornalha
Nem um pé de plantação
Por falta d'água perdi meu gado
Morreu de sede meu alazão

Até mesmo a asa branca
Bateu asas do sertão
Então eu disse: adeus, Rosinha
Guarda contigo meu coração`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 6,
    Titulo: 'Máquina do Tempo',
    Artista: 'Matuê',
    DataLancamento: '2020-09-10',
    DuracaoSegundos: 228,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/9ad06bcb9f0bfe52bbd5e6ff464e4ca4/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video115/v4/bc/a8/ea/bca8ea51-6891-f463-011c-a415a8da8f25/mzvf_6177342072084244055.1920w.h264lc.U.p.m4v',
    Letra: `Se eu pudesse voltar no tempo e mudar o jogo
Fazer tudo de novo com a mesma fé e fogo
O grave do 808 ecoando pela cidade
Entre sonhos e vitórias buscando a verdade

Subindo de nível, olhando o horizonte neon
Transformando cada verso em um novo som
Sem olhar pra trás, acelerando na contramão
De Fortaleza pro mundo inteiro em rotação`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 7,
    Titulo: 'Construção',
    Artista: 'Chico Buarque',
    DataLancamento: '1971-12-01',
    DuracaoSegundos: 384,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/1ba965333c86fd5f3fb3a98d22b55bc6/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video125/v4/60/6b/e7/606be739-95b1-07c0-c391-81af2b4f0303/mzvf_8761499450399751377.1920w.h264lc.U.p.m4v',
    Letra: `Amou daquela vez como se fosse a última
Beijou sua mulher como se fosse a última
E cada filho seu como se fosse o único
E atravessou a rua com seu passo tímido

Subiu a construção como se fosse máquina
Ergueu no patamar quatro paredes sólidas
Tijolo com tijolo num desenho mágico
Seus olhos embotados de cimento e lágrima

Sentou pra descansar como se fosse sábado
Comeu feijão com arroz como se fosse um príncipe
Bebeu e soluçou como se fosse um náufrago
Dançou e gargalhou como se ouvisse música`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 8,
    Titulo: 'How You Like That',
    Artista: 'BLACKPINK',
    DataLancamento: '2020-06-26',
    DuracaoSegundos: 181,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/08b26a84be2b1030aef7c13a1720cf50/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video114/v4/1f/9b/d8/1f9bd869-ec83-8f09-23be-2e835ec968b0/mzvf_14690782461419233121.1920w.h264lc.U.p.m4v',
    Letra: `Look at you, now look at me
Look at you, now look at me
How you like that?
You gon' like that, that-that-that-that

Now look at you, now look at me
Bring out your boss bitch
Blackpink in your area!
Look up in the sky, it's a bird, it's a plane
Neon lights flashing through the midnight rain`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 9,
    Titulo: 'Blinding Lights',
    Artista: 'The Weeknd',
    DataLancamento: '2019-11-29',
    DuracaoSegundos: 200,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/fd00ebd6d30d7253f813dba3bb1c66a9/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video113/v4/6a/e8/e0/6ae8e039-4855-c1ec-ab87-1a349010859a/mzvf_5162835731448030244.1920w.h264lc.U.p.m4v',
    Letra: `I've been tryna call
I've been on my own for long enough
Maybe you can show me how to love, maybe
I'm going through withdrawals
You don't even have to do too much
You can turn me on with just a touch, baby

I said, ooh, I'm blinded by the lights
No, I can't sleep until I feel your touch
I said, ooh, I'm drowning in the night
Oh, when I'm like this, you're the one I trust`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 10,
    Titulo: 'Aquarela do Brasil',
    Artista: 'Ary Barroso',
    DataLancamento: '1939-01-20',
    DuracaoSegundos: 245,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/3f81d5009845b12ce3f346540202f6b9/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video114/v4/1e/8f/0b/1e8f0bcf-ac69-bb10-81f1-3777fbd747a3/mzvf_6339898237367174193.640x480.h264lc.U.p.m4v',
    Letra: `Brasil, meu Brasil brasileiro
Meu mulato inzoneiro
Vou cantar-te nos meus versos
O Brasil, samba que dá
Bamboleio que faz gingar
O Brasil do meu amor
Terra de Nosso Senhor

Abre a cortina do passado
Tira a mãe preta do cerrado
Bota o rei congo no congado
Brasil! Brasil!`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 11,
    Titulo: 'Cheia de Manias',
    Artista: 'Raça Negra',
    DataLancamento: '1992-05-10',
    DuracaoSegundos: 212,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/c4fe2f9ecaed2c8c32ff553d78d20cf6/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video118/v4/7a/4c/44/7a4c4432-e29a-c6ce-6312-24ee3cbeca06/mzvf_8447468069843838589.1920w.h264lc.U.p.m4v',
    Letra: `Cheia de manias, toda dengosa
Menina bonita, sabe que é gostosa
Com esse seu jeito faz o que quer de mim
Domina o meu coração, eu fico sem saber o que fazer

Didididiê, didididiê ê ê
Didididiê, didididiê ê ê
Quero me entregar pra você, meu bem
Te amar como nunca amei ninguém`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 12,
    Titulo: 'One More Time',
    Artista: 'Daft Punk',
    DataLancamento: '2000-11-13',
    DuracaoSegundos: 320,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/5718f7c81c27e0b2417e2a4c45224f8a/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video125/v4/f9/0e/d6/f90ed60a-a987-1dbb-a971-16a810c8ead0/mzvf_204661328966719781.640x480.h264lc.U.p.m4v',
    Letra: `One more time
We're gonna celebrate
Oh yeah, all right
Don't stop the dancing

One more time
Music's got me feeling so free
We're gonna celebrate
Celebrate and dance so free
One more time`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 13,
    Titulo: 'Voando Pro Pará',
    Artista: 'Joelma',
    DataLancamento: '2016-04-29',
    DuracaoSegundos: 205,
    CapaUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/9c/ee/b5/9ceeb5fd-87ae-9090-6d6f-a39fa4c4b3ae/16UMGIM23314.rgb.jpg/600x600bb.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video115/v4/c6/e5/27/c6e52717-ad9b-13b7-ac3e-9e30812f3ca5/mzvf_5692338334374379305.1920w.h264lc.U.p.m4v',
    Letra: `Eu vou tomar um tacacá
Dançar, curtir, ficar de boa
Pois quando chego no Pará
Me sinto bem, o tempo voa

Eu vou ficar por aqui
Que aqui é o meu lugar
Eu vou tomar um tacacá
E ser feliz pro que der e vier
No ritmo quente que faz balançar!`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 14,
    Titulo: 'Poeira / Energia Baiana',
    Artista: 'Ivete Sangalo',
    DataLancamento: '2003-08-22',
    DuracaoSegundos: 234,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/23bc861e5840d52c414e073b67d79c23/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video114/v4/bb/94/70/bb94708f-2880-9fe4-96c8-8316d8ae927c/mzvf_653205146403540566.720w.h264lc.U.p.m4v',
    Letra: `Poeira! Poeira!
Levantou poeira!
Por isso agora eu vou atrás da multidão
No trio elétrico batendo o coração

Tira o pé do chão que o axé chegou
O tambor ressoa e o verão brilhou
Salvador inteira canta em uma voz
Essa festa linda feita só pra nós!`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 15,
    Titulo: 'Smells Like Teen Spirit',
    Artista: 'Nirvana',
    DataLancamento: '1991-09-10',
    DuracaoSegundos: 301,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/fb71ce45bc9d3f2cb53977cf18d43b0a/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video221/v4/22/08/15/220815c9-2257-909a-ef38-fb30b332056b/mzvf_16463653080775829336.1920w.h264lc.U.p.m4v',
    Letra: `Load up on guns, bring your friends
It's fun to lose and to pretend
She's over-bored and self-assured
Oh no, I know a dirty word

Hello, hello, hello, how low
With the lights out, it's less dangerous
Here we are now, entertain us
I feel stupid and contagious
Here we are now, entertain us`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 16,
    Titulo: 'Penetra',
    Artista: 'O Kannalha',
    DataLancamento: '2023-08-25',
    DuracaoSegundos: 155,
    CapaUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/55/18/2d/55182d34-9b12-87a5-cd12-1df44fb91c7f/196589825742.jpg/600x600bb.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video221/v4/07/92/3d/07923d92-9b98-3040-cd66-257402b2139d/mzvf_7601573583869095222.1920w.h264lc.U.p.m4v',
    Letra: `O grave bate forte na rua de Salvador
No swing do pagodão o povo já se soltou
Chega na quebrada trazendo pressão no som
O Kannalha no comando botando todo mundo no tom`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 17,
    Titulo: 'Fraquinha',
    Artista: 'O Kannalha',
    DataLancamento: '2022-05-12',
    DuracaoSegundos: 168,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/4154a9629b19afdb8321a4ca718cd5dc/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video115/v4/70/6f/22/706f2270-95a0-4fcf-0617-c6d296d81577/mzvf_6453765799516667612.1920w.h264lc.U.p.m4v',
    Letra: `Bate o surdo e o repique na palma da mão
O paredão treme forte no meio do verão
Swing de Salvador que não deixa ninguém parado
Pagodão raiz pesado em todo lado`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 18,
    Titulo: 'DANÇARINA',
    Artista: 'Pedro Sampaio & MC Pedrinho',
    DataLancamento: '2022-02-10',
    DuracaoSegundos: 139,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/5626480ab73cfe8eb486f1b2d7cd598f/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video113/v4/e3/e6/e4/e3e6e474-48e5-129c-a98f-3acfaa52ea2a/mzvf_9222457992065509616.1920w.h264lc.U.p.m4v',
    Letra: `DJ Pedro Sampaio soltando a batida na pista
Grave eletrônico com funk que conquista
Todo mundo dançando até o sol raiar
A batida acelera e faz o corpo vibrar`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 19,
    Titulo: 'GALOPA',
    Artista: 'Pedro Sampaio',
    DataLancamento: '2021-09-16',
    DuracaoSegundos: 144,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/2ab12294d6e36b03de21c72bb57a6e2b/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video125/v4/41/38/ab/4138aba8-549e-ddcb-6424-1d326780e037/mzvf_10093081932127998569.1920w.h264lc.U.p.m4v',
    Letra: `Aumenta o grave que o beat já começou
Pedro Sampaio no comando incendiou o show
Paredão no talo, energia sem parar
Sobe o volume que a festa vai começar`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 20,
    Titulo: 'POCPOC',
    Artista: 'Pedro Sampaio',
    DataLancamento: '2023-11-23',
    DuracaoSegundos: 132,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/c6d99d33af58e50d3c3042d5f190e9a7/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video126/v4/78/2c/15/782c15d1-e28a-c790-7436-0b6282530d49/mzvf_14497645220027618205.1920w.h264lc.U.p.m4v',
    Letra: `Grave estalado e ritmo pra pista ferver
No compasso do funk ninguém consegue conter
Batida marcante no repeat da madrugada
Energia máxima da primeira à última virada`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 21,
    Titulo: 'Zona de Perigo',
    Artista: 'Léo Santana',
    DataLancamento: '2022-12-09',
    DuracaoSegundos: 145,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/351f662274be1fb6a1e17bb7f0649793/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video211/v4/45/8b/5b/458b5b73-1605-e8ab-545d-ac7a55c0c3b4/mzvf_11848870892836157462.1920w.h264lc.U.p.m4v',
    Letra: `Deslizando no trio no circuito de Salvador
O Gigante puxando a multidão no calor
Swing do pagodão com refrão de carnaval
Energia da Bahia em nível fenomenal`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 22,
    Titulo: 'Posturado e Calmo',
    Artista: 'Léo Santana',
    DataLancamento: '2023-05-19',
    DuracaoSegundos: 164,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/5cff6ea7673ff2b301237e9da56ada72/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video211/v4/75/72/f6/7572f6eb-6d76-163c-24d6-b392133ad636/mzvf_2526318812620752036.1920w.h264lc.U.p.m4v',
    Letra: `Posturado e calmo, o grave batendo forte
Da Barra até Ondina garantindo a nossa sorte
Metais e percussão no pulso da avenida
Léo Santana botando pressão na batida`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 23,
    Titulo: 'Santinha',
    Artista: 'Léo Santana',
    DataLancamento: '2016-11-25',
    DuracaoSegundos: 188,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/1847b26f814b4028e696776a3252111d/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video118/v4/2b/36/c4/2b36c485-786b-bcda-d80f-4273442df6ec/mzvf_7861370696238912038.1920w.h264lc.U.p.m4v',
    Letra: `Quando o trio passa o chão inteiro balança
Clássico do verão baiano que nunca cansa
Na pipoca ou no camarote todo mundo vai cantar
A energia de Salvador pronta pra decolar`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 24,
    Titulo: 'Café PQG (Preto, Quente, Gostoso)',
    Artista: 'O Kannalha',
    DataLancamento: '2026-10-16',
    DuracaoSegundos: 144,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/02be475ed6121fef2a927e28f5d22cc3/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video114/v4/6c/c4/07/6cc407ad-6150-81ec-5689-924133576917/mzvf_3996084083783974631.1920w.h264lc.U.p.m4v',
    Letra: `Café PQG, café PQG
Preto, quente, gostoso pra ferver
O swing do pagodão domina o verão inteiro
De Salvador pro Brasil com o grave brasileiro`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
  {
    idMusica: 25,
    Titulo: 'BATE COXA',
    Artista: 'Pedro Sampaio, MC Marsha, MC Iguinho da CT & Gordinho Bolado',
    DataLancamento: '2026-11-26',
    DuracaoSegundos: 128,
    CapaUrl: 'https://cdn-images.dzcdn.net/images/cover/a1daba932b0a93ef42df76700e88dcbf/500x500-000000-80-0-0.jpg',
    VideoUrl: 'https://video-ssl.itunes.apple.com/itunes-assets/Video211/v4/2a/dd/2c/2add2cbb-c24b-2911-60ed-c8df8bac6491/mzvf_415228718087230181.1920w.h264lc.U.p.m4v',
    Letra: `DJ Pedro Sampaio misturando os beats do Brasil
Do Rio e São Paulo ao brega-funk que explodiu
Coreografia pesada no calor da Bahia
Bate coxa no grave até nascer o dia`,
    DataCadastro: nowIso,
    DataAtualizacao: nowIso,
  },
];

const SEED_MUSICA_GENEROS: MusicaGenero[] = [
  { idMusica: 1, idGenero: 2 }, // Bohemian Rhapsody -> Rock
  { idMusica: 1, idGenero: 1 }, // Bohemian Rhapsody -> Pop
  { idMusica: 2, idGenero: 20 }, // Evidências -> Sertanejo
  { idMusica: 2, idGenero: 21 }, // Evidências -> MPB
  { idMusica: 3, idGenero: 22 }, // Garota de Ipanema -> Bossa Nova
  { idMusica: 3, idGenero: 6 },  // Garota de Ipanema -> Jazz
  { idMusica: 3, idGenero: 21 }, // Garota de Ipanema -> MPB
  { idMusica: 4, idGenero: 24 }, // Baile de Favela -> Funk
  { idMusica: 4, idGenero: 4 },  // Baile de Favela -> Eletrônica
  { idMusica: 5, idGenero: 29 }, // Asa Branca -> Baião
  { idMusica: 5, idGenero: 23 }, // Asa Branca -> Forró
  { idMusica: 6, idGenero: 27 }, // Máquina do Tempo -> Trap Nacional
  { idMusica: 6, idGenero: 3 },  // Máquina do Tempo -> Hip-Hop / Rap
  { idMusica: 7, idGenero: 21 }, // Construção -> MPB
  { idMusica: 7, idGenero: 18 }, // Construção -> Samba
  { idMusica: 8, idGenero: 13 }, // How You Like That -> K-Pop
  { idMusica: 8, idGenero: 1 },  // How You Like That -> Pop
  { idMusica: 8, idGenero: 4 },  // How You Like That -> Eletrônica
  { idMusica: 9, idGenero: 1 },  // Blinding Lights -> Pop
  { idMusica: 9, idGenero: 5 },  // Blinding Lights -> R&B / Soul
  { idMusica: 9, idGenero: 4 },  // Blinding Lights -> Eletrônica
  { idMusica: 10, idGenero: 18 }, // Aquarela do Brasil -> Samba
  { idMusica: 10, idGenero: 30 }, // Aquarela do Brasil -> Choro
  { idMusica: 11, idGenero: 19 }, // Cheia de Manias -> Pagode
  { idMusica: 11, idGenero: 18 }, // Cheia de Manias -> Samba
  { idMusica: 12, idGenero: 4 },  // One More Time -> Eletrônica
  { idMusica: 12, idGenero: 1 },  // One More Time -> Pop
  { idMusica: 13, idGenero: 32 }, // Voando Pro Pará -> Tecnobrega
  { idMusica: 13, idGenero: 23 }, // Voando Pro Pará -> Forró
  { idMusica: 14, idGenero: 25 }, // Poeira -> Axé
  { idMusica: 14, idGenero: 18 }, // Poeira -> Samba
  { idMusica: 15, idGenero: 2 },  // Smells Like Teen Spirit -> Rock
  { idMusica: 15, idGenero: 12 }, // Smells Like Teen Spirit -> Indie / Alternativo
  { idMusica: 15, idGenero: 11 }, // Smells Like Teen Spirit -> Punk
  { idMusica: 16, idGenero: 33 }, // Penetra -> Pagodão Baiano
  { idMusica: 16, idGenero: 19 }, // Penetra -> Pagode
  { idMusica: 16, idGenero: 25 }, // Penetra -> Axé
  { idMusica: 17, idGenero: 33 }, // Fraquinha -> Pagodão Baiano
  { idMusica: 17, idGenero: 19 }, // Fraquinha -> Pagode
  { idMusica: 18, idGenero: 24 }, // DANÇARINA -> Funk
  { idMusica: 18, idGenero: 1 },  // DANÇARINA -> Pop
  { idMusica: 18, idGenero: 4 },  // DANÇARINA -> Eletrônica
  { idMusica: 19, idGenero: 24 }, // GALOPA -> Funk
  { idMusica: 19, idGenero: 4 },  // GALOPA -> Eletrônica
  { idMusica: 19, idGenero: 1 },  // GALOPA -> Pop
  { idMusica: 20, idGenero: 24 }, // POCPOC -> Funk
  { idMusica: 20, idGenero: 1 },  // POCPOC -> Pop
  { idMusica: 20, idGenero: 4 },  // POCPOC -> Eletrônica
  { idMusica: 21, idGenero: 33 }, // Zona de Perigo -> Pagodão Baiano
  { idMusica: 21, idGenero: 25 }, // Zona de Perigo -> Axé
  { idMusica: 21, idGenero: 19 }, // Zona de Perigo -> Pagode
  { idMusica: 22, idGenero: 33 }, // Posturado e Calmo -> Pagodão Baiano
  { idMusica: 22, idGenero: 25 }, // Posturado e Calmo -> Axé
  { idMusica: 22, idGenero: 19 }, // Posturado e Calmo -> Pagode
  { idMusica: 23, idGenero: 33 }, // Santinha -> Pagodão Baiano
  { idMusica: 23, idGenero: 25 }, // Santinha -> Axé
  { idMusica: 24, idGenero: 33 }, // Café PQG -> Pagodão Baiano
  { idMusica: 24, idGenero: 19 }, // Café PQG -> Pagode
  { idMusica: 24, idGenero: 25 }, // Café PQG -> Axé
  { idMusica: 25, idGenero: 24 }, // BATE COXA -> Funk
  { idMusica: 25, idGenero: 1 },  // BATE COXA -> Pop
  { idMusica: 25, idGenero: 4 },  // BATE COXA -> Eletrônica
];

export function createInitialDatabase(): DatabaseSchema {
  return {
    usuarios: [
      {
        idUsuario: 1,
        Nome: 'Admin Master',
        Email: 'admin@email.com',
        Senha: '817e898e96b2f313a57cf1890179f562:20423607a16003735c59b24d91d6c8de6beb7bcd3290196dfe4e17ffd53a0bc482fbe3f7a8728b77ca1b87fd5ac93690c37aa50ee09f598d249c9628eec934c4',
        TipoUsuario: 'Admin',
        Ativo: true,
        AvatarId: 'br-anitta',
        DataCadastro: nowIso,
      },
      {
        idUsuario: 2,
        Nome: 'Lucas Vibe',
        Email: 'user@email.com',
        Senha: 'c5c2fa5046881241efd586e1a667beb9:2e629f13a2eaec0a5a643048f136de948b489fd727bdb18788dd6d629823b8e47acbea6515274de802541dc897238db201d199e814e021ba8c99e8a0bb47a042',
        TipoUsuario: 'Comum',
        Ativo: true,
        AvatarId: 'intl-weeknd',
        DataCadastro: nowIso,
      },
      {
        idUsuario: 3,
        Nome: 'Ana Silva',
        Email: 'ana@email.com',
        Senha: 'b64eedcacde4149ae0fc2eb28b3794b0:c6665c23d2743da77509f1e5be1f57d1ace82443535095b728fd7fc5a80f02f9dbfd2f3deff6775b0dad4b8c7103234746fa2d62e5626202c4e45c20ad1c0505',
        TipoUsuario: 'Admin',
        Ativo: false,
        AvatarId: 'intl-ariana',
        DataCadastro: nowIso,
      },
      {
        idUsuario: 4,
        Nome: 'Mariana Costa',
        Email: 'mariana.admin@email.com',
        Senha: 'a2ec478239eaae51018701c69cd66cc2:3ed4be69cca9cca82dc587c204ea7a98d86ffd0906bf36e4c5a975008248422cff1bc8106a692d3390aa226c5869fdc890928d81c65840002859a23264a57eb7',
        TipoUsuario: 'Admin',
        Ativo: true,
        AvatarId: 'br-iza',
        DataCadastro: nowIso,
      },
      {
        idUsuario: 5,
        Nome: 'Camila Beat',
        Email: 'camila@email.com',
        Senha: '27160c29ab218415cd4c4d7bca126362:cd6da0d730b9841dfc94e84881d9da9b1bd6e243abc2921a1c7856b2e7413929e0a06b56cdaba5e7ba384780617252cbaaff51b36e2bf6ee630c2c16b4ec6b3d',
        TipoUsuario: 'Comum',
        Ativo: true,
        AvatarId: 'intl-dualipa',
        DataCadastro: nowIso,
      },
      {
        idUsuario: 6,
        Nome: 'Rafael Som',
        Email: 'rafael@email.com',
        Senha: 'aa633b6819d37a811e53fc52e470530f:0c8db2fd4595891ef4a77b7cd25a3c42219038bd71ff98b8acfc8e875773e844183e8133eba01bff27b69433a4c1a6d0d7f2d825311a48529b45da69269e5f7f',
        TipoUsuario: 'Comum',
        Ativo: true,
        AvatarId: 'br-pabllo',
        DataCadastro: nowIso,
      },
    ],
    generos: SEED_GENEROS,
    musicas: SEED_MUSICAS,
    musicaGeneros: SEED_MUSICA_GENEROS,
    playlists: [
      {
        idPlaylist: 1,
        idUsuario: 1,
        Nome: 'Clássicos de Estádio & Rock',
        Descricao: 'Hinos atemporais para aumentar o volume no máximo.',
        musicasIds: [1, 15, 9, 12],
        DataCadastro: nowIso,
        DataAtualizacao: nowIso,
      },
      {
        idPlaylist: 2,
        idUsuario: 1,
        Nome: 'Esquenta Brasilidades',
        Descricao: 'Do samba e bossa nova até o funk e axé sem perder o ritmo.',
        musicasIds: [3, 4, 7, 10, 14],
        DataCadastro: nowIso,
        DataAtualizacao: nowIso,
      },
      {
        idPlaylist: 3,
        idUsuario: 2,
        Nome: 'Pista Neon Y2K',
        Descricao: 'Eletrônica, K-Pop e Trap nacional para ouvir no repeat.',
        musicasIds: [8, 12, 6, 9, 18, 19, 25],
        DataCadastro: nowIso,
        DataAtualizacao: nowIso,
      },
      {
        idPlaylist: 4,
        idUsuario: 1,
        Nome: 'Salvador',
        Descricao: 'Pagodão baiano, axé, trio elétrico e calor da Bahia com Léo Santana, O Kannalha, Ivete Sangalo e Pedro Sampaio.',
        musicasIds: [21, 16, 22, 17, 23, 24, 14, 18],
        DataCadastro: nowIso,
        DataAtualizacao: nowIso,
      },
      {
        idPlaylist: 5,
        idUsuario: 2,
        Nome: 'Salvador',
        Descricao: 'Pagodão baiano, axé, trio elétrico e calor da Bahia com Léo Santana, O Kannalha, Ivete Sangalo e Pedro Sampaio.',
        musicasIds: [21, 16, 22, 17, 23, 24, 14, 18],
        DataCadastro: nowIso,
        DataAtualizacao: nowIso,
      },
      {
        idPlaylist: 6,
        idUsuario: 4,
        Nome: 'Salvador',
        Descricao: 'Pagodão baiano, axé, trio elétrico e calor da Bahia com Léo Santana, O Kannalha, Ivete Sangalo e Pedro Sampaio.',
        musicasIds: [21, 16, 22, 17, 23, 24, 14, 18],
        DataCadastro: nowIso,
        DataAtualizacao: nowIso,
      },
      {
        idPlaylist: 7,
        idUsuario: 5,
        Nome: 'Salvador',
        Descricao: 'Pagodão baiano, axé, trio elétrico e calor da Bahia com Léo Santana, O Kannalha, Ivete Sangalo e Pedro Sampaio.',
        musicasIds: [21, 16, 22, 17, 23, 24, 14, 18],
        DataCadastro: nowIso,
        DataAtualizacao: nowIso,
      },
      {
        idPlaylist: 8,
        idUsuario: 6,
        Nome: 'Salvador',
        Descricao: 'Pagodão baiano, axé, trio elétrico e calor da Bahia com Léo Santana, O Kannalha, Ivete Sangalo e Pedro Sampaio.',
        musicasIds: [21, 16, 22, 17, 23, 24, 14, 18],
        DataCadastro: nowIso,
        DataAtualizacao: nowIso,
      },
    ],
    curtidas: [
      { idUsuario: 1, idMusica: 1 },
      { idUsuario: 1, idMusica: 3 },
      { idUsuario: 1, idMusica: 8 },
      { idUsuario: 2, idMusica: 1 },
      { idUsuario: 2, idMusica: 6 },
    ],
    counters: {
      usuario: 6,
      genero: SEED_GENEROS.length,
      musica: SEED_MUSICAS.length,
      playlist: 8,
    },
  };
}
