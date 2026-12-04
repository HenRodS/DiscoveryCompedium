/**
 * Discovery Compendium - Modelo de Criatura (POO)
 * Classe que encapsula o estado, atributos e regras de negócio de cada monstro,
 * incluindo validação de descobertas e desbloqueio de dados.
 */

import { CONFIG } from '../config.js';

export class Creature {
  /**
   * Construtor da classe Creature
   * @param {Object} rawData - Dados crus obtidos da Open5e API v2 ou v1
   */
  constructor(rawData) {
    this.key = rawData.key || rawData.slug || `creature_${Math.random().toString(36).substr(2, 9)}`;
    this.name = (rawData.name || 'Criatura Desconhecida').trim();
    
    // Tratamento de Type (pode vir como objeto { name, key } na v2 ou string na v1)
    if (rawData.type && typeof rawData.type === 'object') {
      this.type = (rawData.type.key || rawData.type.name || 'monstrosity').toLowerCase();
      this.typeName = rawData.type.name || 'Monstrosity';
    } else if (typeof rawData.type === 'string') {
      this.type = rawData.type.toLowerCase();
      this.typeName = rawData.type;
    } else {
      this.type = 'monstrosity';
      this.typeName = 'Monstrosity';
    }

    // Tratamento de Size
    if (rawData.size && typeof rawData.size === 'object') {
      this.size = (rawData.size.key || rawData.size.name || 'medium').toLowerCase();
      this.sizeName = rawData.size.name || 'Medium';
    } else if (typeof rawData.size === 'string') {
      this.size = rawData.size.toLowerCase();
      this.sizeName = rawData.size;
    } else {
      this.size = 'medium';
      this.sizeName = 'Medium';
    }

    // Alinhamento
    this.alignment = (rawData.alignment || 'unaligned').toLowerCase().trim();

    // Atributos de Combate e Desafio
    this.challengeRating = typeof rawData.challenge_rating === 'number' 
      ? rawData.challenge_rating 
      : parseFloat(rawData.challenge_rating) || 1;
    this.armorClass = rawData.armor_class || 10;
    this.armorDetail = rawData.armor_detail || '';
    this.hitPoints = rawData.hit_points || 10;
    this.hitDice = rawData.hit_dice || '2d8';
    this.experiencePoints = rawData.experience_points || this._calculateXP(this.challengeRating);

    // Velocidades
    this.speed = rawData.speed || { walk: 30 };

    // Atributos Básicos (Ability Scores)
    this.abilityScores = this._normalizeAbilityScores(rawData);

    // Perícias e Salvaguardas
    this.savingThrows = rawData.saving_throws || {};
    this.skillBonuses = rawData.skill_bonuses || {};

    // Sentidos e Idiomas
    this.languages = rawData.languages?.as_string || rawData.languages || 'Nenhum idioma registrado';
    this.darkvision = rawData.darkvision_range || null;
    this.blindsight = rawData.blindsight_range || null;
    this.passivePerception = rawData.passive_perception || 10;

    // Habilidades Especiais (Traits) e Ações de Combate
    this.traits = Array.isArray(rawData.traits) ? rawData.traits : [];
    this.actions = Array.isArray(rawData.actions) ? rawData.actions : [];

    // Estado no Bestiário
    this.isDiscovered = Boolean(rawData.isDiscovered);
    this.discoveredAt = rawData.discoveredAt || null;
    this.attemptsCount = rawData.attemptsCount || 0;
    this.userNotes = rawData.userNotes || '';
  }

  /**
   * Normaliza os valores de atributos caso venham da v1 ou v2
   * @private
   */
  _normalizeAbilityScores(raw) {
    if (raw.ability_scores && typeof raw.ability_scores === 'object') {
      return {
        strength: raw.ability_scores.strength ?? 10,
        dexterity: raw.ability_scores.dexterity ?? 10,
        constitution: raw.ability_scores.constitution ?? 10,
        intelligence: raw.ability_scores.intelligence ?? 10,
        wisdom: raw.ability_scores.wisdom ?? 10,
        charisma: raw.ability_scores.charisma ?? 10
      };
    }
    return {
      strength: raw.strength ?? 10,
      dexterity: raw.dexterity ?? 10,
      constitution: raw.constitution ?? 10,
      intelligence: raw.intelligence ?? 10,
      wisdom: raw.wisdom ?? 10,
      charisma: raw.charisma ?? 10
    };
  }

  /**
   * Calcula XP estimado por CR
   * @private
   */
  _calculateXP(cr) {
    const xpTable = {
      0: 10, 0.125: 25, 0.25: 50, 0.5: 100,
      1: 200, 2: 450, 3: 700, 4: 1100, 5: 1800,
      6: 2300, 7: 2900, 8: 3900, 9: 5000, 10: 5900,
      11: 7200, 12: 8400, 13: 10000, 14: 11500, 15: 13000
    };
    return xpTable[cr] || Math.round(cr * 1000);
  }

  /**
   * Calcula o modificador de um atributo D&D: floor((valor - 10) / 2)
   * @param {number} score
   * @returns {string} ex: "+3" ou "-1"
   */
  getAbilityModifier(score) {
    const mod = Math.floor((score - 10) / 2);
    return mod >= 0 ? `+${mod}` : `${mod}`;
  }

  /**
   * Retorna o nome formatado do Tipo traduzido ou original
   */
  getTypeDisplay() {
    const configType = CONFIG.CREATURE_TYPES[this.type];
    return configType ? configType.pt : this.typeName;
  }

