import type {
  CharacterId,
  DevilFruitId,
  FlagStyleId,
  PosterFrameId,
  SailStyleId,
  ShipAccessoryId,
  UnitDefinition,
} from '../types/game';

export interface CharacterInfo {
  id: CharacterId;
  name: string;
  title: string;
  attackName: string;
  effectType: 'normal' | 'gear2' | 'gear4' | 'gear5' | 'slash' | 'lightning' | 'heavy' | 'fire' | 'snipe' | 'petals' | 'laser';
  price: number; // 0 if unlocked via story/gears
  gearRequirement?: number; // islands defeated needed
  description: string;
  accentColor: string;
}

export const CHARACTERS: Record<CharacterId, CharacterInfo> = {
  luffy: {
    id: 'luffy',
    name: 'Luffy Clásico',
    title: 'Capitán Sombrero de Paja',
    attackName: '¡Gomu Gomu no Pistol!',
    effectType: 'normal',
    price: 0,
    description: 'Capitán entusiasta y elástico listo para conquistar el Grand Line.',
    accentColor: '#ef4444',
  },
  'luffy-gear2': {
    id: 'luffy-gear2',
    name: 'Luffy Gear 2',
    title: 'Velocidad de Vapor',
    attackName: '¡Gomu Gomu no Jet Pistol!',
    effectType: 'gear2',
    price: 0,
    gearRequirement: 3,
    description: 'Se desbloquea al derrotar 3 islas (1er Trimestre). Aura roja y vapor supersónico.',
    accentColor: '#f43f5e',
  },
  'luffy-gear4': {
    id: 'luffy-gear4',
    name: 'Luffy Gear 4',
    title: 'Bounce-Man con Haki',
    attackName: '¡Gomu Gomu no Kong Gun!',
    effectType: 'gear4',
    price: 0,
    gearRequirement: 7,
    description: 'Se desbloquea al derrotar 7 islas (2º Trimestre). Impacto imparable con Haki.',
    accentColor: '#991b1b',
  },
  'luffy-gear5': {
    id: 'luffy-gear5',
    name: 'Luffy Gear 5 (Nika)',
    title: 'Dios del Sol Nika',
    attackName: '¡Gomu Gomu no Bajrang Gun!',
    effectType: 'gear5',
    price: 0,
    gearRequirement: 11,
    description: 'Se desbloquea al derrotar las 11 islas (Fin de curso). Aura blanca y rayos dorados.',
    accentColor: '#f8fafc',
  },
  usopp: {
    id: 'usopp',
    name: 'Usopp',
    title: 'Francotirador Valiente',
    attackName: '¡Hissatsu Kaen Boshi!',
    effectType: 'snipe',
    price: 250,
    description: 'Nunca falla un disparo con su tirachinas gigante Kabuto.',
    accentColor: '#eab308',
  },
  chopper: {
    id: 'chopper',
    name: 'Tony Tony Chopper',
    title: 'Médico de a Bordo',
    attackName: '¡Heavy Point: Kokutei Roseo!',
    effectType: 'heavy',
    price: 300,
    description: 'El médico más adorable y valiente de los siete mares.',
    accentColor: '#ec4899',
  },
  nami: {
    id: 'nami',
    name: 'Nami',
    title: 'Navegante Experta',
    attackName: '¡Clima-Tact: Thunderbolt Tempo!',
    effectType: 'lightning',
    price: 400,
    description: 'Domina los vientos, mapas y tormentas eléctricas del océano.',
    accentColor: '#f97316',
  },
  sanji: {
    id: 'sanji',
    name: 'Sanji',
    title: 'Cocinero Pierna Negra',
    attackName: '¡Diable Jambe: Concassé!',
    effectType: 'fire',
    price: 500,
    description: 'Patadas ardientes y platos nutritivos para toda la tripulación.',
    accentColor: '#f59e0b',
  },
  zoro: {
    id: 'zoro',
    name: 'Roronoa Zoro',
    title: 'Espadachín de Tres Katanas',
    attackName: '¡Santoryu: Oni Giri!',
    effectType: 'slash',
    price: 600,
    description: 'Maestro de las tres espadas que busca ser el mejor espadachín del mundo.',
    accentColor: '#16a34a',
  },
  robin: {
    id: 'robin',
    name: 'Nico Robin',
    title: 'Arqueóloga Historiadora',
    attackName: '¡Cien Fleurs: Clutch!',
    effectType: 'petals',
    price: 750,
    description: 'Descifra los Poneglyphs y conoce la historia del mundo antiguo.',
    accentColor: '#9333ea',
  },
  franky: {
    id: 'franky',
    name: 'Franky',
    title: 'Carpintero Ciborg SUPER',
    attackName: '¡Franky Radical Beam!',
    effectType: 'laser',
    price: 900,
    description: 'Constructor del Thousand Sunny. ¡Un auténtico espectáculo de energía!',
    accentColor: '#0284c7',
  },
};

