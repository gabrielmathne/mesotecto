// Traducao dos nomes de local do USGS para portugues.
// Formatos comuns do USGS:
//   "85 km E of Hachinohe, Japan"   -> "85 km a L de Hachinohe, Japão"
//   "Tonga Islands region"          -> "região das Ilhas Tonga"
//   "western Turkey"                -> "oeste da Turquia"
// Nomes que nao estao no dicionario sao mantidos como vieram.

const DIRECOES: Record<string, string> = {
  N: 'N', NNE: 'NNE', NE: 'NE', ENE: 'ENE', E: 'L', ESE: 'ESE', SE: 'SE', SSE: 'SSE',
  S: 'S', SSW: 'SSO', SW: 'SO', WSW: 'OSO', W: 'O', WNW: 'ONO', NW: 'NO', NNW: 'NNO',
};

/** Paises, estados e areas. Valor = [nome, artigo usado em "de/da/do"] */
const LUGARES: Record<string, [string, '' | 'a' | 'o' | 'as' | 'os']> = {
  Afghanistan: ['Afeganistão', 'o'], Alaska: ['Alasca', 'o'], Albania: ['Albânia', 'a'],
  Algeria: ['Argélia', 'a'], Argentina: ['Argentina', 'a'], Armenia: ['Armênia', 'a'],
  Australia: ['Austrália', 'a'], Azerbaijan: ['Azerbaijão', 'o'], Bolivia: ['Bolívia', 'a'],
  Brazil: ['Brasil', 'o'], Bulgaria: ['Bulgária', 'a'], CA: ['Califórnia', 'a'],
  California: ['Califórnia', 'a'], Canada: ['Canadá', 'o'], Chile: ['Chile', 'o'],
  China: ['China', 'a'], Colombia: ['Colômbia', 'a'], 'Costa Rica': ['Costa Rica', 'a'],
  Croatia: ['Croácia', 'a'], Cuba: ['Cuba', ''], Cyprus: ['Chipre', ''],
  'Dominican Republic': ['República Dominicana', 'a'], Ecuador: ['Equador', 'o'],
  Egypt: ['Egito', 'o'], 'El Salvador': ['El Salvador', ''], Ethiopia: ['Etiópia', 'a'],
  Fiji: ['Fiji', ''], France: ['França', 'a'], Georgia: ['Geórgia', 'a'], Greece: ['Grécia', 'a'],
  Guam: ['Guam', ''], Guatemala: ['Guatemala', 'a'], Haiti: ['Haiti', 'o'], Hawaii: ['Havaí', 'o'],
  Honduras: ['Honduras', ''], Iceland: ['Islândia', 'a'], Idaho: ['Idaho', ''], India: ['Índia', 'a'],
  Indonesia: ['Indonésia', 'a'], Iran: ['Irã', 'o'], Iraq: ['Iraque', 'o'], Italy: ['Itália', 'a'],
  Jamaica: ['Jamaica', 'a'], Japan: ['Japão', 'o'], Kazakhstan: ['Cazaquistão', 'o'],
  Kyrgyzstan: ['Quirguistão', 'o'], Mexico: ['México', 'o'], Montana: ['Montana', ''],
  Morocco: ['Marrocos', ''], Myanmar: ['Mianmar', ''], Nepal: ['Nepal', 'o'], Nevada: ['Nevada', ''],
  'New Zealand': ['Nova Zelândia', 'a'], Nicaragua: ['Nicarágua', 'a'], Oklahoma: ['Oklahoma', ''],
  Oregon: ['Oregon', ''], Pakistan: ['Paquistão', 'o'], Panama: ['Panamá', 'o'],
  'Papua New Guinea': ['Papua-Nova Guiné', 'a'], Peru: ['Peru', 'o'], Philippines: ['Filipinas', 'as'],
  Portugal: ['Portugal', ''], 'Puerto Rico': ['Porto Rico', ''], Romania: ['Romênia', 'a'],
  Russia: ['Rússia', 'a'], Samoa: ['Samoa', ''], 'Solomon Islands': ['Ilhas Salomão', 'as'],
  'South Africa': ['África do Sul', 'a'], Spain: ['Espanha', 'a'], Taiwan: ['Taiwan', ''],
  Tajikistan: ['Tadjiquistão', 'o'], Texas: ['Texas', 'o'], Tonga: ['Tonga', ''],
  Turkey: ['Turquia', 'a'], 'Türkiye': ['Turquia', 'a'], Utah: ['Utah', ''],
  Vanuatu: ['Vanuatu', ''], Venezuela: ['Venezuela', 'a'], 'Virgin Islands': ['Ilhas Virgens', 'as'],
  Washington: ['Washington', ''], Wyoming: ['Wyoming', ''],
};

