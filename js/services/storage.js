/**
 * Discovery Compendium - Serviço de Armazenamento Local (LocalStorage)
 * Gerencia a persistência da lista de criaturas do compêndio.
 */

import { Creature } from '../models/Creature.js';

export class StorageService {
  static STORAGE_KEY = 'discovery_compendium_creatures_data_v3';

  /**
   * Salva a lista completa de criaturas do compêndio
   * @param {Creature[]} creatures
   */
  static saveCompendiumCreatures(creatures) {
    try {
      if (!Array.isArray(creatures)) return;
      const serialized = creatures.map(c => typeof c.serialize === 'function' ? c.serialize() : c);
      localStorage.setItem(StorageService.STORAGE_KEY, JSON.stringify(serialized));
    } catch (e) {
      console.error('[StorageService] Erro ao salvar compêndio:', e);
    }
  }

  /**
   * Carrega a lista completa de criaturas salvas no compêndio
   * @returns {Creature[]|null}
   */
  static loadCompendiumCreatures() {
    try {
      const raw = localStorage.getItem(StorageService.STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) return null;
      return parsed.map(item => Creature.fromSerialized(item));
    } catch (e) {
      console.error('[StorageService] Erro ao carregar criaturas do compêndio:', e);
      return null;
    }
  }

  /**
   * Salva ou atualiza uma criatura específica no compêndio salvo
   * @param {Creature} creature
   */
  static saveCreature(creature) {
    try {
      const all = StorageService.loadCompendiumCreatures() || [];
      const index = all.findIndex(c => c.key === creature.key);
      if (index >= 0) {
        all[index] = creature;
      } else {
        all.unshift(creature);
      }
      StorageService.saveCompendiumCreatures(all);
    } catch (e) {
      console.error('[StorageService] Erro ao salvar criatura:', e);
    }
  }

  /**
   * Reseta todo o compêndio
   */
  static resetAll() {
    try {
      localStorage.removeItem(StorageService.STORAGE_KEY);
      return true;
    } catch (e) {
      console.error('[StorageService] Erro ao resetar dados:', e);
      return false;
    }
  }
}