export const CREW_SHOP_ORDER: CharacterId[] = [
  'usopp',
  'chopper',
  'nami',
  'sanji',
  'zoro',
  'robin',
  'franky',
];

export const LUFFY_GEARS_ORDER: CharacterId[] = [
  'luffy',
  'luffy-gear2',
  'luffy-gear4',
  'luffy-gear5',
];

export interface ShopCosmetic<T extends string> {
  id: T;
  name: string;
  price: number;
  description: string;
  previewColor: string;
}

export const SAIL_STYLES: ShopCosmetic<SailStyleId>[] = [
  { id: 'classic', name: 'Velas Blancas Clásicas', price: 0, description: 'Las velas originales del Thousand Sunny.', previewColor: '#fefce8' },
  { id: 'ocean', name: 'Velas Azul Grand Line', price: 180, description: 'Teñidas con el azul profundo del Nuevo Mundo.', previewColor: '#0284c7' },
  { id: 'strawhat', name: 'Velas Rojo Sombrero', price: 240, description: 'Energía roja pirata con franja dorada.', previewColor: '#dc2626' },
  { id: 'tangerine', name: 'Velas Mandarina de Nami', price: 280, description: 'Rayas naranjas y blancas llenas de brisa.', previewColor: '#f97316' },
  { id: 'gold', name: 'Velas Doradas Rey Pirata', price: 450, description: 'Brillo dorado legendario para navegar con estilo.', previewColor: '#eab308' },
];

export const FLAG_STYLES: ShopCosmetic<FlagStyleId>[] = [
  { id: 'strawhat', name: 'Bandera Sombrero de Paja', price: 0, description: 'La mítica bandera pirata de Luffy.', previewColor: '#1e293b' },
  { id: 'andalucia', name: 'Bandera Pirata Andaluza', price: 200, description: 'Verde y blanca con emblema del sol pirata.', previewColor: '#16a34a' },
  { id: 'santoryu', name: 'Bandera Tres Katanas', price: 260, description: 'Bandera verde esmeralda del espadachín Zoro.', previewColor: '#15803d' },
  { id: 'nika', name: 'Bandera Sol Nika', price: 380, description: 'Emblema blanco radiante del despertar Nika.', previewColor: '#f8fafc' },
];

export const SHIP_ACCESSORIES: ShopCosmetic<ShipAccessoryId>[] = [
  { id: 'none', name: 'Cubierta Estándar', price: 0, description: 'Cubierta limpia lista para zarpar.', previewColor: '#d97706' },
  { id: 'tangerines', name: 'Naranjos de Nami', price: 220, description: 'Árboles de mandarinas frescas en cubierta.', previewColor: '#fb923c' },
  { id: 'aquarium', name: 'Acuario Gigante', price: 320, description: 'Pecera panorámica con peces del Grand Line.', previewColor: '#38bdf8' },
  { id: 'gaon', name: 'Cañón Gaon Dorado', price: 420, description: 'Súper cañón dorado en la proa del Sunny.', previewColor: '#f59e0b' },
  { id: 'lion_glow', name: 'Mascarón León Estelar', price: 550, description: 'Aura dorada brillante en el mascarón del león.', previewColor: '#facc15' },
];

