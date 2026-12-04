/**
 * Discovery Compendium - Aplicação Principal
 * Integração completa:
 * - Adicionar monstros via Open5e API (bloqueados no compêndio)
 * - Compêndio com nome visível e características bloqueadas
 * - Mesa de investigação onde o usuário digita o porte, tipo e alinhamento
 * - Fichas completas e persistência no LocalStorage
 */

import { CONFIG } from './config.js';
import { ApiService } from './services/api.js';
import { StorageService } from './services/storage.js';
import { DomRenderer } from './ui/dom.js';

/**
 * Objeto Literal que controla o estado global da aplicação
 */
const AppState = {
  creatures: [],
  selectedCreature: null,
  activeTab: 'compendium', // 'compendium' | 'investigation' | 'encyclopedia'
  
  filters: {
    search: '',
    type: 'all',
    status: 'all',
    sortBy: 'cr-asc'
  },

  isLoading: false
};

/**
 * Filtra e ordena a lista de criaturas
 */
function getFilteredCreatures() {
  let list = [...AppState.creatures];

  if (AppState.filters.status === 'locked') {
    list = list.filter(c => !c.isDiscovered);
  } else if (AppState.filters.status === 'discovered') {
    list = list.filter(c => c.isDiscovered);
  }

  if (AppState.filters.type !== 'all') {
    list = list.filter(c => c.type === AppState.filters.type);
  }

  if (AppState.filters.search.trim()) {
    const query = AppState.filters.search.trim().toLowerCase();
    list = list.filter(c => {
      return c.name.toLowerCase().includes(query) || 
        c.getTypeDisplay().toLowerCase().includes(query) ||
        c.getSizeDisplay().toLowerCase().includes(query);
    });
  }

  list.sort((a, b) => {
    if (AppState.filters.sortBy === 'cr-asc') return a.challengeRating - b.challengeRating;
    if (AppState.filters.sortBy === 'cr-desc') return b.challengeRating - a.challengeRating;
    if (AppState.filters.sortBy === 'name-asc') return a.name.localeCompare(b.name);
    return 0;
  });

  return list;
}

/**
 * Renderiza a visualização atual de acordo com a aba ativa
 */
function renderCurrentTab() {
  const compendiumSection = document.getElementById('section-compendium');
  const investigationSection = document.getElementById('section-investigation');
  const encyclopediaSection = document.getElementById('section-encyclopedia');

  // Visibilidade das abas
  if (compendiumSection) compendiumSection.classList.toggle('hidden', AppState.activeTab !== 'compendium');
  if (investigationSection) investigationSection.classList.toggle('hidden', AppState.activeTab !== 'investigation');
  if (encyclopediaSection) encyclopediaSection.classList.toggle('hidden', AppState.activeTab !== 'encyclopedia');

  // Destaque nos botões de navegação
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === AppState.activeTab);
  });

  if (AppState.activeTab === 'compendium') {
    const gridContainer = document.getElementById('compendium-grid');
    const filtered = getFilteredCreatures();
    DomRenderer.renderCompendiumGrid(gridContainer, filtered, handleSelectCreature);
  } else if (AppState.activeTab === 'investigation') {
    const boardContainer = document.getElementById('investigation-container');
    if (!AppState.selectedCreature) {
      const firstLocked = AppState.creatures.find(c => !c.isDiscovered);
      AppState.selectedCreature = firstLocked || AppState.creatures[0] || null;
    }
    DomRenderer.renderDiscoveryDesk(
      boardContainer,
      AppState.selectedCreature,
      handleDiscoverySubmit,
      () => switchTab('compendium')
    );
  } else if (AppState.activeTab === 'encyclopedia') {
    const encContainer = document.getElementById('encyclopedia-container');
    const discovered = AppState.creatures.filter(c => c.isDiscovered);
    DomRenderer.renderEncyclopediaGrid(encContainer, discovered, (creature) => {
      AppState.selectedCreature = creature;
      switchTab('investigation');
    });
  }
}