/** Nomes compostos e regioes oceanicas que o USGS usa com frequencia. */
const FRASES: Record<string, string> = {
  'Mid-Atlantic Ridge': 'Dorsal Mesoatlântica',
  'Central Mid-Atlantic Ridge': 'Dorsal Mesoatlântica central',
  'Northern Mid-Atlantic Ridge': 'Dorsal Mesoatlântica norte',
  'Southern Mid-Atlantic Ridge': 'Dorsal Mesoatlântica sul',
  'East Pacific Rise': 'Dorsal do Pacífico Oriental',
  'Banda Sea': 'Mar de Banda',
  'Molucca Sea': 'Mar das Molucas',
  'Philippine Islands region': 'região das Filipinas',
  'Kuril Islands': 'Ilhas Curilas',
  'Aleutian Islands': 'Ilhas Aleutas',
  'Andreanof Islands, Aleutian Islands, Alaska': 'Ilhas Andreanof, Ilhas Aleutas, Alasca',
  'Fox Islands, Aleutian Islands, Alaska': 'Ilhas Fox, Ilhas Aleutas, Alasca',
  'South Sandwich Islands region': 'região das Ilhas Sandwich do Sul',
  'Tonga Islands region': 'região das Ilhas Tonga',
  'Kermadec Islands region': 'região das Ilhas Kermadec',
  'Island of Hawaii, Hawaii': 'Ilha do Havaí, Havaí',
  'Puerto Rico region': 'região de Porto Rico',
  'Easter Island region': 'região da Ilha de Páscoa',
  'Easter Island': 'Ilha de Páscoa',
  'Reykjanes Ridge': 'Dorsal de Reykjanes',
  'Owen Fracture Zone region': 'região da Zona de Fratura de Owen',
  'Southwest Indian Ridge': 'Dorsal do Sudoeste da Índia',
  'Central Alaska': 'Alasca central',
  'Southern Alaska': 'sul do Alasca',
  'Central Italy': 'Itália central',
  'Northern Italy': 'norte da Itália',
  'Southern Italy': 'sul da Itália',
};

const POSICAO: Record<string, string> = {
  central: 'centro', northern: 'norte', southern: 'sul', eastern: 'leste', western: 'oeste',
  northeastern: 'nordeste', northwestern: 'noroeste', southeastern: 'sudeste', southwestern: 'sudoeste',
};

const LADOS: Record<string, string> = { east: 'leste', west: 'oeste', north: 'norte', south: 'sul' };

const CONTRACAO:Record<string, string> = { a: 'da', o: 'do', as: 'das', os: 'dos', '': 'de' };

/** Traduz um nome isolado (pais, estado ou frase conhecida). */
function traduzirNome(nome: string): string {
  const n = nome.trim();
  if (FRASES[n]) return FRASES[n];
  if (LUGARES[n]) return LUGARES[n][0];
  // "near the coast of X" / "off the coast of X"
  let m = n.match(/^(near|off) the (east |west |north |south )?coast of (.+)$/i);
  if (m) {
    const lado = m[2] ? LADOS[m[2].trim().toLowerCase()] : '';
    const prefixo = m[1].toLowerCase() === 'near' ? 'próximo à costa' : 'ao largo da costa';
    return `${prefixo}${lado ? ` ${lado}` : ''} ${deLugar(m[3])}`;
  }
  // "western Turkey", "central Peru"
  m = n.match(/^(central|northern|southern|eastern|western|northeastern|northwestern|southeastern|southwestern) (.+)$/i);
  if (m) return `${POSICAO[m[1].toLowerCase()]} ${deLugar(m[2])}`;
  // "west of Macquarie Island"
  m = n.match(/^(north|south|east|west|northeast|northwest|southeast|southwest) of (?:the )?(.+)$/i);
  if (m) {
    const ponto: Record<string, string> = {
      north: 'ao norte', south: 'ao sul', east: 'a leste', west: 'a oeste',
      northeast: 'a nordeste', northwest: 'a noroeste', southeast: 'a sudeste', southwest: 'a sudoeste',
    };
    return `${ponto[m[1].toLowerCase()]} ${deLugar(m[2])}`;
  }
  // "Fiji region"
  m = n.match(/^(.+) region$/i);
  if (m) return `região ${deLugar(m[1])}`;
  // "Xyz Islands"
  m = n.match(/^(.+) Islands$/);
  if (m) return `Ilhas ${m[1]}`;
  // "Macquarie Island"
  m = n.match(/^(.+) Island$/);
  if (m) return `Ilha ${m[1]}`;
  return n;
}

/** "Turkey" -> "da Turquia"; "Chile" -> "do Chile"; "Xyz" -> "de Xyz" */
function deLugar(nome: string): string {
  const info = LUGARES[nome.trim()];
  if (info) return `${CONTRACAO[info[1]]} ${info[0]}`;
  const traduzido = traduzirNome(nome);
  // "Ilhas Fiji" -> "das Ilhas Fiji"; "Ilha Macquarie" / "região ..." -> "da ..."
  if (traduzido.startsWith('Ilhas ')) return `das ${traduzido}`;
  if (/^(Ilha|região) /.test(traduzido)) return `da ${traduzido}`;
  return `de ${traduzido}`;
}

export function traduzirLocal(local: string | null | undefined): string {
  if (!local) return 'Local desconhecido';
  if (FRASES[local]) return FRASES[local];

  // "85 km E of Hachinohe, Japan"
  const m = local.match(/^(\d+(?:\.\d+)?) km ([NSEW]{1,3}) of (.+)$/);
  if (m) {
    const [, km, dir, resto] = m;
    const partes = resto.split(', ');
    const cidade = partes.shift()!;
    const sufixo = partes.length ? `, ${partes.map(traduzirNome).join(', ')}` : '';
    return `${km} km a ${DIRECOES[dir] ?? dir} de ${cidade}${sufixo}`;
  }

  return local.split(', ').map(traduzirNome).join(', ');
}