export const POSTER_FRAMES: ShopCosmetic<PosterFrameId>[] = [
  { id: 'classic', name: 'Pergamino Clásico', price: 0, description: 'El cartel oficial de SE BUSCA de toda la vida.', previewColor: '#f5e6c8' },
  { id: 'marine_blue', name: 'Marco Grand Line', price: 200, description: 'Borde azul marino con brújula de navegación.', previewColor: '#0ea5e9' },
  { id: 'magma', name: 'Marco Llamas Pirata', price: 300, description: 'Destellos ardientes alrededor de tu recompensa.', previewColor: '#ef4444' },
  { id: 'gold_king', name: 'Marco Oro Rey Pirata', price: 450, description: 'Acabado dorado de leyenda para grandes capitanes.', previewColor: '#eab308' },
  { id: 'nika_rays', name: 'Marco Nika Celestial', price: 600, description: 'Fondo cósmico blanco y rayos dorados de Nika.', previewColor: '#e2e8f0' },
];

export interface DevilFruitInfo {
  id: DevilFruitId;
  name: string;
  subtitle: string;
  price: number;
  description: string;
  color: string;
  badgeText: string;
}

export const DEVIL_FRUITS: DevilFruitInfo[] = [
  {
    id: 'fruta_5050',
    name: 'Fruta 50/50',
    subtitle: 'Fruta Descarte-Descarte',
    price: 80,
    description: 'Elimina 2 opciones incorrectas en preguntas de 4 tarjetas (o une 1 pareja automática).',
    color: '#a855f7',
    badgeText: '50/50',
  },
  {
    id: 'escudo_haki',
    name: 'Escudo de Haki',
    subtitle: 'Haki de Armadura',
    price: 100,
    description: 'Protege tu barra de vida si fallas una pregunta en el combate actual.',
    color: '#1e293b',
    badgeText: 'HAKI',
  },
  {
    id: 'pista_robin',
    name: 'Pista de Nico Robin',
    subtitle: 'Fruta Hana-Hana del Saber',
    price: 70,
    description: 'Nico Robin te susurra una pista muy útil antes de responder.',
    color: '#6366f1',
    badgeText: 'PISTA',
  },
];