/**
 * Alterna a aba ativa
 */
function switchTab(tabName) {
  AppState.activeTab = tabName;
  renderCurrentTab();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Seleciona criatura para investigar ou consultar ficha
 */
function handleSelectCreature(creature) {
  AppState.selectedCreature = creature;
  switchTab('investigation');
}

/**
 * Submissão do formulário de identificação (Mesa de Investigação)
 * Valida Porte (Tamanho digitado), Tipo e Alinhamento
 */
function handleDiscoverySubmit(creature, guess) {
  const result = creature.validateIdentification(guess);

  // Salva no LocalStorage
  StorageService.saveCreature(creature);

  const boardContainer = document.getElementById('investigation-container');
  DomRenderer.showDiscoveryResult(boardContainer, result);

  if (result.isValid) {
    DomRenderer.showToast(`✨ ${creature.name} catalogado com sucesso!`, 'success');

    // Abre a ficha completa após transição
    setTimeout(() => {
      DomRenderer.renderStatblock(boardContainer, creature, () => switchTab('compendium'));
    }, 1400);
  } else {
    DomRenderer.showToast('Algumas características ainda não coincidem com este monstro.', 'error');
  }
}

/**
 * Adiciona um novo monstro digitando seu nome com validação na Open5e API
 * Se for validado, adiciona ao compêndio como BLOQUEADO!
 */
async function handleAddNewMonster(monsterName) {
  const feedback = document.getElementById('add-monster-feedback');
  const btnSubmit = document.getElementById('btn-submit-add-monster');
  const input = document.getElementById('input-add-monster-name');
  const loadingIndicator = document.getElementById('loading-indicator');

  const trimmedName = (monsterName || '').trim();
  if (!trimmedName) return;

  try {
    AppState.isLoading = true;
    if (loadingIndicator) loadingIndicator.classList.remove('hidden');
    if (btnSubmit) {
      btnSubmit.disabled = true;
      btnSubmit.textContent = '⏳ Validando na Open5e API...';
    }
    if (feedback) {
      feedback.className = 'add-monster-feedback info';
      feedback.classList.remove('hidden');
      feedback.textContent = `Consultando a Open5e API para validar "${trimmedName}"...`;
    }

    // Requisição assíncrona com fetch() e async/await
    const creature = await ApiService.searchAndFetchMonster(trimmedName);

    if (creature) {
      // Verifica se o monstro já existe no compêndio
      const alreadyExists = AppState.creatures.some(
        c => c.name.toLowerCase() === creature.name.toLowerCase()
      );

      if (alreadyExists) {
        if (feedback) {
          feedback.className = 'add-monster-feedback warning';
          feedback.innerHTML = `⚠️ O monstro <strong>${creature.name}</strong> já está presente no seu compêndio!`;
        }
        DomRenderer.showToast(`O monstro "${creature.name}" já está no compêndio.`, 'warning');
      } else {
        // Assegura que o monstro entra BLOQUEADO para o jogador desvendar!
        creature.isDiscovered = false;
        creature.discoveredAt = null;

        AppState.creatures.unshift(creature); // Insere no topo da lista
        StorageService.saveCompendiumCreatures(AppState.creatures);

        if (feedback) {
          feedback.className = 'add-monster-feedback success';
          feedback.innerHTML = `✨ <strong>Monstro Validado com Sucesso!</strong> "${creature.name}" foi adicionado ao compêndio como <strong>bloqueado</strong>. Você já pode investigá-lo na lista abaixo!`;
        }
        if (input) input.value = '';

        DomRenderer.showToast(`✨ "${creature.name}" validado e adicionado ao compêndio bloqueado!`, 'success');

        // Atualiza a grade do compêndio imediatamente
        const gridContainer = document.getElementById('compendium-grid');
        DomRenderer.renderCompendiumGrid(gridContainer, getFilteredCreatures(), handleSelectCreature);
      }
    } else {
      // Nome não encontrado na API
      if (feedback) {
        feedback.className = 'add-monster-feedback error';
        feedback.innerHTML = `❌ <strong>Criatura não encontrada:</strong> Não localizamos "${trimmedName}" nos registros da Open5e API. Verifique a grafia em inglês (ex: Goblin, Skeleton, Young Red Dragon, Aboleth, Mimic, Wolf, Zombie, Orc...).`;
      }
      DomRenderer.showToast(`Criatura "${trimmedName}" não encontrada na API.`, 'error');
    }

  } catch (error) {
    console.error('[App] Erro na validação de monstro:', error);
    if (feedback) {
      feedback.className = 'add-monster-feedback error';
      feedback.classList.remove('hidden');
      feedback.textContent = `Erro na requisição: ${error.message}`;
    }
    DomRenderer.showToast(`Erro ao consultar a API: ${error.message}`, 'error');
  } finally {
    AppState.isLoading = false;
    if (loadingIndicator) loadingIndicator.classList.add('hidden');
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.textContent = '⚡ Validar na API & Adicionar Bloqueado';
    }
  }
}

