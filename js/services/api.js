/**
 * Discovery Compendium - Serviço de Consumo da API Open5e
 * Requisições assíncronas com fetch() e async/await,
 * com busca e validação de monstros por nome.
 */

import { CONFIG } from '../config.js';
import { Creature } from '../models/Creature.js';

export class ApiService {
  /**
   * Busca e valida um monstro pelo nome na API Open5e
   * Valida se a criatura existe e retorna a instância montada
   * @param {string} monsterName - Nome digitado pelo usuário
   * @returns {Promise<Creature|null>} Instância de Creature ou null se não encontrada
   */
  static async searchAndFetchMonster(monsterName) {
    const trimmed = (monsterName || '').trim();
    if (!trimmed) return null;

    console.log(`[ApiService] Consultando existência do monstro na API: "${trimmed}"`);

    let lastError = null;
    let hadSuccessfulResponse = false;

    // 1. Tentar busca exata ou aproximada na Open5e v2
    try {
      const v2Url = `${CONFIG.API.SEARCH_V2_URL}?name__icontains=${encodeURIComponent(trimmed)}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), CONFIG.API.TIMEOUT_MS);

      const res = await fetch(v2Url, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`Erro HTTP ${res.status} ao consultar Open5e v2.`);
      }

      hadSuccessfulResponse = true;
      const data = await res.json();
      if (data.results && data.results.length > 0) {
        const exact = data.results.find(m => m.name.toLowerCase() === trimmed.toLowerCase()) || data.results[0];
        console.log(`[ApiService] Monstro validado na Open5e v2: ${exact.name}`);
        return new Creature(exact);
      }
    } catch (e) {
      lastError = e;
      console.warn(`[ApiService] Erro na busca v2 por nome: ${e.message}`);
    }

    // 2. Tentar busca na Open5e v1
    try {
      const v1Url = `${CONFIG.API.SEARCH_V1_URL}?search=${encodeURIComponent(trimmed)}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), CONFIG.API.TIMEOUT_MS);

      const res = await fetch(v1Url, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`Erro HTTP ${res.status} ao consultar Open5e v1.`);
      }

      hadSuccessfulResponse = true;
      const data = await res.json();
      if (data.results && data.results.length > 0) {
        const match = data.results.find(m => m.name.toLowerCase() === trimmed.toLowerCase()) || data.results[0];
        console.log(`[ApiService] Monstro validado na Open5e v1: ${match.name}`);
        return new Creature(match);
      }
    } catch (e) {
      lastError = e;
      console.warn(`[ApiService] Erro na busca v1 por nome: ${e.message}`);
    }

    // Se nenhuma requisição obteve resposta válida da rede, propaga o erro para o try/catch da UI
    if (!hadSuccessfulResponse && lastError) {
      throw new Error(`Falha ao consultar a Open5e API: ${lastError.message}`);
    }

    // API respondeu normalmente, mas não encontrou nenhuma criatura com esse nome
    return null;
  }
}
