export type BlockStatus = 'locado' | 'disponivel' | 'expansao' | 'mamprin';

export const BLUEPRINT_WIDTH_PX = 5120;
export const BLUEPRINT_HEIGHT_PX = 1980;

// Escala do mundo 3D mantendo a proporção exata da prancha A1 (5120 / 20 = 256, 1980 / 20 = 99)
export const WORLD_WIDTH = 256;
export const WORLD_DEPTH = 99;

export function pxToWorld(px: number, py: number): [number, number] {
  const x = (px / BLUEPRINT_WIDTH_PX - 0.5) * WORLD_WIDTH;
  const z = (py / BLUEPRINT_HEIGHT_PX - 0.5) * WORLD_DEPTH;
  return [x, z];
}

export interface SubModuleCota {
  label: string;
  positionPx: [number, number]; // Posição [px, py] relativa ao módulo na planta
  direction?: 'horizontal' | 'vertical' | 'angled';
}

export interface RawSubModuleConfig {
  id: string;
  code: string;
  name: string;
  status: BlockStatus;
  areaM2: number;
  mezzanineAreaM2?: number;
  dimensionsLabel: string;
  docksCount: number;
  hasRamp: boolean;
  hasMarquise: boolean;
  marquiseWidthM?: number;
  fireProtection: string;
  height3D: number;
  accentColor: string;
  pixelPolygon: [number, number][];
  marquisePolygon?: [number, number][];
  mezzaninePolygon?: [number, number][];
  fragmentOffset: [number, number, number]; // Vetor 3D [dx, dy, dz] do efeito de fragmentação suave
  cotas: SubModuleCota[];
  features: string[];
  description: string;
}

export interface BlockSubModule extends RawSubModuleConfig {
  position: [number, number, number]; // Centro original [X, Y, Z] no mundo 3D
  size: [number, number, number]; // Bounding box [W, H, D] no mundo 3D
}

export interface ComplexBlock {
  id: string;
  name: string;
  code: string;
  status: BlockStatus;
  statusLabel: string;
  fillColor: string;
  borderColor: string;
  wallColor: string;
  textColor: string;
  modules: string[];
  totalAreaM2: number;
  mezzanineTotalM2?: number;
  docksCount: number;
  clearHeightM: number;
  height3D: number;
  pixelPolygon: [number, number][]; // Coordenadas exatas [px, py] na planta 5120x1980
  position: [number, number, number]; // Centro calculado no mundo 3D [X, Y, Z]
  size: [number, number, number]; // Bounding box no mundo 3D [width, height, depth]
  rotationY?: number;
  description: string;
  subModules?: BlockSubModule[];
  details: {
    inquilino?: string;
    pisoCapacidade: string;
    rampaAcesso: boolean;
    marquise: boolean;
  };
}

export const STATUS_COLORS: Record<
  BlockStatus,
  { fill: string; border: string; wall: string; text: string; hex: string; bg: string }
> = {
  locado: {
    fill: '#fca5a5',
    border: '#f43f5e',
    wall: '#881337',
    text: '#fda4af',
    hex: '#f43f5e',
    bg: 'rgba(244, 63, 94, 0.2)',
  },
  disponivel: {
    fill: '#86efac',
    border: '#22c55e',
    wall: '#14532d',
    text: '#4ade80',
    hex: '#22c55e',
    bg: 'rgba(34, 197, 94, 0.2)',
  },
  expansao: {
    fill: '#bae6fd',
    border: '#38bdf8',
    wall: '#0c4a6e',
    text: '#38bdf8',
    hex: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.2)',
  },
  mamprin: {
    fill: '#e9d5ff',
    border: '#a855f7',
    wall: '#4c1d95',
    text: '#c084fc',
    hex: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.2)',
  },
};

interface RawBlockConfig {
  id: string;
  name: string;
  code: string;
  status: BlockStatus;
  statusLabel: string;
  modules: string[];
  totalAreaM2: number;
  mezzanineTotalM2?: number;
  docksCount: number;
  clearHeightM: number;
  height3D: number;
  pixelPolygon: [number, number][];
  rotationY?: number;
  description: string;
  subModules?: RawSubModuleConfig[];
  details: {
    inquilino?: string;
    pisoCapacidade: string;
    rampaAcesso: boolean;
    marquise: boolean;
  };
}