export const UNITS: UnitDefinition[] = [
  {
    id: 1,
    trimester: 1,
    title: 'Tu mundo interior',
    islandName: 'Isla Drum',
    villainId: 'wapol',
    villainName: 'Wapol',
    villainTitle: 'Rey Glotón de Drum',
    saberes: [
      'Función de nutrición',
      'Función de relación',
      'Hábitos saludables',
      'Emociones y sentidos',
    ],
    themeColor: '#0284c7',
    description: 'Descubre cómo funciona nuestro cuerpo por dentro: nutrición, sentidos, emociones y salud.',
  },
  {
    id: 2,
    trimester: 1,
    title: 'De azul y verde',
    islandName: 'Arlong Park',
    villainId: 'arlong',
    villainName: 'Arlong',
    villainTitle: 'Pirata del Sol Naciente',
    saberes: [
      'El planeta Tierra',
      'La atmósfera',
      'La hidrosfera',
      'La geosfera y ecosistemas',
    ],
    themeColor: '#0d9488',
    description: 'Explora los movimientos de la Tierra, sus capas, el ciclo del agua y maravillas como Doñana.',
  },
  {
    id: 3,
    trimester: 1,
    title: 'Un punto de apoyo',
    islandName: 'Punk Hazard',
    villainId: 'caesar',
    villainName: 'Caesar Clown',
    villainTitle: 'Científico del Gas',
    saberes: [
      'Materia y propiedades',
      'Estados y cambios',
      'Sustancias y mezclas',
      'Fuerzas y máquinas simples',
    ],
    themeColor: '#7c3aed',
    description: 'Experimenta con masa, volumen, mezclas, cambios de estado, fuerzas e imanes.',
  },
  {
    id: 4,
    trimester: 1,
    title: 'La Tierra es noticia',
    islandName: 'Skypiea',
    villainId: 'enel',
    villainName: 'Enel',
    villainTitle: 'Señor del Rayo',
    saberes: [
      'Predecir el tiempo',
      'Catástrofes naturales',
      'Cambio climático',
    ],
    themeColor: '#eab308',
    description: 'Aprende a usar instrumentos meteorológicos y a cuidar nuestro planeta frente al cambio climático.',
  },
  {
    id: 5,
    trimester: 2,
    title: 'Climas y personas y viceversa',
    islandName: 'Arabasta',
    villainId: 'crocodile',
    villainName: 'Sir Crocodile',
    villainTitle: 'Señor de la Arena',
    saberes: [
      'Climas de España y Andalucía',
      'Paisajes y clima',
      'Población y transformación del paisaje',
    ],
    themeColor: '#d97706',
    description: 'Recorre los climas de Andalucía y España, sus paisajes y cómo vivimos en ellos.',
  },
  {
    id: 6,
    trimester: 2,
    title: 'Nadie quedará atrás',
    islandName: 'Dressrosa',
    villainId: 'doflamingo',
    villainName: 'Doflamingo',
    villainTitle: 'Titiritero de Dressrosa',
    saberes: [
      'Estudiar la población',
      'Crecimiento demográfico',
      'Desigualdades y retos actuales',
    ],
    themeColor: '#db2777',
    description: 'Comprende la natalidad, el padrón, las migraciones y cómo construir una sociedad justa.',
  },
  {
    id: 7,
    trimester: 2,
    title: '¡Que no quiero bolsa!',
    islandName: 'Archipiélago Sabaody',
    villainId: 'buggy',
    villainName: 'Buggy el Payaso',
    villainTitle: 'Capitán de Tesoros',
    saberes: [
      'Materiales y reciclaje',
      'El dinero y el ahorro',
      'Sectores económicos',
      'El euro y la Unión Europea',
    ],
    themeColor: '#e11d48',
    description: 'Consumo responsable, ahorro, sectores de trabajo y monedas de la Unión Europea.',
  },
  {
    id: 8,
    trimester: 3,
    title: 'Calor humano',
    islandName: 'Marineford',
    villainId: 'akainu',
    villainName: 'Almirante Akainu',
    villainTitle: 'Poder del Magma',
    saberes: [
      'El calor y la energía',
      'El tiempo histórico',
      'La Prehistoria y el fuego',
      'Energía y transformación',
    ],
    themeColor: '#ea580c',
    description: 'Fuentes de energía renovables, conductores del calor, siglos y edades desde la Prehistoria.',
  },
  {
    id: 9,
    trimester: 3,
    title: 'Tu opinión también cuenta',
    islandName: 'Enies Lobby',
    villainId: 'lucci',
    villainName: 'Rob Lucci',
    villainTitle: 'Agente del Gobierno',
    saberes: [
      'Normas, derechos y deberes',
      'Organización de España y Andalucía',
      'Origen de la democracia',
    ],
    themeColor: '#2563eb',
    description: 'Convivencia, municipios, provincias, Junta de Andalucía, Constitución y democracia griega.',
  },
  {
    id: 10,
    trimester: 3,
    title: '¿Quién inventó las calles?',
    islandName: 'Hachinosu',
    villainId: 'barbanegra',
    villainName: 'Barbanegra',
    villainTitle: 'Emperador de la Oscuridad',
    saberes: [
      'La Hispania romana',
      'La vida en Roma',
      'El legado romano',
      'Las ciudades hoy',
    ],
    themeColor: '#4338ca',
    description: 'Viaja a la Hispania romana, Itálica, calzadas, acueductos y cómo nacieron nuestras ciudades.',
  },
  {
    id: 11,
    trimester: 3,
    title: 'Turistas en mi país',
    islandName: 'País de Wano',
    villainId: 'kaido',
    villainName: 'Kaido',
    villainTitle: 'Rey de las Bestias',
    saberes: [
      'Relieve de España y Andalucía',
      'Costas y archipiélagos',
      'Patrimonio cultural y natural',
    ],
    themeColor: '#059669',
    description: 'Sierra Nevada, Guadalquivir, Pirineos, la Alhambra y los tesoros naturales y culturales.',
  },
];

export const UNIT_MAP: Record<number, UnitDefinition> = Object.fromEntries(
  UNITS.map((u) => [u.id, u])
);