/**
 * Carrega apenas as criaturas já salvas no LocalStorage (inicia vazio)
 */
function loadCompendiumData() {
  const savedCreatures = StorageService.loadCompendiumCreatures();
  AppState.creatures = Array.isArray(savedCreatures) ? savedCreatures : [];
  renderCurrentTab();
}

/**
 * Configuração dos Event Listeners globais
 */
function setupEventListeners() {
  // 1. Formulário de Adicionar Novo Monstro (Validação na API)
  const formAddMonster = document.getElementById('form-add-monster');
  if (formAddMonster) {
    formAddMonster.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('input-add-monster-name');
      if (input && input.value.trim()) {
        handleAddNewMonster(input.value.trim());
      }
    });
  }

  // 2. Navegação de Abas
  document.querySelectorAll('.nav-tab').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      switchTab(tabBtn.dataset.tab);
    });
  });

  // 3. Busca e Filtros
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        AppState.filters.search = e.target.value;
        if (AppState.activeTab === 'compendium') {
          renderCurrentTab();
        }
      }, 250);
    });
  }

  const filterTypeSelect = document.getElementById('filter-type');
  if (filterTypeSelect) {
    Object.entries(CONFIG.CREATURE_TYPES).forEach(([key, item]) => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = `${item.icon} ${item.pt}`;
      filterTypeSelect.appendChild(opt);
    });

    filterTypeSelect.addEventListener('change', (e) => {
      AppState.filters.type = e.target.value;
      renderCurrentTab();
    });
  }

  const filterStatusSelect = document.getElementById('filter-status');
  if (filterStatusSelect) {
    filterStatusSelect.addEventListener('change', (e) => {
      AppState.filters.status = e.target.value;
      renderCurrentTab();
    });
  }

  const sortSelect = document.getElementById('sort-by');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      AppState.filters.sortBy = e.target.value;
      renderCurrentTab();
    });
  }

  // 4. Reset do Compêndio
  const btnReset = document.getElementById('btn-reset-compendium');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      const confirmed = window.confirm(
        'Tem certeza de que deseja resetar todo o compêndio? Todas as criaturas adicionadas serão removidas.'
      );
      if (confirmed) {
        StorageService.resetAll();
        AppState.creatures = [];
        AppState.selectedCreature = null;
        switchTab('compendium');
        DomRenderer.showToast('Compêndio resetado com sucesso!', 'info');
      }
    });
  }

  // 5. Evento customizado para salvar anotações
  window.addEventListener('creature-note-changed', (e) => {
    const creature = e.detail?.creature;
    if (creature) {
      StorageService.saveCreature(creature);
    }
  });

  // 6. Atalho ESC
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && AppState.activeTab !== 'compendium') {
      switchTab('compendium');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  console.log('[App] Discovery Compendium inicializado.');
  setupEventListeners();
  loadCompendiumData();
});