const RAW_BLOCKS: RawBlockConfig[] = [
  // 1. BLOCO D (Ala Oeste Central - Trapezoidal acompanhando a Mata Nativa)
  {
    id: 'bloco-d',
    name: 'BLOCO D',
    code: 'D',
    status: 'locado',
    statusLabel: 'LOCADO',
    modules: ['D5', 'D4', 'D3', 'D2', 'D1'],
    totalAreaM2: 6800,
    docksCount: 10,
    clearHeightM: 12,
    height3D: 2.8,
    pixelPolygon: [
      [1495, 965],
      [1832, 945],
      [1835, 1135],
      [1365, 1150],
    ],
    description: 'Módulos D1 a D5 com docas voltadas ao pátio central e divisa oeste com a Mata Nativa.',
    details: {
      inquilino: 'Operação Logística Dedicada',
      pisoCapacidade: '6 ton/m²',
      rampaAcesso: true,
      marquise: true,
    },
  },

  // 2. BLOCO E (Espinha Dorsal Central - Módulos E1 a E11 com Engenharia Reversa fiel à Planta BLOCO E.pdf Rev 04)
  {
    id: 'bloco-e',
    name: 'BLOCO E',
    code: 'E',
    status: 'locado',
    statusLabel: 'LOCADO (WMS ATIVO)',
    modules: ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'E11'],
    totalAreaM2: 16220, // Soma oficial dos 11 módulos: 1745 + 1570 + 1447 + 1458 + 1442 + 1447 + 1460 + 1434 + 1570 + 1189 + 1458
    docksCount: 22,
    clearHeightM: 12,
    height3D: 3.0,
    pixelPolygon: [
      [1854, 905],
      [1923, 902],
      [1924, 940],
      [2065, 935],
      [2065, 926],
      [2574, 907],
      [2571, 851],
      [2654, 848],
      [2665, 1093],
      [2072, 1116],
      [2073, 1124],
      [1864, 1133],
    ],
    description:
      'Pavilhão logístico central composto por 11 módulos interligados (E1 a E11 • 16.220 m²), compartimentados por paredes e portas corta-fogo, com marquise contínua de 5,0m e 22 docas.',
    details: {
      inquilino: 'Grupo MNGT Logística',
      pisoCapacidade: '6 ton/m²',
      rampaAcesso: true,
      marquise: true,
    },
    subModules: [
      {
        id: 'bloco-e-e1',
        code: 'E1',
        name: 'MÓDULO E1',
        status: 'locado',
        areaM2: 1745,
        dimensionsLabel: '23,83m × 73,24m (+ Projeção Norte 10,68m | Marquise 5,0m)',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Divisa Modular Oeste p/ E2 + Hidrante Leste',
        height3D: 3.05,
        accentColor: '#f43f5e',
        pixelPolygon: [
          [2571, 851],
          [2654, 848],
          [2665, 1093],
          [2581, 1096],
          [2574, 907],
        ],
        fragmentOffset: [6.95, 0.34, -0.65],
        cotas: [
          { label: '23,83 m', positionPx: [2623, 1110], direction: 'horizontal' },
          { label: '73,24 m', positionPx: [2680, 970], direction: 'vertical' },
          { label: 'Avanço 10,68 m | Docas + Rampa', positionPx: [2612, 836], direction: 'horizontal' },
        ],
        features: [
          'Maior módulo individual do Bloco E com 1.745 m² (23,83m × 73,24m)',
          'Projeção frontal norte de 10,68m com Docas e Rampa de Acesso ao Galpão',
          'Marquise superior de 5,0m com escada de acesso ("SOBE")',
          'Rede de Hidrantes na fachada leste e saída de emergência sul',
        ],
        description:
          'Módulo extremo leste do Bloco E (1.745 m²), com profundidade estendida de 73,24m, rampa de acesso dedicada e docas avançadas em projeção de 10,68m.',
      },
      {
        id: 'bloco-e-e2',
        code: 'E2',
        name: 'MÓDULO E2',
        status: 'locado',
        areaM2: 1570,
        dimensionsLabel: '25,90m × 66,40m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Oeste p/ E3',
        height3D: 3.0,
        accentColor: '#fb7185',
        pixelPolygon: [
          [2491, 910],
          [2574, 907],
          [2581, 1096],
          [2498, 1099],
        ],
        marquisePolygon: [
          [2490, 892],
          [2573, 889],
          [2574, 907],
          [2491, 910],
        ],
        fragmentOffset: [5.45, 0.30, -0.35],
        cotas: [
          { label: '25,90 m', positionPx: [2540, 1112], direction: 'horizontal' },
          { label: '66,40 m', positionPx: [2592, 1002], direction: 'vertical' },
          { label: 'Marquise 5,0 m + Área Admin.', positionPx: [2532, 878], direction: 'horizontal' },
        ],
        features: [
          'Nave de 1.570 m² com 25,90m de largura × 66,40m de comprimento',
          'Núcleo Administrativo Nordestino (3 Escritórios, Copa, W.C. Masc. e W.C. Fem.)',
          'Baia de Docas Noroeste sob Marquise de 5,0m',
          'Parede e Porta Corta-Fogo (PCF) na divisa oeste com E3 + Hidrantes',
        ],
        description:
          'Módulo leste (1.570 m²) dotado de conjunto administrativo interno (3 escritórios, copa e sanitários), docas cobertas e barreira corta-fogo com E3.',
      },
      {
        id: 'bloco-e-e3',
        code: 'E3',
        name: 'MÓDULO E3',
        status: 'locado',
        areaM2: 1447,
        dimensionsLabel: '21,80m × 66,40m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Leste p/ E2',
        height3D: 3.0,
        accentColor: '#f59e0b',
        pixelPolygon: [
          [2420, 913],
          [2491, 910],
          [2498, 1099],
          [2427, 1102],
        ],
        marquisePolygon: [
          [2419, 895],
          [2490, 892],
          [2491, 910],
          [2420, 913],
        ],
        fragmentOffset: [4.05, 0.30, 0.35],
        cotas: [
          { label: '21,80 m', positionPx: [2462, 1115], direction: 'horizontal' },
          { label: '66,40 m', positionPx: [2508, 1005], direction: 'vertical' },
          { label: 'Marquise 5,0 m', positionPx: [2455, 882], direction: 'horizontal' },
        ],
        features: [
          'Módulo logístico de 1.447 m² (21,80m × 66,40m)',
          'Bateria de Docas Norte com Marquise de 5,0m e escada de acesso',
          'Parede e Porta Corta-Fogo (PCF) na divisa leste com o Módulo E2',
          'Integração contínua com o Módulo E4 a oeste',
        ],
        description:
          'Módulo do setor centro-leste (1.447 m²) com 21,80m × 66,40m, docas internas recuadas, marquise de 5,0m e compartimentação corta-fogo com E2.',
      },
      {
        id: 'bloco-e-e4',
        code: 'E4',
        name: 'MÓDULO E4',
        status: 'locado',
        areaM2: 1458,
        dimensionsLabel: '21,96m × 66,40m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Integração Modular Aberta c/ E5 (Oeste) e E3 (Leste)',
        height3D: 3.0,
        accentColor: '#10b981',
        pixelPolygon: [
          [2349, 916],
          [2420, 913],
          [2427, 1102],
          [2356, 1105],
        ],
        marquisePolygon: [
          [2348, 898],
          [2419, 895],
          [2420, 913],
          [2349, 916],
        ],
        fragmentOffset: [2.70, 0.33, 0.55],
        cotas: [
          { label: '21,96 m', positionPx: [2391, 1118], direction: 'horizontal' },
          { label: '66,40 m', positionPx: [2436, 1008], direction: 'vertical' },
          { label: 'Docas Duplas + Marquise 5,0 m', positionPx: [2384, 885], direction: 'horizontal' },
        ],
        features: [
          'Módulo central de 1.458 m² (21,96m × 66,40m)',
          'Baia dupla de Docas paralelas no quadrante nordeste',
          'Marquise externa de 5,0m de profundidade com escada lateral',
          'Eixo central do compartimento E5–E4–E3',
        ],
        description:
          'Módulo central (1.458 m²) de 21,96m × 66,40m configurado com plataforma dupla de docas no topo norte e marquise de 5,0m.',
      },
      {
        id: 'bloco-e-e5',
        code: 'E5',
        name: 'MÓDULO E5',
        status: 'locado',
        areaM2: 1442,
        dimensionsLabel: '21,73m × 66,40m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Oeste p/ E6',
        height3D: 3.0,
        accentColor: '#38bdf8',
        pixelPolygon: [
          [2278, 918],
          [2349, 916],
          [2356, 1105],
          [2285, 1108],
        ],
        marquisePolygon: [
          [2277, 900],
          [2348, 898],
          [2349, 916],
          [2278, 918],
        ],
        fragmentOffset: [1.35, 0.35, 0.35],
        cotas: [
          { label: '21,73 m', positionPx: [2320, 1120], direction: 'horizontal' },
          { label: '66,40 m', positionPx: [2365, 1010], direction: 'vertical' },
          { label: 'Marquise 5,0 m + Hidrante', positionPx: [2313, 888], direction: 'horizontal' },
        ],
        features: [
          'Módulo de 1.442 m² (21,73m × 66,40m)',
          'Parede e Porta Corta-Fogo (PCF) na divisa oeste com o Módulo E6',
          'Bateria de Docas Norte com Hidrante e Marquise de 5,0m',
          'Saída de emergência sul voltada ao corredor perimetral',
        ],
        description:
          'Módulo central (1.442 m²) de 21,73m × 66,40m, delimitado a oeste por parede e porta corta-fogo (PCF) junto ao Módulo E6.',
      },
      {
        id: 'bloco-e-e6',
        code: 'E6',
        name: 'MÓDULO E6',
        status: 'locado',
        areaM2: 1447,
        dimensionsLabel: '21,77m × 66,40m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Leste p/ E5',
        height3D: 3.0,
        accentColor: '#a855f7',
        pixelPolygon: [
          [2207, 921],
          [2278, 918],
          [2285, 1108],
          [2214, 1110],
        ],
        marquisePolygon: [
          [2206, 903],
          [2277, 900],
          [2278, 918],
          [2207, 921],
        ],
        fragmentOffset: [0.0, 0.36, -0.35],
        cotas: [
          { label: '21,77 m', positionPx: [2249, 1122], direction: 'horizontal' },
          { label: '66,40 m', positionPx: [2294, 1013], direction: 'vertical' },
          { label: 'Marquise 5,0 m', positionPx: [2242, 890], direction: 'horizontal' },
        ],
        features: [
          'Eixo central exato do Bloco E com 1.447 m² (21,77m × 66,40m)',
          'Parede e Porta Corta-Fogo (PCF) na divisa leste com o Módulo E5',
          'Plataforma de Docas Norte sob Marquise de 5,0m',
          'Integração direta com o Módulo E7 a oeste',
        ],
        description:
          'Módulo no coração geométrico do Bloco E (1.447 m² • 21,77m × 66,40m), com barreira corta-fogo leste e docas voltadas ao pátio central.',
      },
      {
        id: 'bloco-e-e7',
        code: 'E7',
        name: 'MÓDULO E7',
        status: 'locado',
        areaM2: 1460,
        dimensionsLabel: '22,00m × 66,40m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Integração Modular Aberta c/ E8 (Oeste) e E6 (Leste)',
        height3D: 3.0,
        accentColor: '#6366f1',
        pixelPolygon: [
          [2136, 924],
          [2207, 921],
          [2214, 1110],
          [2143, 1113],
        ],
        marquisePolygon: [
          [2135, 906],
          [2206, 903],
          [2207, 921],
          [2136, 924],
        ],
        fragmentOffset: [-1.35, 0.34, -0.55],
        cotas: [
          { label: '22,00 m', positionPx: [2178, 1125], direction: 'horizontal' },
          { label: '66,40 m', positionPx: [2223, 1016], direction: 'vertical' },
          { label: 'Marquise 5,0 m', positionPx: [2171, 893], direction: 'horizontal' },
        ],
        features: [
          'Módulo de 1.460 m² com 22,00m de largura × 66,40m de comprimento',
          'Bateria de Docas Norte com Marquise de 5,0m e escada lateral',
          'Centro do compartimento operacional E8–E7–E6',
          'Piso industrial de alta resistência (6 ton/m²)',
        ],
        description:
          'Módulo centro-oeste (1.460 m²) com 22,00m × 66,40m, docas niveladoras sob marquise de 5,0m e comunicação direta com E8 e E6.',
      },
      {
        id: 'bloco-e-e8',
        code: 'E8',
        name: 'MÓDULO E8',
        status: 'locado',
        areaM2: 1434,
        dimensionsLabel: '21,68m × 66,40m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Oeste p/ E9',
        height3D: 3.0,
        accentColor: '#ec4899',
        pixelPolygon: [
          [2065, 926],
          [2136, 924],
          [2143, 1113],
          [2072, 1116],
        ],
        marquisePolygon: [
          [2064, 908],
          [2135, 906],
          [2136, 924],
          [2065, 926],
        ],
        fragmentOffset: [-2.70, 0.32, -0.35],
        cotas: [
          { label: '21,68 m', positionPx: [2107, 1128], direction: 'horizontal' },
          { label: '66,40 m', positionPx: [2152, 1019], direction: 'vertical' },
          { label: 'Marquise 5,0 m', positionPx: [2100, 896], direction: 'horizontal' },
        ],
        features: [
          'Módulo de 1.434 m² (21,68m × 66,40m)',
          'Degrau arquitetônico de transição com Parede e Porta Corta-Fogo (PCF) p/ E9',
          'Docas internas no quadrante nordeste com Marquise de 5,0m',
          'Escada de acesso operacional no alinhamento norte',
        ],
        description:
          'Módulo de transição centro-oeste (1.434 m² • 21,68m × 66,40m), separado da ala E9–E11 por parede e porta corta-fogo (PCF).',
      },
      {
        id: 'bloco-e-e9',
        code: 'E9',
        name: 'MÓDULO E9',
        status: 'locado',
        areaM2: 1570,
        dimensionsLabel: '26,00m × 66,44m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Leste p/ E8',
        height3D: 2.95,
        accentColor: '#14b8a6',
        pixelPolygon: [
          [1994, 938],
          [2065, 935],
          [2073, 1124],
          [2001, 1127],
        ],
        marquisePolygon: [
          [1993, 920],
          [2064, 917],
          [2065, 935],
          [1994, 938],
        ],
        fragmentOffset: [-4.05, 0.28, 0.75],
        cotas: [
          { label: '26,00 m', positionPx: [2037, 1138], direction: 'horizontal' },
          { label: '66,44 m', positionPx: [2082, 1030], direction: 'vertical' },
          { label: 'Marquise 5,0 m', positionPx: [2029, 908], direction: 'horizontal' },
        ],
        features: [
          'Amplo módulo de 1.570 m² com 26,00m de largura × 66,44m de profundidade',
          'Parede e Porta Corta-Fogo (PCF) na divisa leste com o Módulo E8',
          'Bateria de Docas Norte com Marquise de 5,0m',
          'Integração direta com os módulos E10 e E11 na ala oeste',
        ],
        description:
          'Módulo de 1.570 m² (26,00m × 66,44m) que inicia o compartimento oeste (E9–E10–E11), protegido por parede corta-fogo na divisa com E8.',
      },
      {
        id: 'bloco-e-e10',
        code: 'E10',
        name: 'MÓDULO E10',
        status: 'locado',
        areaM2: 1189,
        dimensionsLabel: '17,90m × 66,44m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Integração Modular Aberta c/ E11 (Oeste) e E9 (Leste)',
        height3D: 2.95,
        accentColor: '#22c55e',
        pixelPolygon: [
          [1924, 940],
          [1994, 938],
          [2001, 1127],
          [1931, 1130],
        ],
        marquisePolygon: [
          [1923, 922],
          [1993, 920],
          [1994, 938],
          [1924, 940],
        ],
        fragmentOffset: [-5.40, 0.26, 0.55],
        cotas: [
          { label: '17,90 m', positionPx: [1966, 1142], direction: 'horizontal' },
          { label: '66,44 m', positionPx: [2010, 1033], direction: 'vertical' },
          { label: 'Marquise 5,0 m', positionPx: [1958, 910], direction: 'horizontal' },
        ],
        features: [
          'Módulo intermediário da ala oeste com 1.189 m² (17,90m × 66,44m)',
          'Baia de Docas Norte recuada sob Marquise de 5,0m',
          'Interligação livre com E11 e E9 para operação unificada',
          'Saída de emergência sul para o corredor técnico',
        ],
        description:
          'Módulo compacto da ala oeste (1.189 m² • 17,90m × 66,44m) com plataforma de docas norte, marquise de 5,0m e conexão direta com E11 e E9.',
      },
      {
        id: 'bloco-e-e11',
        code: 'E11',
        name: 'MÓDULO E11',
        status: 'locado',
        areaM2: 1458,
        dimensionsLabel: '21,95m × 66,44m (+ Doca Avançada & Portão | Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede Perimetral Oeste junto à Ala de Refeitório/WCs/Admin.',
        height3D: 2.95,
        accentColor: '#0ea5e9',
        pixelPolygon: [
          [1854, 905],
          [1923, 902],
          [1924, 940],
          [1931, 1130],
          [1864, 1133],
        ],
        fragmentOffset: [-6.75, 0.24, 0.75],
        cotas: [
          { label: '21,95 m', positionPx: [1897, 1145], direction: 'horizontal' },
          { label: '66,44 m', positionPx: [1838, 1020], direction: 'vertical' },
          { label: 'Doca + Portão (Marquise 5,0m)', positionPx: [1888, 890], direction: 'horizontal' },
        ],
        features: [
          'Módulo extremo oeste do Bloco E com 1.458 m² (21,95m × 66,44m)',
          'Projeção norte com Doca lateral dedicada, Portão e Marquise de 5,0m',
          'Adjacente à ala de apoio oeste (Refeitório, W.C. Masc./Fem. e Administração)',
          'Integração direta com o Módulo E10 e pátio de transição para o Bloco D',
        ],
        description:
          'Módulo extremo oeste do Bloco E (1.458 m² • 21,95m × 66,44m), equipado com corpo avançado de doca/portão ao norte e contíguo ao refeitório e administração.',
      },
    ],
  },

  // 3. BLOCO F (Norte Frontal - Módulos F1 a F8 com Engenharia Reversa fiel à Planta BLOCO F.pdf Rev 04)
  {
    id: 'bloco-f',
    name: 'BLOCO F',
    code: 'F',
    status: 'locado',
    statusLabel: 'LOCADO',
    modules: ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8'],
    totalAreaM2: 12263, // Soma oficial dos 8 módulos: 1401 + 917 + 1084 + 1806 + 1431 + 1436 + 1443 + 2745
    mezzanineTotalM2: 110, // Mezanino Administrativo F8 (22,0m x 5,0m = 110 m²)
    docksCount: 16,
    clearHeightM: 12,
    height3D: 2.8,
    pixelPolygon: [
      [1822, 675],
      [1869, 628],
      [2152, 611],
      [2536, 739],
      [2541, 797],
      [1833, 839],
    ],
    description:
      'Complexo modular F1 a F8 (12.263 m² de piso + 110 m² de mezanino corporativo no F8), com fachada norte chanfrada ao longo da Rua Interna e bateria de docas sul com marquise de 5,0m.',
    details: {
      inquilino: 'Distribuição & Bens de Consumo / Comfrio',
      pisoCapacidade: '6 ton/m²',
      rampaAcesso: true,
      marquise: true,
    },
    subModules: [
      {
        id: 'bloco-f-f1',
        code: 'F1',
        name: 'MÓDULO F1',
        status: 'locado',
        areaM2: 1401,
        dimensionsLabel: '46,20m (Base) × 35,90m (Oeste) / 24,10m (Leste) | Topo Chanfrado: 48,00m',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Divisa Modular Oeste p/ F2 e Sanitários Sudeste',
        height3D: 2.75,
        accentColor: '#f43f5e',
        pixelPolygon: [
          [2392, 691],
          [2536, 739],
          [2541, 797],
          [2399, 805],
        ],
        marquisePolygon: [
          [2399, 805],
          [2541, 797],
          [2542, 813],
          [2400, 821],
        ],
        fragmentOffset: [5.40, 0.28, -0.25],
        cotas: [
          { label: '46,20 m (+ Marquise 5,0m)', positionPx: [2470, 832], direction: 'horizontal' },
          { label: '48,00 m (Face Norte)', positionPx: [2464, 702], direction: 'angled' },
          { label: '35,90 m (Oeste) | 24,10 m (Leste)', positionPx: [2558, 768], direction: 'vertical' },
        ],
        features: [
          'Módulo trapezoidal extremo leste com 1.401 m² (46,20m de frente sul)',
          'Face norte chanfrada de 48,00m acompanhando a Rua Interna de Acessos',
          'Bateria de Docas Sul centralizada sob Marquise de 5,0m',
          'Conjunto de WCs no vértice sudeste adjacente ao estacionamento de automóveis',
        ],
        description:
          'Módulo extremo leste do Bloco F (1.401 m²), com geometria trapezoidal de 46,20m de base × 35,90m/24,10m de laterais e docas voltadas ao pátio central.',
      },
      {
        id: 'bloco-f-f2',
        code: 'F2',
        name: 'MÓDULO F2',
        status: 'locado',
        areaM2: 917,
        dimensionsLabel: '21,77m (Base) × 47,30m (Oeste) / 35,90m (Leste) | Topo: 24,80m',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Integração Modular c/ F3 (Oeste) e F1 (Leste)',
        height3D: 2.78,
        accentColor: '#10b981',
        pixelPolygon: [
          [2321, 667],
          [2392, 691],
          [2399, 805],
          [2328, 810],
        ],
        marquisePolygon: [
          [2328, 810],
          [2399, 805],
          [2400, 821],
          [2329, 826],
        ],
        fragmentOffset: [3.85, 0.26, -0.45],
        cotas: [
          { label: '21,77 m (+ Marquise 5,0m)', positionPx: [2364, 836], direction: 'horizontal' },
          { label: '24,80 m (Topo Norte)', positionPx: [2356, 666], direction: 'angled' },
          { label: '47,30 m | 35,90 m', positionPx: [2395, 748], direction: 'vertical' },
        ],
        features: [
          'Módulo compacto de 917 m² com 21,77m de frente sul',
          'Bateria de Docas + Rampa de Acesso interna no quadrante sudoeste',
          'Marquise sul de 5,0m de profundidade com escada de acesso ("SOBE")',
          'Saída de emergência norte para a Rua Interna',
        ],
        description:
          'Módulo leste intermediário (917 m²) com 21,77m de base e laterais de 47,30m e 35,90m, equipado com docas, rampa interna e marquise de 5,0m.',
      },
      {
        id: 'bloco-f-f3',
        code: 'F3',
        name: 'MÓDULO F3',
        status: 'locado',
        areaM2: 1084,
        dimensionsLabel: '21,00m (Base) × 55,98m (Oeste) / 47,49m (Leste) | Topo: 22,72m',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Oeste p/ F4',
        height3D: 2.8,
        accentColor: '#0ea5e9',
        pixelPolygon: [
          [2249, 643],
          [2321, 667],
          [2328, 810],
          [2257, 814],
        ],
        marquisePolygon: [
          [2257, 814],
          [2328, 810],
          [2329, 826],
          [2258, 830],
        ],
        fragmentOffset: [2.35, 0.28, -0.25],
        cotas: [
          { label: '21,00 m (+ Marquise 5,0m)', positionPx: [2292, 840], direction: 'horizontal' },
          { label: '22,72 m (Topo Norte)', positionPx: [2285, 643], direction: 'angled' },
          { label: '55,98 m | 47,49 m', positionPx: [2325, 738], direction: 'vertical' },
        ],
        features: [
          'Módulo de 1.084 m² (21,00m de base × 55,98m / 47,49m de profundidade)',
          'Parede e Porta Corta-Fogo (PCF) na divisa oeste com o Módulo F4',
          'Bateria de Docas Sul + Rampa de Acesso no quadrante sudeste',
          'Marquise frontal sul de 5,0m voltada ao pátio de manobras',
        ],
        description:
          'Módulo centro-leste (1.084 m²) delimitado a oeste por parede e porta corta-fogo (PCF) junto ao F4, com docas, rampa de acesso e marquise de 5,0m.',
      },
      {
        id: 'bloco-f-f4',
        code: 'F4',
        name: 'MÓDULO F4',
        status: 'locado',
        areaM2: 1806,
        dimensionsLabel: '30,63m (Base) × 62,91m (Oeste) / 55,98m (Leste) | Topo: 31,32m',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Leste p/ F3',
        height3D: 2.85,
        accentColor: '#ec4899',
        pixelPolygon: [
          [2176, 619],
          [2249, 643],
          [2257, 814],
          [2186, 818],
        ],
        marquisePolygon: [
          [2186, 818],
          [2257, 814],
          [2258, 830],
          [2187, 834],
        ],
        fragmentOffset: [0.85, 0.32, 0.45],
        cotas: [
          { label: '30,63 m (+ Marquise 5,0m)', positionPx: [2221, 844], direction: 'horizontal' },
          { label: '31,32 m (Topo Norte)', positionPx: [2212, 620], direction: 'angled' },
          { label: '62,91 m | 55,98 m', positionPx: [2254, 728], direction: 'vertical' },
        ],
        features: [
          'Segundo maior módulo do Bloco F com 1.806 m² (30,63m de largura sul)',
          'Parede e Porta Corta-Fogo (PCF) na divisa leste com o Módulo F3',
          'Baia de Docas no quadrante sudeste sob Marquise de 5,0m',
          'Saída de emergência norte para a Rua Interna de Acessos',
        ],
        description:
          'Amplo módulo central (1.806 m²) com 30,63m de frente sul e profundidades de 62,91m a 55,98m, equipado com docas niveladoras e barreira corta-fogo leste.',
      },
      {
        id: 'bloco-f-f5',
        code: 'F5',
        name: 'MÓDULO F5',
        status: 'locado',
        areaM2: 1431,
        dimensionsLabel: '22,00m (Base) × 65,80m (Oeste) / 63,16m (Leste) (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Integração Modular Central c/ F6 (Oeste) e F4 (Leste)',
        height3D: 2.85,
        accentColor: '#f59e0b',
        pixelPolygon: [
          [2104, 614],
          [2152, 611],
          [2176, 619],
          [2186, 818],
          [2115, 822],
        ],
        marquisePolygon: [
          [2115, 822],
          [2186, 818],
          [2187, 834],
          [2116, 838],
        ],
        fragmentOffset: [-0.65, 0.35, 0.65],
        cotas: [
          { label: '22,00 m (+ Marquise 5,0m)', positionPx: [2150, 848], direction: 'horizontal' },
          { label: '65,80 m (Oeste) | 63,16 m (Leste)', positionPx: [2182, 718], direction: 'vertical' },
        ],
        features: [
          'Módulo central de 1.431 m² no vértice superior da cumeeira norte',
          'Bateria de Docas Sul + Rampa de Acesso lateral leste',
          'Marquise externa sul de 5,0m com escada de acesso',
          'Eixo central do compartimento corta-fogo F6–F5–F4',
        ],
        description:
          'Módulo central (1.431 m² • 22,00m × 65,80m/63,16m) posicionado na inflexão norte da planta, com docas, rampa interna e marquise sul de 5,0m.',
      },
      {
        id: 'bloco-f-f6',
        code: 'F6',
        name: 'MÓDULO F6',
        status: 'locado',
        areaM2: 1436,
        dimensionsLabel: '21,87m × 65,80m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Oeste p/ F7',
        height3D: 2.85,
        accentColor: '#a855f7',
        pixelPolygon: [
          [2033, 618],
          [2104, 614],
          [2115, 822],
          [2044, 827],
        ],
        marquisePolygon: [
          [2044, 827],
          [2115, 822],
          [2116, 838],
          [2045, 843],
        ],
        fragmentOffset: [-2.15, 0.32, 0.45],
        cotas: [
          { label: '21,87 m (+ Marquise 5,0m)', positionPx: [2080, 853], direction: 'horizontal' },
          { label: '65,80 m', positionPx: [2110, 720], direction: 'vertical' },
        ],
        features: [
          'Módulo de 1.436 m² com 21,87m de largura × 65,80m de comprimento',
          'Parede e Porta Corta-Fogo (PCF) na divisa oeste com o Módulo F7',
          'Baia de Docas no quadrante sudeste sob Marquise de 5,0m',
          'Exaustores e saída técnica na fachada norte',
        ],
        description:
          'Módulo centro-oeste (1.436 m² • 21,87m × 65,80m) separado do Módulo F7 por parede e porta corta-fogo (PCF), com docas sul e marquise de 5,0m.',
      },
      {
        id: 'bloco-f-f7',
        code: 'F7',
        name: 'MÓDULO F7',
        status: 'locado',
        areaM2: 1443,
        dimensionsLabel: '22,11m × 65,80m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Leste p/ F6',
        height3D: 2.85,
        accentColor: '#22c55e',
        pixelPolygon: [
          [1962, 622],
          [2033, 618],
          [2044, 827],
          [1973, 831],
        ],
        marquisePolygon: [
          [1973, 831],
          [2044, 827],
          [2045, 843],
          [1974, 847],
        ],
        fragmentOffset: [-3.70, 0.26, -0.25],
        cotas: [
          { label: '22,11 m (+ Marquise 5,0m)', positionPx: [2008, 857], direction: 'horizontal' },
          { label: '65,80 m', positionPx: [2038, 724], direction: 'vertical' },
        ],
        features: [
          'Módulo de 1.443 m² (22,11m de largura × 65,80m de profundidade)',
          'Bateria de Docas + Rampa de Acesso interna no quadrante sudeste',
          'Parede e Porta Corta-Fogo (PCF) na divisa leste com o Módulo F6',
          'Integração aberta a oeste com a grande nave do Módulo F8',
        ],
        description:
          'Módulo da ala oeste (1.443 m² • 22,11m × 65,80m) equipado com docas niveladoras, rampa interna de acesso, marquise de 5,0m e barreira corta-fogo leste.',
      },
      {
        id: 'bloco-f-f8',
        code: 'F8',
        name: 'MÓDULO F8',
        status: 'locado',
        areaM2: 2745,
        mezzanineAreaM2: 110,
        dimensionsLabel: '43,83m (Base) × 65,80m (Dir.) / 41,00m (Esq.) | Chanfro NO: 29,30m | Topo: 30,00m',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Fachada Oeste junto ao Estacionamento de Motos e Divisa Leste c/ F7',
        height3D: 2.9,
        accentColor: '#38bdf8',
        pixelPolygon: [
          [1869, 628],
          [1962, 622],
          [1973, 831],
          [1833, 839],
          [1822, 675],
        ],
        marquisePolygon: [
          [1938, 833],
          [1973, 831],
          [1974, 847],
          [1939, 849],
        ],
        mezzaninePolygon: [
          [1833, 816],
          [1938, 816],
          [1938, 833],
          [1833, 839],
        ],
        fragmentOffset: [-5.25, 0.28, -0.45],
        cotas: [
          { label: '43,83 m (Mezanino 22×5m + Marquise)', positionPx: [1903, 860], direction: 'horizontal' },
          { label: '30,00 m (Topo Norte)', positionPx: [1915, 610], direction: 'horizontal' },
          { label: 'Chanfro 29,30 m | Lateral 41,00 m', positionPx: [1810, 740], direction: 'vertical' },
          { label: '65,80 m', positionPx: [1968, 726], direction: 'vertical' },
        ],
        features: [
          'Maior módulo individual do Bloco F com 2.745 m² de área de armazenagem',
          'Mezanino Corporativo (F8) de 110 m² (22,0m × 5,0m): Administrativo, Salas de Reunião ADM/Comfrio e Racks TI',
          'Refeitório, Gerência, RH, Almoxarifado PCL e W.C. Masc./Fem. integrados sob a área utilizada sul',
          'Geometria pentagonal com chanfro noroeste de 29,30m, topo de 30,00m e docas sudeste com marquise de 5,0m',
        ],
        description:
          'Maior módulo do Bloco F (2.745 m² de piso + 110 m² de mezanino administrativo/TI/refeitório de 22×5m), com chanfro noroeste de 29,30m e docas sul.',
      },
    ],
  },

  // 4. BLOCO G (Norte Leste - Módulos escalonados G1 a G7 com Engenharia Reversa fiel à Planta BLOCO G.pdf Rev 04)
  {
    id: 'bloco-g',
    name: 'BLOCO G',
    code: 'G',
    status: 'disponivel',
    statusLabel: 'DISPONÍVEL',
    modules: ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7'],
    totalAreaM2: 10955, // Soma oficial dos 7 módulos: 1335 + 1332 + 1174 + 1434 + 1530 + 2075 + 2075
    docksCount: 14,
    clearHeightM: 12,
    height3D: 2.8,
    pixelPolygon: [
      [2642, 579],
      [3245, 541],
      [3259, 780],
      [3098, 790],
      [3096, 763],
      [3016, 767],
      [3015, 738],
      [2934, 742],
      [2932, 716],
      [2861, 720],
      [2860, 692],
      [2790, 696],
      [2788, 670],
      [2719, 674],
      [2717, 644],
      [2646, 648],
    ],
    description:
      'Módulos escalonados G1 a G7 disponíveis para locação imediata (10.955 m²), com fachadas sul em degraus progressivos, marquises de 5,0m, rampas de acesso e amplo pátio frontal.',
    details: {
      inquilino: 'DISPONÍVEL PARA LOCAÇÃO',
      pisoCapacidade: '6 ton/m²',
      rampaAcesso: true,
      marquise: true,
    },
    subModules: [
      {
        id: 'bloco-g-g1',
        code: 'G1',
        name: 'MÓDULO G1',
        status: 'disponivel',
        areaM2: 1335,
        dimensionsLabel: 'Conj. G1+G2: 60,77m | G1: ~36,0m × 22,86m (Oeste) / 39,0m (Doca)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Rede de Hidrantes Dupla + Saídas de Emergência Norte',
        height3D: 2.75,
        accentColor: '#22c55e',
        pixelPolygon: [
          [2642, 579],
          [2782, 570],
          [2788, 670],
          [2719, 674],
          [2717, 644],
          [2646, 648],
        ],
        marquisePolygon: [
          [2646, 648],
          [2717, 644],
          [2718, 661],
          [2647, 665],
        ],
        fragmentOffset: [-10.45, 0.28, -2.40],
        cotas: [
          { label: 'G1 + G2: 60,77 m (Topo Norte)', positionPx: [2712, 560], direction: 'horizontal' },
          { label: '22,86 m (Oeste)', positionPx: [2626, 614], direction: 'vertical' },
          { label: 'Doca G1: 10,95×20,27m + Marquise 5,0m', positionPx: [2750, 688], direction: 'horizontal' },
        ],
        features: [
          'Módulo extremo oeste escalonado em 2 patamares com 1.335 m²',
          'Baia de Doca G1 (10,95m × 20,27m) + Marquise sul de 5,0m em dois níveis',
          'Rede interna de hidrantes (2 pontos) e acesso direto ao pátio oeste',
          'Disponível para ocupação individual ou integrada ao Módulo G2',
        ],
        description:
          'Módulo extremo oeste do Bloco G (1.335 m²), com geometria escalonada acompanhando o pátio oeste, doca G1 de 10,95m × 20,27m e marquise sul em dois níveis.',
      },
      {
        id: 'bloco-g-g2',
        code: 'G2',
        name: 'MÓDULO G2',
        status: 'disponivel',
        areaM2: 1332,
        dimensionsLabel: '~24,80m × 50,84m (+ Marquise 5,0m + Rampa)',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Hidrante Interno + Integração Modular G1 / G3',
        height3D: 2.78,
        accentColor: '#10b981',
        pixelPolygon: [
          [2782, 570],
          [2853, 566],
          [2860, 692],
          [2790, 696],
        ],
        marquisePolygon: [
          [2790, 696],
          [2860, 692],
          [2861, 709],
          [2791, 713],
        ],
        fragmentOffset: [-8.80, 0.30, -1.90],
        cotas: [
          { label: '50,84 m', positionPx: [2868, 630], direction: 'vertical' },
          { label: 'Doca G2: 8,80×13,53m + Rampa', positionPx: [2825, 724], direction: 'horizontal' },
        ],
        features: [
          'Módulo de 1.332 m² com 50,84m de profundidade',
          'Doca G2 (8,80m × 13,53m) + Rampa de Acesso lateral leste',
          'Marquise sul de 5,0m voltada ao pátio de manobras',
          'Hidrante interno e saídas técnicas no alinhamento norte',
        ],
        description:
          'Módulo disponível de 1.332 m² (50,84m de profundidade), equipado com doca G2 (8,80m × 13,53m), rampa de acesso e marquise sul de 5,0m.',
      },
      {
        id: 'bloco-g-g3',
        code: 'G3',
        name: 'MÓDULO G3',
        status: 'disponivel',
        areaM2: 1174,
        dimensionsLabel: '21,79m × 53,90m (+ Marquise 5,0m + Rampa)',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Rede Dupla de Hidrantes + Divisa Modular G2 / G4',
        height3D: 2.8,
        accentColor: '#14b8a6',
        pixelPolygon: [
          [2853, 566],
          [2924, 561],
          [2932, 716],
          [2861, 720],
        ],
        marquisePolygon: [
          [2861, 720],
          [2932, 716],
          [2933, 733],
          [2862, 737],
        ],
        fragmentOffset: [-7.15, 0.34, -2.35],
        cotas: [
          { label: '21,79 m', positionPx: [2888, 550], direction: 'horizontal' },
          { label: '53,90 m', positionPx: [2940, 640], direction: 'vertical' },
          { label: 'Doca G3: 8,59×16,04m + Rampa', positionPx: [2896, 748], direction: 'horizontal' },
        ],
        features: [
          'Módulo de 1.174 m² com medidas conferidas em planta: 21,79m × 53,90m',
          'Doca G3 (8,59m × 16,04m) + Rampa de Acesso integrada',
          'Marquise sul de 5,0m com escada lateral de operação ("SOBE")',
          '2 pontos internos de hidrante e iluminação zenital',
        ],
        description:
          'Módulo intermediário de 1.174 m² (21,79m × 53,90m), com doca G3 de 8,59m × 16,04m, rampa interna de acesso e marquise sul de 5,0m.',
      },
      {
        id: 'bloco-g-g4',
        code: 'G4',
        name: 'MÓDULO G4',
        status: 'disponivel',
        areaM2: 1434,
        dimensionsLabel: '24,48m × 64,11m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Rede Dupla de Hidrantes + Saídas de Emergência Norte',
        height3D: 2.82,
        accentColor: '#34d399',
        pixelPolygon: [
          [2924, 561],
          [3005, 556],
          [3015, 738],
          [2934, 742],
        ],
        marquisePolygon: [
          [2934, 742],
          [3015, 738],
          [3016, 755],
          [2935, 759],
        ],
        fragmentOffset: [-5.50, 0.36, -1.80],
        cotas: [
          { label: '24,48 m', positionPx: [2964, 546], direction: 'horizontal' },
          { label: '64,11 m', positionPx: [3023, 650], direction: 'vertical' },
          { label: 'Doca G4: 8,70×16,33m + Marquise 5,0m', positionPx: [2974, 770], direction: 'horizontal' },
        ],
        features: [
          'Módulo central de 1.434 m² (24,48m de largura × 64,11m de profundidade)',
          'Baia de Doca G4 (8,70m × 16,33m) no quadrante sudoeste sob Marquise de 5,0m',
          'Rede interna de hidrantes (norte e sul) e piso de 6 ton/m²',
          'Frente ampla para o pátio central de manobras',
        ],
        description:
          'Módulo central do Bloco G (1.434 m² • 24,48m × 64,11m), equipado com baia de doca G4 (8,70m × 16,33m), marquise sul de 5,0m e rede de hidrantes.',
      },
      {
        id: 'bloco-g-g5',
        code: 'G5',
        name: 'MÓDULO G5',
        status: 'disponivel',
        areaM2: 1530,
        dimensionsLabel: '23,94m × 65,00m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Hidrante Interno + Integração Modular G4 / G6',
        height3D: 2.85,
        accentColor: '#0ea5e9',
        pixelPolygon: [
          [3005, 556],
          [3086, 551],
          [3096, 763],
          [3016, 767],
        ],
        marquisePolygon: [
          [3016, 767],
          [3096, 763],
          [3097, 780],
          [3017, 784],
        ],
        fragmentOffset: [-3.85, 0.34, -2.25],
        cotas: [
          { label: '23,94 m', positionPx: [3045, 540], direction: 'horizontal' },
          { label: '65,00 m', positionPx: [3104, 658], direction: 'vertical' },
          { label: 'Doca G5: 8,59×15,85m + Marquise 5,0m', positionPx: [3056, 795], direction: 'horizontal' },
        ],
        features: [
          'Módulo de 1.530 m² (23,94m de largura × 65,00m de profundidade)',
          'Doca G5 (8,59m × 15,85m) no quadrante sudoeste + Marquise de 5,0m',
          'Conexão escalonada com o setor de grande profundidade (G6–G7)',
          'Rede de hidrantes e ventilação natural superior',
        ],
        description:
          'Módulo centro-leste de 1.530 m² (23,94m × 65,00m) com baia de doca G5 (8,59m × 15,85m), marquise sul de 5,0m e hidrante interno.',
      },
      {
        id: 'bloco-g-g6',
        code: 'G6',
        name: 'MÓDULO G6',
        status: 'disponivel',
        areaM2: 2075,
        dimensionsLabel: '25,30m × 77,00m (+ Marquise 5,0m + Rampa)',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Integração Modular de Grande Porte c/ G7 (Leste)',
        height3D: 2.9,
        accentColor: '#38bdf8',
        pixelPolygon: [
          [3086, 551],
          [3166, 546],
          [3179, 785],
          [3098, 790],
        ],
        marquisePolygon: [
          [3098, 790],
          [3179, 785],
          [3180, 802],
          [3099, 807],
        ],
        fragmentOffset: [-2.20, 0.30, -1.65],
        cotas: [
          { label: '25,30 m (+ Marquise 5,0m)', positionPx: [3138, 818], direction: 'horizontal' },
          { label: '77,00 m', positionPx: [3188, 668], direction: 'vertical' },
        ],
        features: [
          'Maior profundidade do Bloco G com 2.075 m² (25,30m × 77,00m)',
          'Bateria de Docas Sul + Rampa de Acesso interna com escada ("SOBE")',
          'Marquise frontal contínua de 5,0m alinhada ao Módulo G7',
          'Ideal para operações de armazenagem verticalizada de alto volume',
        ],
        description:
          'Nave de grande porte (2.075 m² • 25,30m × 77,00m) equipada com docas niveladoras, rampa interna de acesso e marquise sul de 5,0m.',
      },
      {
        id: 'bloco-g-g7',
        code: 'G7',
        name: 'MÓDULO G7',
        status: 'disponivel',
        areaM2: 2075,
        dimensionsLabel: '25,30m × 77,00m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Muro Perimetral Leste contíguo ao Bloco H',
        height3D: 2.9,
        accentColor: '#059669',
        pixelPolygon: [
          [3166, 546],
          [3245, 541],
          [3259, 780],
          [3179, 785],
        ],
        marquisePolygon: [
          [3179, 785],
          [3259, 780],
          [3260, 796],
          [3180, 802],
        ],
        // Deslocamento estritamente para Noroeste (-X, -Z) garantindo que G7 NUNCA invada o espaço do Bloco H!
        fragmentOffset: [-0.55, 0.28, -2.10],
        cotas: [
          { label: '25,30 m (+ Marquise 5,0m)', positionPx: [3219, 812], direction: 'horizontal' },
          { label: '77,00 m (Muro Leste)', positionPx: [3268, 660], direction: 'vertical' },
        ],
        features: [
          'Nave de grande porte na extremidade leste com 2.075 m² (25,30m × 77,00m)',
          'Bateria de Docas Sul com escada ("SOBE") sob Marquise de 5,0m',
          'Expansão 3D direcionada para Noroeste (sem invasão ao perímetro do Bloco H)',
          'Disponível para locação individual ou combinada com G6 (4.150 m²)',
        ],
        description:
          'Módulo extremo leste do Bloco G (2.075 m² • 25,30m × 77,00m), com docas sul sob marquise de 5,0m e divisa leste protegida por muro junto ao Bloco H.',
      },
    ],
  },

  // 5. BLOCO H (Leste junto à Rodovia - H1, H2, H3)
  {
    id: 'bloco-h',
    name: 'BLOCO H',
    code: 'H',
    status: 'disponivel',
    statusLabel: 'DISPONÍVEL',
    modules: ['H1', 'H2', 'H3'],
    totalAreaM2: 4200,
    docksCount: 6,
    clearHeightM: 12,
    height3D: 2.6,
    pixelPolygon: [
      [3260, 765],
      [3495, 755],
      [3512, 1015],
      [3362, 1015],
      [3340, 860],
      [3250, 845],
    ],
    description: 'Módulos H1, H2 e H3 estrategicamente posicionados junto à portaria e acesso da rodovia.',
    details: {
      inquilino: 'DISPONÍVEL PARA LOCAÇÃO',
      pisoCapacidade: '6 ton/m²',
      rampaAcesso: true,
      marquise: true,
    },
  },

  // 6. BLOCO C (Sul Oeste - Módulos C1 a C5 com Engenharia Reversa fiel à Planta BLOCO C.pdf Rev 04)
  {
    id: 'bloco-c',
    name: 'BLOCO C',
    code: 'C',
    status: 'locado',
    statusLabel: 'LOCADO',
    modules: ['C1', 'C2', 'C3', 'C4', 'C5'],
    totalAreaM2: 11602, // Soma oficial dos 5 módulos: 4495 + 1841 + 1760 + 1748 + 1758
    docksCount: 10,
    clearHeightM: 12,
    height3D: 2.8,
    pixelPolygon: [
      [2262, 1267],
      [2454, 1267],
      [2454, 1653],
      [2538, 1653],
      [2538, 1829],
      [2350, 1829],
      [2350, 1749],
      [2262, 1749],
    ],
    description:
      'Bloco vertical sul-oeste composto por 5 módulos de grande porte (C1 a C5 • 11.602 m²), com nave principal C1 em "L" de 4.495 m², marquise contínua leste de 5,0m, rampas de acesso e barreiras corta-fogo.',
    details: {
      inquilino: 'Operação Industrial & Armazenagem',
      pisoCapacidade: '6 ton/m²',
      rampaAcesso: true,
      marquise: true,
    },
    subModules: [
      {
        id: 'bloco-c-c1',
        code: 'C1',
        name: 'MÓDULO C1',
        status: 'locado',
        areaM2: 4495,
        dimensionsLabel: '86,00m (Topo) / 59,00m (Base) × 55,20m (Dir.) / 30,00m (Esq.) (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Norte p/ C2',
        height3D: 2.95,
        accentColor: '#f43f5e',
        pixelPolygon: [
          [2262, 1653],
          [2538, 1653],
          [2538, 1829],
          [2350, 1829],
          [2350, 1749],
          [2262, 1749],
        ],
        marquisePolygon: [
          [2471, 1636],
          [2538, 1636],
          [2538, 1653],
          [2471, 1653],
        ],
        fragmentOffset: [-1.60, 0.28, 4.95],
        cotas: [
          { label: '86,00 m (Topo Norte)', positionPx: [2400, 1642], direction: 'horizontal' },
          { label: '59,00 m (Base Sul)', positionPx: [2444, 1844], direction: 'horizontal' },
          { label: '55,20 m (Leste)', positionPx: [2554, 1741], direction: 'vertical' },
          { label: '30,00 m (Oeste) | Marquise 5,0 m', positionPx: [2242, 1701], direction: 'vertical' },
        ],
        features: [
          'Maior nave individual do Bloco C com 4.495 m² em planta em "L" invertido',
          'Extensão superior de 86,00m × 55,20m na face leste e 59,00m na base sul',
          'Marquise Norte de 5,0m sobre a projeção leste com Portão de Acesso',
          'Parede e Porta Corta-Fogo (PCF) integral na divisa norte com o Módulo C2',
        ],
        description:
          'Nave principal do Bloco C (4.495 m²) em formato "L" invertido (86,00m × 55,20m), equipada com marquise norte de 5,0m, portão leste e parede/porta corta-fogo na divisa com C2.',
      },
      {
        id: 'bloco-c-c2',
        code: 'C2',
        name: 'MÓDULO C2',
        status: 'locado',
        areaM2: 1841,
        dimensionsLabel: '59,50m × 30,94m (+ Marquise Leste 5,0m + Rampa)',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Sul p/ C1',
        height3D: 2.85,
        accentColor: '#f59e0b',
        pixelPolygon: [
          [2262, 1556],
          [2454, 1556],
          [2454, 1653],
          [2262, 1653],
        ],
        marquisePolygon: [
          [2454, 1556],
          [2471, 1556],
          [2471, 1653],
          [2454, 1653],
        ],
        fragmentOffset: [-0.65, 0.32, 2.05],
        cotas: [
          { label: '59,50 m', positionPx: [2358, 1666], direction: 'horizontal' },
          { label: '30,94 m', positionPx: [2245, 1604], direction: 'vertical' },
          { label: 'Docas + Rampa (Marquise 5,0m)', positionPx: [2488, 1604], direction: 'vertical' },
        ],
        features: [
          'Módulo logístico de 1.841 m² (59,50m de largura × 30,94m)',
          'Baia de Docas interna no quadrante nordeste + Rampa lateral sob Marquise de 5,0m',
          'Portão operacional no canto sudeste junto ao pátio do Bloco B',
          'Parede e Porta Corta-Fogo (PCF) na divisa sul com o Módulo C1',
        ],
        description:
          'Módulo centro-sul (1.841 m² • 59,50m × 30,94m) com docas internas, rampa lateral leste sob marquise de 5,0m, portão e parede corta-fogo na divisa com C1.',
      },
      {
        id: 'bloco-c-c3',
        code: 'C3',
        name: 'MÓDULO C3',
        status: 'locado',
        areaM2: 1760,
        dimensionsLabel: '59,50m × 29,58m (+ Marquise Leste 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Norte p/ C4',
        height3D: 2.8,
        accentColor: '#a855f7',
        pixelPolygon: [
          [2262, 1460],
          [2454, 1460],
          [2454, 1556],
          [2262, 1556],
        ],
        marquisePolygon: [
          [2454, 1460],
          [2471, 1460],
          [2471, 1556],
          [2454, 1556],
        ],
        fragmentOffset: [-0.35, 0.36, -0.15],
        cotas: [
          { label: '59,50 m', positionPx: [2358, 1568], direction: 'horizontal' },
          { label: '29,58 m', positionPx: [2245, 1508], direction: 'vertical' },
          { label: 'Marquise Leste 5,0 m', positionPx: [2488, 1508], direction: 'vertical' },
        ],
        features: [
          'Módulo central de 1.760 m² (59,50m × 29,58m)',
          'Parede e Porta Corta-Fogo (PCF) na divisa norte com o Módulo C4',
          'Docas leste protegidas pela Marquise contínua de 5,0m',
          'Integração aberta a sul com o Módulo C2',
        ],
        description:
          'Módulo central do Bloco C (1.760 m² • 59,50m × 29,58m), protegido ao norte por parede e porta corta-fogo (PCF) junto ao C4 e atendido pela marquise leste de 5,0m.',
      },
      {
        id: 'bloco-c-c4',
        code: 'C4',
        name: 'MÓDULO C4',
        status: 'locado',
        areaM2: 1748,
        dimensionsLabel: '59,50m × 29,38m (+ Marquise Leste 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Sul p/ C3',
        height3D: 2.8,
        accentColor: '#22c55e',
        pixelPolygon: [
          [2262, 1363],
          [2454, 1363],
          [2454, 1460],
          [2262, 1460],
        ],
        marquisePolygon: [
          [2454, 1363],
          [2471, 1363],
          [2471, 1460],
          [2454, 1460],
        ],
        fragmentOffset: [-1.50, 0.30, -2.35],
        cotas: [
          { label: '59,50 m', positionPx: [2358, 1472], direction: 'horizontal' },
          { label: '29,38 m', positionPx: [2245, 1411], direction: 'vertical' },
          { label: 'Marquise Leste 5,0 m', positionPx: [2488, 1411], direction: 'vertical' },
        ],
        features: [
          'Módulo centro-norte de 1.748 m² (59,50m × 29,38m)',
          'Parede e Porta Corta-Fogo (PCF) na divisa sul com o Módulo C3',
          'Docas na fachada leste sob Marquise de 5,0m voltadas ao pátio',
          'Integração aberta a norte com o Módulo C5',
        ],
        description:
          'Módulo centro-norte (1.748 m² • 59,50m × 29,38m), interligado a C5 e separado do compartimento sul por parede e porta corta-fogo (PCF) com C3.',
      },
      {
        id: 'bloco-c-c5',
        code: 'C5',
        name: 'MÓDULO C5',
        status: 'locado',
        areaM2: 1758,
        dimensionsLabel: '59,50m × 29,55m (+ Marquise Leste 5,0m + Rampa)',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Fachada Norte livre c/ Portão e Rampa sob Marquise Leste',
        height3D: 2.8,
        accentColor: '#38bdf8',
        pixelPolygon: [
          [2262, 1267],
          [2454, 1267],
          [2454, 1363],
          [2262, 1363],
        ],
        marquisePolygon: [
          [2454, 1267],
          [2471, 1267],
          [2471, 1363],
          [2454, 1363],
        ],
        fragmentOffset: [-1.20, 0.28, -4.60],
        cotas: [
          { label: '59,50 m', positionPx: [2358, 1255], direction: 'horizontal' },
          { label: '29,55 m', positionPx: [2245, 1315], direction: 'vertical' },
          { label: 'Rampa + Marquise 5,0 m', positionPx: [2488, 1315], direction: 'vertical' },
        ],
        features: [
          'Módulo extremo norte do Bloco C com 1.758 m² (59,50m × 29,55m)',
          'Rampa de Acesso + Portão no quadrante nordeste sob Marquise de 5,0m',
          'Docas laterais leste integradas ao pátio de manobras do Bloco B',
          'Comunicação direta com o Módulo C4 ao sul',
        ],
        description:
          'Módulo extremo norte (1.758 m² • 59,50m × 29,55m) equipado com rampa de acesso, portão nordeste, docas leste sob marquise de 5,0m e saída de emergência oeste.',
      },
    ],
  },

  // 7. BLOCO B (Sul Central - Módulos B1 a B5 com Engenharia Reversa fiel à Planta BLOCO B.pdf Rev 04)
  {
    id: 'bloco-b',
    name: 'BLOCO B',
    code: 'B',
    status: 'locado',
    statusLabel: 'LOCADO',
    modules: ['B1', 'B2', 'B3', 'B4', 'B5'],
    totalAreaM2: 8084, // Soma oficial dos 5 módulos: 2084 + 1295 + 1289 + 1265 + 2151
    docksCount: 10,
    clearHeightM: 12,
    height3D: 2.8,
    pixelPolygon: [
      [2553, 1285],
      [2649, 1285],
      [2649, 1349],
      [2906, 1349],
      [2906, 1285],
      [3004, 1285],
      [3096, 1384],
      [3096, 1421],
      [2900, 1421],
      [2900, 1510],
      [2553, 1510],
    ],
    description:
      'Complexo modular em "U" composto por 5 módulos (B1 a B5 • 8.084 m²) envolvendo o pátio central de docas, com marquise contínua de 5,0m, rampa de acesso, áreas administrativas e paredes corta-fogo.',
    details: {
      inquilino: 'Indústria & Logística Integrada',
      pisoCapacidade: '6 ton/m²',
      rampaAcesso: true,
      marquise: true,
    },
    subModules: [
      {
        id: 'bloco-b-b1',
        code: 'B1',
        name: 'MÓDULO B1',
        status: 'locado',
        areaM2: 2084,
        dimensionsLabel: '58,78m (Base) × 43,34m (Oeste) / 11,50m (Leste) | Topo: 29,68m | Chanfro: 43,13m',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Oeste p/ B2',
        height3D: 2.85,
        accentColor: '#f43f5e',
        pixelPolygon: [
          [2906, 1285],
          [3004, 1285],
          [3096, 1384],
          [3096, 1421],
          [2906, 1421],
        ],
        marquisePolygon: [
          [2890, 1285],
          [2906, 1285],
          [2906, 1349],
          [2890, 1349],
        ],
        fragmentOffset: [4.65, 0.28, -1.10],
        cotas: [
          { label: '58,78 m', positionPx: [3001, 1436], direction: 'horizontal' },
          { label: '29,68 m (Portão Norte)', positionPx: [2955, 1272], direction: 'horizontal' },
          { label: 'Chanfro 43,13 m | Leste 11,50 m', positionPx: [3075, 1335], direction: 'angled' },
          { label: '43,34 m (+ Marquise 5,0m)', positionPx: [2882, 1353], direction: 'vertical' },
        ],
        features: [
          'Segundo maior módulo do Bloco B com 2.084 m² em planta pentagonal chanfrada',
          'Bateria de Docas Noroeste sob Marquise Lateral de 5,0m + Portão Norte',
          'Sala Administrativa (ADMIN.) interna + Área Ocupada junto ao chanfro de 43,13m',
          'Parede e Porta Corta-Fogo (PCF) na divisa oeste com o Módulo B2',
        ],
        description:
          'Ala leste do Bloco B (2.084 m²) com geometria pentagonal chanfrada em 43,13m, docas noroeste com marquise de 5,0m, portão norte e área administrativa interna.',
      },
      {
        id: 'bloco-b-b2',
        code: 'B2',
        name: 'MÓDULO B2',
        status: 'locado',
        areaM2: 1295,
        dimensionsLabel: '26,00m (Base) / 26,80m (Topo) × 49,80m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Leste p/ B1',
        height3D: 2.8,
        accentColor: '#f59e0b',
        pixelPolygon: [
          [2821, 1349],
          [2906, 1349],
          [2906, 1421],
          [2900, 1421],
          [2900, 1510],
          [2821, 1510],
        ],
        marquisePolygon: [
          [2821, 1333],
          [2906, 1333],
          [2906, 1349],
          [2821, 1349],
        ],
        fragmentOffset: [1.85, 0.30, 1.35],
        cotas: [
          { label: '26,00 m (Base) / 26,80 m (Topo)', positionPx: [2860, 1524], direction: 'horizontal' },
          { label: '49,80 m', positionPx: [2914, 1430], direction: 'vertical' },
          { label: 'Marquise 5,0 m', positionPx: [2863, 1320], direction: 'horizontal' },
        ],
        features: [
          'Módulo de 1.295 m² (26,00m de base × 49,80m de profundidade)',
          'Marquise Norte de 5,0m de profundidade com docas voltadas ao pátio central',
          'Parede e Porta Corta-Fogo (PCF) na divisa leste com o Módulo B1',
          'Integração modular aberta a oeste com o Módulo B3',
        ],
        description:
          'Módulo centro-leste (1.295 m² • 26,00m × 49,80m), servido pela marquise frontal de 5,0m e compartimentado por parede corta-fogo na divisa com B1.',
      },
      {
        id: 'bloco-b-b3',
        code: 'B3',
        name: 'MÓDULO B3',
        status: 'locado',
        areaM2: 1289,
        dimensionsLabel: '25,90m × 49,80m (+ Marquise 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Integração Modular Central c/ B4 (Oeste) e B2 (Leste)',
        height3D: 2.8,
        accentColor: '#a855f7',
        pixelPolygon: [
          [2735, 1349],
          [2821, 1349],
          [2821, 1510],
          [2735, 1510],
        ],
        marquisePolygon: [
          [2735, 1333],
          [2821, 1333],
          [2821, 1349],
          [2735, 1349],
        ],
        fragmentOffset: [0.0, 0.35, 1.75],
        cotas: [
          { label: '25,90 m', positionPx: [2778, 1524], direction: 'horizontal' },
          { label: '49,80 m', positionPx: [2832, 1430], direction: 'vertical' },
          { label: 'Marquise 5,0 m', positionPx: [2778, 1320], direction: 'horizontal' },
        ],
        features: [
          'Módulo no eixo central do Bloco B com 1.289 m² (25,90m × 49,80m)',
          'Marquise Norte contínua de 5,0m voltada ao pátio de manobras',
          'Saída de emergência sul voltada ao jardim e alameda técnica',
          'Comunicação livre entre B4 (Oeste) e B2 (Leste)',
        ],
        description:
          'Módulo central do Bloco B (1.289 m² • 25,90m × 49,80m), formando o núcleo contínuo de armazenagem entre B4 e B2 com marquise norte de 5,0m.',
      },
      {
        id: 'bloco-b-b4',
        code: 'B4',
        name: 'MÓDULO B4',
        status: 'locado',
        areaM2: 1265,
        dimensionsLabel: '25,50m × 49,80m (+ Marquise 5,0m + Rampa)',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede Corta-Fogo Oeste p/ B5',
        height3D: 2.8,
        accentColor: '#22c55e',
        pixelPolygon: [
          [2649, 1349],
          [2735, 1349],
          [2735, 1510],
          [2649, 1510],
        ],
        marquisePolygon: [
          [2649, 1333],
          [2735, 1333],
          [2735, 1349],
          [2649, 1349],
        ],
        fragmentOffset: [-1.85, 0.30, 1.35],
        cotas: [
          { label: '25,50 m', positionPx: [2692, 1524], direction: 'horizontal' },
          { label: '49,80 m', positionPx: [2746, 1430], direction: 'vertical' },
          { label: 'Marquise 5,0 m + Rampa', positionPx: [2692, 1320], direction: 'horizontal' },
        ],
        features: [
          'Módulo centro-oeste de 1.265 m² (25,50m × 49,80m)',
          'Rampa de Acesso dedicada no vértice nordeste sob Marquise de 5,0m',
          'Parede Corta-Fogo integral na divisa oeste com o Módulo B5',
          'Saídas de emergência norte e sul',
        ],
        description:
          'Módulo centro-oeste (1.265 m² • 25,50m × 49,80m), equipado com rampa de acesso sob marquise de 5,0m e parede corta-fogo na divisa oeste com B5.',
      },
      {
        id: 'bloco-b-b5',
        code: 'B5',
        name: 'MÓDULO B5',
        status: 'locado',
        areaM2: 2151,
        dimensionsLabel: '30,80m × 69,80m (+ Marquise Leste 5,0m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede Corta-Fogo Leste p/ B4 + Portão Sudoeste',
        height3D: 2.9,
        accentColor: '#38bdf8',
        pixelPolygon: [
          [2553, 1285],
          [2649, 1285],
          [2649, 1510],
          [2553, 1510],
        ],
        marquisePolygon: [
          [2649, 1285],
          [2665, 1285],
          [2665, 1349],
          [2649, 1349],
        ],
        fragmentOffset: [-4.40, 0.28, -0.80],
        cotas: [
          { label: '30,80 m', positionPx: [2601, 1524], direction: 'horizontal' },
          { label: '69,80 m', positionPx: [2536, 1397], direction: 'vertical' },
          { label: 'Docas + Marquise 5,0 m', positionPx: [2620, 1272], direction: 'horizontal' },
        ],
        features: [
          'Maior módulo individual do Bloco B com 2.151 m² (30,80m × 69,80m)',
          'Bateria de Docas no topo norte com Marquise Lateral Leste de 5,0m',
          'Núcleo Administrativo interno (ADMIN., Copa, W.C. Masc. e W.C. Fem.) na lateral leste',
          'Parede Corta-Fogo leste p/ B4 e Portão Operacional no vértice sudoeste',
        ],
        description:
          'Maior nave do Bloco B (2.151 m² • 30,80m × 69,80m), formando a ala oeste com docas norte, marquise de 5,0m, área administrativa/sanitários/copa e portão sudoeste.',
      },
    ],
  },

  // 8. BLOCO A (Sul Leste - Módulos A1 a A7 com Engenharia Reversa fiel à Planta BLOCO A.pdf Rev 04)
  {
    id: 'bloco-a',
    name: 'BLOCO A',
    code: 'A',
    status: 'locado',
    statusLabel: 'LOCADO',
    modules: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'],
    totalAreaM2: 17350, // Soma oficial dos 7 módulos: 1410 + 2265 + 3088 + 2462 + 2511 + 3414 + 2200
    mezzanineTotalM2: 772, // Mezanino A4 (700m²) + Mezanino A7 (72m²)
    docksCount: 18,
    clearHeightM: 12,
    height3D: 2.8,
    pixelPolygon: [
      [2553, 1577],
      [2695, 1577],
      [2695, 1622],
      [2975, 1622],
      [2975, 1604],
      [3206, 1604],
      [3206, 1484],
      [3328, 1484],
      [3328, 1604],
      [3378, 1604],
      [3378, 1744],
      [3392, 1744],
      [3385, 1772],
      [3333, 1835],
      [3308, 1841],
      [3268, 1841],
      [3236, 1830],
      [3108, 1830],
      [3108, 1748],
      [3048, 1748],
      [3048, 1733],
      [2856, 1733],
      [2856, 1828],
      [2553, 1828],
    ],
    description:
      'Complexo modular A1 a A7 (17.350 m² de piso + 772 m² de mezaninos corporativos), com auditório, área administrativa, marquises e baterias de docas.',
    details: {
      inquilino: 'Operador Logístico 3PL / Corporativo',
      pisoCapacidade: '6 ton/m²',
      rampaAcesso: true,
      marquise: true,
    },
    subModules: [
      {
        id: 'bloco-a-a1',
        code: 'A1',
        name: 'MÓDULO A1',
        status: 'locado',
        areaM2: 1410,
        dimensionsLabel: '37,32m × 37,80m (+ Marquise 8,0m)',
        docksCount: 3,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 8.0,
        fireProtection: 'Porta Corta-Fogo (PCF) Sul p/ A2',
        height3D: 2.8,
        accentColor: '#f43f5e',
        pixelPolygon: [
          [3206, 1484],
          [3328, 1484],
          [3328, 1604],
          [3206, 1604],
        ],
        marquisePolygon: [
          [3180, 1484],
          [3206, 1484],
          [3206, 1604],
          [3180, 1604],
        ],
        fragmentOffset: [4.4, 0.28, -4.2],
        cotas: [
          { label: '37,32 m', positionPx: [3267, 1468], direction: 'horizontal' },
          { label: '37,80 m', positionPx: [3348, 1544], direction: 'vertical' },
          { label: 'Marquise 8,0 m', positionPx: [3193, 1468], direction: 'horizontal' },
        ],
        features: [
          'Bateria de Docas Oeste com Marquise de 8,0m',
          'Acesso direto ao Pátio de Carretas e Portaria de Saída',
          'Adjacente ao Bicicletário (700 vagas)',
          'Integração interna via Porta Corta-Fogo com A2',
        ],
        description:
          'Módulo extremo nordeste do Bloco A (1.410 m²), equipado com docas laterais protegidas por marquise de 8,0m voltadas ao pátio principal.',
      },
      {
        id: 'bloco-a-a2',
        code: 'A2',
        name: 'MÓDULO A2',
        status: 'locado',
        areaM2: 2265,
        dimensionsLabel: '52,42m × 43,21m',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: false,
        fireProtection: 'Porta Corta-Fogo (PCF) Oeste p/ A3 e Norte p/ A1',
        height3D: 2.8,
        accentColor: '#fb7185',
        pixelPolygon: [
          [3206, 1604],
          [3378, 1604],
          [3378, 1744],
          [3206, 1744],
        ],
        fragmentOffset: [4.4, 0.25, -0.8],
        cotas: [
          { label: '52,42 m', positionPx: [3292, 1758], direction: 'horizontal' },
          { label: '43,21 m', positionPx: [3396, 1674], direction: 'vertical' },
        ],
        features: [
          'Nave de armazenagem de alta densidade (2.265 m²)',
          'Porta Corta-Fogo (PCF) de interligação com o Módulo A3',
          'Conexão operacional contínua com A1 (Norte) e A7 (Sul)',
          'Divisa Leste arborizada junto ao jardim frontal',
        ],
        description:
          'Módulo leste central (2.265 m²) com vão livre de 52,42m × 43,21m, interligado por portas corta-fogo aos módulos A1, A3 e A7.',
      },
      {
        id: 'bloco-a-a3',
        code: 'A3',
        name: 'MÓDULO A3',
        status: 'locado',
        areaM2: 3088,
        dimensionsLabel: '71,47m × 43,21m (+ Marquise 8,0m)',
        docksCount: 5,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 8.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Oeste (A4) e Leste (A2)',
        height3D: 2.95,
        accentColor: '#f59e0b',
        pixelPolygon: [
          [2975, 1604],
          [3206, 1604],
          [3206, 1733],
          [2975, 1733],
        ],
        marquisePolygon: [
          [2975, 1577],
          [3206, 1577],
          [3206, 1604],
          [2975, 1604],
        ],
        fragmentOffset: [1.4, 0.35, -1.6],
        cotas: [
          { label: '71,47 m', positionPx: [3090, 1748], direction: 'horizontal' },
          { label: '43,21 m', positionPx: [3222, 1668], direction: 'vertical' },
          { label: 'Rampa + Marquise 8,0 m', positionPx: [3090, 1564], direction: 'horizontal' },
        ],
        features: [
          'Ampla nave central com 71,47m de frente × 43,21m (3.088 m²)',
          'Rampa de Acesso dedicada + Bateria de Docas Norte',
          'Marquise frontal de 8,0m de profundidade',
          'Parede e Portas Corta-Fogo (PCF) duplas (divisas A4 e A2)',
        ],
        description:
          'Espinha dorsal de expedição do Bloco A (3.088 m²), com 71,47m de fachada norte voltada ao pátio de manobras, rampa e marquise de 8,0m.',
      },
      {
        id: 'bloco-a-a4',
        code: 'A4',
        name: 'MÓDULO A4',
        status: 'locado',
        areaM2: 2462,
        mezzanineAreaM2: 700,
        dimensionsLabel: '56,74m (10,25 + 9,98 + 36,51m) × 43,21m (32,36 + 10,85m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Leste p/ A3',
        height3D: 2.85,
        accentColor: '#a855f7',
        pixelPolygon: [
          [2778, 1622],
          [2975, 1622],
          [2975, 1733],
          [2778, 1733],
        ],
        marquisePolygon: [
          [2778, 1604],
          [2975, 1604],
          [2975, 1622],
          [2778, 1622],
        ],
        mezzaninePolygon: [
          [2795, 1622],
          [2975, 1622],
          [2975, 1692],
          [2957, 1692],
          [2957, 1660],
          [2795, 1660],
        ],
        fragmentOffset: [-1.2, 0.38, -1.6],
        cotas: [
          { label: '56,74 m (10,25 + 9,98 + 36,51)', positionPx: [2876, 1748], direction: 'horizontal' },
          { label: '32,36 m + 10,85 m (Mez.)', positionPx: [2990, 1677], direction: 'vertical' },
          { label: 'Mezanino 700 m² + Marquise 5,0 m', positionPx: [2876, 1590], direction: 'horizontal' },
        ],
        features: [
          'Mezanino Corporativo Bloco A4 com 700 m² (Escritório & Andar Superior)',
          'Auditório Corporativo integrado no pavimento superior',
          'Mezanino/Sanitários + Abrigo de Gerador do Bloco A no limite sul',
          'Subdivisão modular interna (10,25m + 9,98m + 36,51m) e Marquise de 5,0m',
        ],
        description:
          'Núcleo corporativo e operacional do Bloco A (2.462 m² de piso + 700 m² de mezanino superior com escritórios, auditório, sanitários e gerador).',
      },
      {
        id: 'bloco-a-a5',
        code: 'A5',
        name: 'MÓDULO A5',
        status: 'locado',
        areaM2: 2511,
        dimensionsLabel: '46,55m × 64,63m (Topo: 24,64m | Recorte L: 16,51m × 41,40m)',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 5.0,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Oeste p/ A6',
        height3D: 2.8,
        accentColor: '#10b981',
        pixelPolygon: [
          [2695, 1622],
          [2778, 1622],
          [2778, 1733],
          [2856, 1733],
          [2856, 1828],
          [2695, 1828],
        ],
        marquisePolygon: [
          [2695, 1604],
          [2778, 1604],
          [2778, 1622],
          [2695, 1622],
        ],
        fragmentOffset: [-3.8, 0.25, 1.8],
        cotas: [
          { label: '46,55 m', positionPx: [2775, 1844], direction: 'horizontal' },
          { label: '64,63 m', positionPx: [2678, 1725], direction: 'vertical' },
          { label: '24,64 m (+ Marquise 5,0m)', positionPx: [2736, 1590], direction: 'horizontal' },
          { label: '41,40 m (Recuo 16,51m)', positionPx: [2874, 1780], direction: 'vertical' },
        ],
        features: [
          'Geometria em L que abraça o setor sul do Módulo A4 (2.511 m² / 2.550 m²)',
          'Docas internas em recuo + Rampa de Acesso Norte (18,68m)',
          'Marquise Superior de 5,0m × 24,64m com Portão dedicado',
          'Refeitório e Conjunto de WCs adjacentes à divisa com A4',
        ],
        description:
          'Módulo em formato "L" (2.511 m² de área útil / 2.550 m² na implantação) com docas e rampa em baia recuada de 18,68m e marquise norte de 5,0m.',
      },
      {
        id: 'bloco-a-a6',
        code: 'A6',
        name: 'MÓDULO A6',
        status: 'locado',
        areaM2: 3414,
        dimensionsLabel: '43,21m × 79,02m (+ Marquise 1,9m)',
        docksCount: 2,
        hasRamp: true,
        hasMarquise: true,
        marquiseWidthM: 1.9,
        fireProtection: 'Parede e Porta Corta-Fogo (PCF) Leste p/ A5',
        height3D: 2.9,
        accentColor: '#38bdf8',
        pixelPolygon: [
          [2553, 1577],
          [2695, 1577],
          [2695, 1828],
          [2553, 1828],
        ],
        fragmentOffset: [-6.8, 0.25, 0.4],
        cotas: [
          { label: '43,21 m', positionPx: [2624, 1844], direction: 'horizontal' },
          { label: '79,02 m', positionPx: [2535, 1702], direction: 'vertical' },
          { label: 'Escritório 4,44×2,53m | Docas + Rampa', positionPx: [2624, 1562], direction: 'horizontal' },
        ],
        features: [
          'Maior módulo individual do Bloco A com 3.414 m² (43,21m × 79,02m)',
          'Bateria de Docas e Rampa interna no quadrante nordeste',
          'Escritório Operacional (4,44m × 2,53m) no vértice noroeste',
          'Marquise lateral leste de 1,9m e interligação PCF com A5',
        ],
        description:
          'Maior nave logística do Bloco A (3.414 m²), posicionada na ala oeste com 79,02m de comprimento, docas e rampa cobertas no topo norte.',
      },
      {
        id: 'bloco-a-a7',
        code: 'A7',
        name: 'MÓDULO A7',
        status: 'locado',
        areaM2: 2200,
        mezzanineAreaM2: 72,
        dimensionsLabel: '106,5m (Extensão Sup.) × 25,0m (Base: 40,0 + 27,5m | Chanfro: 28,5m)',
        docksCount: 2,
        hasRamp: false,
        hasMarquise: false,
        fireProtection: 'Muros Perimetrais e 3 Portões Operacionais',
        height3D: 2.65,
        accentColor: '#6366f1',
        pixelPolygon: [
          [3048, 1733],
          [3206, 1733],
          [3206, 1744],
          [3392, 1744],
          [3385, 1772],
          [3333, 1835],
          [3308, 1841],
          [3268, 1841],
          [3236, 1830],
          [3108, 1830],
          [3108, 1748],
          [3048, 1748],
        ],
        fragmentOffset: [2.8, 0.22, 2.8],
        cotas: [
          { label: '106,5 m (Extensão Total)', positionPx: [3220, 1720], direction: 'horizontal' },
          { label: '40,0 m + 27,5 m', positionPx: [3200, 1854], direction: 'horizontal' },
          { label: '25,0 m (+ Ala 4,5m)', positionPx: [3090, 1790], direction: 'vertical' },
          { label: 'Chanfro 28,5 m | Face 8,2 m', positionPx: [3372, 1812], direction: 'angled' },
        ],
        features: [
          'Corpo logístico de 2.200 m² + Mezanino Bloco A7 de 72 m²',
          'Ala oeste de 4,5m com Escritório, Depósito e 4 salas de apoio (DEP.)',
          'Bateria de Docas Leste com acesso por face chanfrada de 28,5m',
          '3 Portões Operacionais independentes na fachada sul/sudeste',
        ],
        description:
          'Módulo sul-sudeste (2.200 m² + 72 m² de mezanino) com 106,5m de extensão superior, corredor administrativo de escritórios/depósitos e docas com portões no chanfro de 28,5m.',
      },
    ],
  },
];