  /**
   * Retorna o ícone temático do Tipo
   */
  getTypeIcon() {
    const configType = CONFIG.CREATURE_TYPES[this.type];
    return configType ? configType.icon : '🐾';
  }

  /**
   * Retorna o alinhamento formatado
   */
  getAlignmentDisplay() {
    const configAlign = CONFIG.ALIGNMENTS[this.alignment];
    return configAlign ? configAlign.pt : this.alignment;
  }

  /**
   * Retorna o tamanho formatado em português
   */
  getSizeDisplay() {
    const configSize = CONFIG.SIZES[this.size];
    return configSize ? configSize.pt : this.sizeName;
  }

  /**
   * Valida a identificação inserida pelo usuário (Funcionalidade 2)
   * Valida Porte (Tamanho), Tipo e Alinhamento
   * @param {Object} guess - { size: string, type: string, alignment: string }
   * @returns {Object} { isValid: boolean, results: { size: boolean, type: boolean, alignment: boolean }, message: string }
   */
  validateIdentification(guess) {
    this.attemptsCount += 1;

    const cleanStr = (s) => (s || '')
      .toString()
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    // 1. Validação do Porte (Tamanho / Size)
    const userGuessSize = cleanStr(guess.size);
    const actualSizeKey = cleanStr(this.size);
    const actualSizePt = cleanStr(this.getSizeDisplay());
    const actualSizeEn = cleanStr(this.sizeName);

    const sizeSynonyms = {
      'tiny': ['miudo', 'tiny'],
      'small': ['pequeno', 'small'],
      'medium': ['medio', 'medium'],
      'large': ['grande', 'large'],
      'huge': ['enorme', 'huge'],
      'gargantuan': ['imenso', 'gargantuan', 'gigantesco']
    };

    const acceptedSizes = sizeSynonyms[this.size] || [actualSizeKey, actualSizePt, actualSizeEn];
    const isSizeCorrect = acceptedSizes.some(s => s === userGuessSize) || 
      userGuessSize === actualSizeKey || 
      userGuessSize === actualSizePt || 
      userGuessSize === actualSizeEn;

    // 2. Validação do Tipo
    const userGuessType = cleanStr(guess.type);
    const actualTypeKey = cleanStr(this.type);
    const actualTypePt = cleanStr(this.getTypeDisplay());
    const isTypeCorrect = userGuessType === actualTypeKey || 
      userGuessType === actualTypePt || 
      userGuessType === cleanStr(this.typeName);

    // 3. Validação do Alinhamento
    const userGuessAlign = cleanStr(guess.alignment);
    const actualAlignKey = cleanStr(this.alignment);
    const actualAlignPt = cleanStr(this.getAlignmentDisplay());
    const isAlignmentCorrect = userGuessAlign === actualAlignKey || 
      userGuessAlign === actualAlignPt ||
      (actualAlignKey === 'unaligned' && (userGuessAlign === 'sem alinhamento' || userGuessAlign === 'unaligned')) ||
      (actualAlignPt.includes(userGuessAlign) && userGuessAlign.length >= 4);

    const allCorrect = isSizeCorrect && isTypeCorrect && isAlignmentCorrect;

    if (allCorrect) {
      this.unlock();
    }

    return {
      isValid: allCorrect,
      results: {
        size: isSizeCorrect,
        type: isTypeCorrect,
        alignment: isAlignmentCorrect
      },
      message: allCorrect
        ? `Parabéns, explorador! Você deduziu corretamente o porte, tipo e alinhamento de ${this.name}! As demais informações foram desbloqueadas!`
        : `Identificação incompleta ou imprecisa. Algumas características assinaladas divergem da criatura.`
    };
  }

  /**
   * Desbloqueia as informações completas da criatura
   */
  unlock() {
    this.isDiscovered = true;
    this.discoveredAt = new Date().toISOString();
    return this;
  }

  /**
   * Adiciona anotação do usuário no diário de campo desta criatura
   * @param {string} text
   */
  addNote(text) {
    this.userNotes = (text || '').trim();
  }

  /**
   * Serializa todos os dados da criatura para salvar no LocalStorage
   * @returns {Object}
   */
  serialize() {
    return {
      key: this.key,
      name: this.name,
      type: this.type,
      typeName: this.typeName,
      size: this.size,
      sizeName: this.sizeName,
      alignment: this.alignment,
      challenge_rating: this.challengeRating,
      armor_class: this.armorClass,
      armor_detail: this.armorDetail,
      hit_points: this.hitPoints,
      hit_dice: this.hitDice,
      experience_points: this.experiencePoints,
      speed: this.speed,
      ability_scores: this.abilityScores,
      saving_throws: this.savingThrows,
      skill_bonuses: this.skillBonuses,
      languages: { as_string: this.languages },
      darkvision_range: this.darkvision,
      blindsight_range: this.blindsight,
      passive_perception: this.passivePerception,
      traits: this.traits,
      actions: this.actions,
      isDiscovered: this.isDiscovered,
      discoveredAt: this.discoveredAt,
      attemptsCount: this.attemptsCount,
      userNotes: this.userNotes
    };
  }

  /**
   * Cria uma nova instância de Creature a partir de dados serializados
   * @param {Object} data
   * @returns {Creature}
   */
  static fromSerialized(data) {
    return new Creature(data);
  }
}
