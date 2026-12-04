/**
 * Discovery Compendium - Configurações e Mapeamentos
 * Uso de Objeto Literal para armazenar configurações do sistema
 */

export const CONFIG = {
  // Endpoints da API Open5e
  API: {
    SEARCH_V2_URL: 'https://api.open5e.com/v2/creatures/',
    SEARCH_V1_URL: 'https://api.open5e.com/v1/monsters/',
    TIMEOUT_MS: 10000
  },

  // Chaves para persistência no LocalStorage
  STORAGE_KEYS: {
    NOTES: 'discovery_compendium_notes_v1'
  },

  // Tipos clássicos de criaturas de D&D 5e e suas traduções / ícones
  CREATURE_TYPES: {
    aberration: { en: 'Aberration', pt: 'Aberração', icon: '👁️', color: '#9c27b0' },
    beast: { en: 'Beast', pt: 'Fera', icon: '🐺', color: '#4caf50' },
    celestial: { en: 'Celestial', pt: 'Celestial', icon: '✨', color: '#ffeb3b' },
    construct: { en: 'Construct', pt: 'Constructo', icon: '⚙️', color: '#795548' },
    dragon: { en: 'Dragon', pt: 'Dragão', icon: '🐉', color: '#f44336' },
    elemental: { en: 'Elemental', pt: 'Elemental', icon: '🔥', color: '#ff9800' },
    fey: { en: 'Fey', pt: 'Fada', icon: '🌸', color: '#e91e63' },
    fiend: { en: 'Fiend', pt: 'Corruptor', icon: '😈', color: '#d32f2f' },
    giant: { en: 'Giant', pt: 'Gigante', icon: '🗿', color: '#607d8b' },
    humanoid: { en: 'Humanoid', pt: 'Humanoide', icon: '🛡️', color: '#3f51b5' },
    monstrosity: { en: 'Monstrosity', pt: 'Monstruosidade', icon: '🦂', color: '#673ab7' },
    ooze: { en: 'Ooze', pt: 'Gosma', icon: '🧪', color: '#8bc34a' },
    plant: { en: 'Plant', pt: 'Planta', icon: '🌿', color: '#2e7d32' },
    undead: { en: 'Undead', pt: 'Morto-vivo', icon: '💀', color: '#424242' }
  },

  // Alinhamentos morais clássicos do RPG
  ALIGNMENTS: {
    'lawful good': { en: 'Lawful Good', pt: 'Leal e Bom', short: 'LG' },
    'neutral good': { en: 'Neutral Good', pt: 'Neutro e Bom', short: 'NG' },
    'chaotic good': { en: 'Chaotic Good', pt: 'Caótico e Bom', short: 'CG' },
    'lawful neutral': { en: 'Lawful Neutral', pt: 'Leal e Neutro', short: 'LN' },
    'neutral': { en: 'Neutral', pt: 'Neutro', short: 'N' },
    'true neutral': { en: 'True Neutral', pt: 'Neutro Verdadeiro', short: 'TN' },
    'chaotic neutral': { en: 'Chaotic Neutral', pt: 'Caótico e Neutro', short: 'CN' },
    'lawful evil': { en: 'Lawful Evil', pt: 'Leal e Mau', short: 'LE' },
    'neutral evil': { en: 'Neutral Evil', pt: 'Neutro e Mau', short: 'NE' },
    'chaotic evil': { en: 'Chaotic Evil', pt: 'Caótico e Mau', short: 'CE' },
    'unaligned': { en: 'Unaligned', pt: 'Sem Alinhamento', short: 'U' },
    'any alignment': { en: 'Any Alignment', pt: 'Qualquer Alinhamento', short: 'ANY' }
  },

  // Tamanhos de criaturas
  SIZES: {
    tiny: { en: 'Tiny', pt: 'Miúdo' },
    small: { en: 'Small', pt: 'Pequeno' },
    medium: { en: 'Medium', pt: 'Médio' },
    large: { en: 'Large', pt: 'Grande' },
    huge: { en: 'Huge', pt: 'Enorme' },
    gargantuan: { en: 'Gargantuan', pt: 'Imenso' }
  },

  // Atributos de D&D
  ABILITIES: {
    strength: { name: 'Força', abbr: 'FOR', en: 'STR' },
    dexterity: { name: 'Destreza', abbr: 'DES', en: 'DEX' },
    constitution: { name: 'Constituição', abbr: 'CON', en: 'CON' },
    intelligence: { name: 'Inteligência', abbr: 'INT', en: 'INT' },
    wisdom: { name: 'Sabedoria', abbr: 'SAB', en: 'WIS' },
    charisma: { name: 'Carisma', abbr: 'CAR', en: 'CHA' }
  }
};