// CONVERSÃO AUTOMÁTICA DOS POLÍGONOS DE PIXEL PARA GEOMETRIA 3D MUNDIAL
export const COMPLEX_BLOCKS: ComplexBlock[] = RAW_BLOCKS.map((raw) => {
  const worldPoints = raw.pixelPolygon.map(([px, py]) => pxToWorld(px, py));
  const xs = worldPoints.map((p) => p[0]);
  const zs = worldPoints.map((p) => p[1]);

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minZ = Math.min(...zs);
  const maxZ = Math.max(...zs);

  const centerX = (minX + maxX) / 2;
  const centerZ = (minZ + maxZ) / 2;
  const width = maxX - minX;
  const depth = maxZ - minZ;

  const colors = STATUS_COLORS[raw.status];

  const subModules: BlockSubModule[] | undefined = raw.subModules?.map((sub) => {
    const subWorldPts = sub.pixelPolygon.map(([px, py]) => pxToWorld(px, py));
    const sxs = subWorldPts.map((p) => p[0]);
    const szs = subWorldPts.map((p) => p[1]);
    const sMinX = Math.min(...sxs);
    const sMaxX = Math.max(...sxs);
    const sMinZ = Math.min(...szs);
    const sMaxZ = Math.max(...szs);

    return {
      ...sub,
      position: [(sMinX + sMaxX) / 2, sub.height3D / 2, (sMinZ + sMaxZ) / 2],
      size: [sMaxX - sMinX, sub.height3D, sMaxZ - sMinZ],
    };
  });

  return {
    ...raw,
    fillColor: colors.fill,
    borderColor: colors.border,
    wallColor: colors.wall,
    textColor: colors.text,
    position: [centerX, raw.height3D / 2, centerZ],
    size: [width, raw.height3D, depth],
    subModules,
  };
});

export const COMPLEX_METRICS = {
  nome: 'Centro Logístico Industrial Rio Claro (C.L.R.C)',
  proprietario: 'Grupo MNGT / Rio Claro Patrimonial',
  localizacao: 'Av. Cabo Basílio Zechin Júnior, 344 - Rio Claro / SP',
  acessoPrincipal: 'Rodovia Fausto Santo Mauro (SP-127)',
  areaTotalTerrenoM2: 240000,
  areaConstruidaM2: 83000,
  areaExpansaoM2: 45000,
  totalDocas: 164,
  capacidadePiso: '6 a 8 ton/m²',
  peDireitoLivre: '12 metros',
  taxaOcupacaoAtual: '78.5%',
};
