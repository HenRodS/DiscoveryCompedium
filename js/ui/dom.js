/**
 * Discovery Compendium - Manipulação Dinâmica do DOM
 * Responsável por renderizar a grade do compêndio (nomes visíveis, restante bloqueado),
 * a Mesa de Investigação (onde o usuário digita o porte), fichas técnicas completas e notificações.
 */

import { CONFIG } from '../config.js';

export class DomRenderer {
  /**
   * Renderiza a grade de criaturas no Compêndio Geral (Funcionalidade 1)
   * REGRA: O nome do monstro aparece, mas o restante das características continua bloqueado!
   * @param {HTMLElement} container
   * @param {Creature[]} creatures
   * @param {Function} onSelectCreature
   */
  static renderCompendiumGrid(container, creatures, onSelectCreature) {
    if (!container) return;
    container.innerHTML = '';

    if (creatures.length === 0) {
      container.innerHTML = `
        <div class="empty-state parchment-box">
          <div class="empty-icon">📜</div>
          <h3>Compêndio Vazio</h3>
          <p>Nenhuma criatura adicionada no momento.</p>
          <p class="empty-sub">Digite o nome de uma criatura no campo acima para validá-la na Open5e API e adicioná-la!</p>
        </div>
      `;
      return;
    }

    creatures.forEach(creature => {
      const card = document.createElement('article');
      card.className = `compendium-card ${creature.isDiscovered ? 'discovered' : 'locked'}`;
      card.setAttribute('data-id', creature.key);

      const typeIcon = creature.getTypeIcon();
      const typeDisplay = creature.getTypeDisplay();

      if (creature.isDiscovered) {
        // Card Descoberto / Catalogado
        card.innerHTML = `
          <div class="card-status-badge badge-discovered">
            <span>✨ Catalogado</span>
          </div>
          <div class="card-art-box discovered-art">
            <span class="creature-symbol">${typeIcon}</span>
          </div>
          <div class="card-info">
            <h3 class="card-name">${creature.name}</h3>
            <p class="card-meta">
              <span class="meta-tag type-tag">${typeDisplay}</span>
              <span class="meta-tag size-tag">Porte ${creature.getSizeDisplay()}</span>
              <span class="meta-tag cr-tag">ND ${creature.challengeRating}</span>
            </p>
            <p class="card-alignment">Moral: ${creature.getAlignmentDisplay()}</p>
          </div>
          <div class="card-footer">
            <button class="btn btn-secondary btn-sm w-full action-inspect" data-key="${creature.key}">
              📖 Consultar Ficha Completa
            </button>
          </div>
        `;
      } else {
        // Card Bloqueado (REGRA: Nome do monstro aparece visível, restante bloqueado!)
        card.innerHTML = `
          <div class="card-status-badge badge-locked">
            <span>🔒 Bloqueado</span>
          </div>
          <div class="card-art-box locked-art">
            <span class="mystery-seal">❓</span>
            <div class="fog-overlay"></div>
          </div>
          <div class="card-info">
            <!-- NOME DO MONSTRO APARECE CONFORME ESPECIFICADO -->
            <h3 class="card-name revealed-name">${creature.name}</h3>
            <p class="card-meta">
              <span class="meta-tag locked-tag">Tipo: ???</span>
              <span class="meta-tag locked-tag">Porte: ???</span>
              <span class="meta-tag cr-tag">Perigo: ND ${creature.challengeRating}</span>
            </p>
            <p class="card-mystery-hint">"Características ocultas pelo selo..."</p>
          </div>
          <div class="card-footer">
            <button class="btn btn-primary btn-sm w-full action-investigate" data-key="${creature.key}">
              🔍 Investigar & Desvendar
            </button>
          </div>
        `;
      }

      // Ao clicar no card ou botão
      card.addEventListener('click', () => {
        onSelectCreature(creature);
      });

      container.appendChild(card);
    });
  }

  /**
   * Renderiza a Mesa de Investigação & Descoberta (Funcionalidade 2)
   * REGRA: Ao invés de digitar o nome, o usuário tem que DIGITAR O PORTE!
   * @param {HTMLElement} container
   * @param {Creature} creature
   * @param {Function} onSubmitGuess
   * @param {Function} onBack
   */
  static renderDiscoveryDesk(container, creature, onSubmitGuess, onBack) {
    if (!container) return;

    if (!creature) {
      container.innerHTML = `
        <div class="empty-state parchment-box">
          <div class="empty-icon">🔍</div>
          <h3>Nenhuma Criatura Selecionada</h3>
          <p>O compêndio ainda não possui criaturas para investigar.</p>
          <p class="empty-sub">Volte ao Compêndio Geral e adicione um monstro validado pela Open5e API para iniciar sua investigação.</p>
          <button id="btn-back-empty-desk" class="btn btn-primary mt-2">
            ← Ir ao Compêndio Geral
          </button>
        </div>
      `;
      const btnEmptyBack = container.querySelector('#btn-back-empty-desk');
      if (btnEmptyBack) btnEmptyBack.addEventListener('click', () => onBack());
      return;
    }

    // Se já estiver descoberta, mostra o statblock completo
    if (creature.isDiscovered) {
      DomRenderer.renderStatblock(container, creature, onBack);
      return;
    }

    // Lista de tipos
    const typeOptionsHtml = Object.entries(CONFIG.CREATURE_TYPES)
      .map(([key, item]) => `<option value="${key}">${item.icon} ${item.pt} (${item.en})</option>`)
      .join('');

    // Lista de alinhamentos
    const alignOptionsHtml = Object.entries(CONFIG.ALIGNMENTS)
      .map(([key, item]) => `<option value="${key}">${item.pt} (${item.en})</option>`)
      .join('');

    // Datalist de sugestões para porte
    const sizeSuggestionsHtml = Object.entries(CONFIG.SIZES)
      .map(([k, v]) => `<option value="${v.pt}">${v.en}</option>`)
      .join('');

    container.innerHTML = `
      <div class="investigation-board">
        <!-- Cabeçalho -->
        <div class="board-header">
          <button id="btn-back-compendium" class="btn btn-outline btn-sm">
            ← Voltar ao Compêndio
          </button>
          <div class="board-title-group">
            <h2 class="board-title">Mesa de Investigação: <span class="highlight-target-name">${creature.name}</span></h2>
            <p class="board-subtitle">Identifique o Porte, Tipo e Alinhamento moral da criatura.</p>
          </div>
        </div>

        <!-- Formulário de Identificação (DIGITAR O PORTE) -->
        <div class="form-panel parchment-box investigation-form-panel">
          <h3 class="panel-section-title">🖋️ Identificação de ${creature.name}</h3>
          <p class="form-desc">
            Determine o <strong>porte físico</strong>, a <strong>natureza biológica/planar</strong> e a <strong>inclinação moral</strong> de <strong>${creature.name}</strong> para quebrar o selo e catalogá-la.
          </p>

          <form id="discovery-form" class="discovery-form" novalidate>
            
            <!-- CAMPO 1: Digitar o PORTE (Tamanho) -->
            <div class="form-group" id="group-size">
              <label for="input-creature-size">
                1. Porte / Tamanho da Criatura:
                <span class="field-feedback-icon" id="icon-feedback-size"></span>
              </label>
              <div class="input-wrapper">
                <input 
                  type="text" 
                  id="input-creature-size" 
                  list="sizes-datalist"
                  class="form-control" 
                  placeholder="Digite o porte: ex. Médio, Grande, Pequeno, Enorme, Imenso..." 
                  autocomplete="off"
                  required
                />
                <datalist id="sizes-datalist">
                  ${sizeSuggestionsHtml}
                </datalist>
              </div>
              <small class="field-hint">Dica: Tamanhos clássicos de D&D (Miúdo, Pequeno, Médio, Grande, Enorme ou Imenso / Tiny, Small, Medium, Large, Huge, Gargantuan).</small>
            </div>

            <!-- CAMPO 2: Tipo da Criatura -->
            <div class="form-group" id="group-type">
              <label for="select-creature-type">
                2. Tipo / Categoria Biológica:
                <span class="field-feedback-icon" id="icon-feedback-type"></span>
              </label>
              <select id="select-creature-type" class="form-control" required>
                <option value="" disabled selected>Selecione o tipo da criatura...</option>
                ${typeOptionsHtml}
              </select>
              <small class="field-hint">Ex: Fera, Monstruosidade, Aberração, Dragão, Morto-vivo...</small>
            </div>

            <!-- CAMPO 3: Alinhamento Moral -->
            <div class="form-group" id="group-alignment">
              <label for="select-creature-alignment">
                3. Alinhamento Moral e Ético:
                <span class="field-feedback-icon" id="icon-feedback-alignment"></span>
              </label>
              <select id="select-creature-alignment" class="form-control" required>
                <option value="" disabled selected>Selecione o alinhamento da criatura...</option>
                ${alignOptionsHtml}
              </select>
              <small class="field-hint">Ex: Caótico e Mau, Leal e Bom, Neutro, Sem Alinhamento...</small>
            </div>

            <!-- Feedback Dinâmico -->
            <div id="discovery-feedback" class="discovery-feedback hidden"></div>

            <!-- Ação de Envio -->
            <div class="form-actions">
              <button type="submit" id="btn-submit-discovery" class="btn btn-primary btn-lg w-full">
                ⚡ Validar Características & Romper Selo
              </button>
            </div>

            <div class="attempts-counter">
              <span>Tentativas registradas neste monstro: <strong>${creature.attemptsCount}</strong></span>
            </div>
          </form>
        </div>
      </div>
    `;

    // Listeners
    const form = container.querySelector('#discovery-form');
    const btnBack = container.querySelector('#btn-back-compendium');

    if (btnBack) btnBack.addEventListener('click', () => onBack());

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const guess = {
          size: container.querySelector('#input-creature-size').value,
          type: container.querySelector('#select-creature-type').value,
          alignment: container.querySelector('#select-creature-alignment').value
        };
        onSubmitGuess(creature, guess);
      });
    }
  }

  /**
   * Exibe o feedback visual na Mesa de Descoberta (acerto ou erro por campo)
   */
  static showDiscoveryResult(container, result) {
    const feedbackBox = container.querySelector('#discovery-feedback');
    const groupSize = container.querySelector('#group-size');
    const groupType = container.querySelector('#group-type');
    const groupAlign = container.querySelector('#group-alignment');

    const iconSize = container.querySelector('#icon-feedback-size');
    const iconType = container.querySelector('#icon-feedback-type');
    const iconAlign = container.querySelector('#icon-feedback-alignment');

    if (!feedbackBox) return;

    const updateFieldStatus = (group, icon, isCorrect) => {
      if (!group || !icon) return;
      group.classList.remove('status-success', 'status-error');
      if (isCorrect) {
        group.classList.add('status-success');
        icon.innerHTML = '✅ Correto';
        icon.className = 'field-feedback-icon success';
      } else {
        group.classList.add('status-error');
        icon.innerHTML = '❌ Incorreto';
        icon.className = 'field-feedback-icon error';
      }
    };

    updateFieldStatus(groupSize, iconSize, result.results.size);
    updateFieldStatus(groupType, iconType, result.results.type);
    updateFieldStatus(groupAlign, iconAlign, result.results.alignment);

    feedbackBox.classList.remove('hidden', 'feedback-success', 'feedback-error');
    if (result.isValid) {
      feedbackBox.classList.add('feedback-success');
      feedbackBox.innerHTML = `
        <div class="feedback-banner">
          <span class="feedback-icon">🎉</span>
          <div>
            <h4>SELO ROMPIDO COM SUCESSO!</h4>
            <p>${result.message}</p>
          </div>
        </div>
      `;
    } else {
      feedbackBox.classList.add('feedback-error');
      feedbackBox.innerHTML = `
        <div class="feedback-banner">
          <span class="feedback-icon">⚠️</span>
          <div>
            <h4>Tentativa Registrada</h4>
            <p>${result.message}</p>
            <p class="feedback-subtip">Verifique os campos assinalados em vermelho e tente novamente.</p>
          </div>
        </div>
      `;
    }
  }

  /**
   * Renderiza a Ficha Técnica Completa de Monstro de D&D 5e (Statblock)
   */
  static renderStatblock(container, creature, onBack) {
    if (!container) return;

    const abilities = creature.abilityScores;
    const actionsHtml = creature.actions && creature.actions.length > 0
      ? creature.actions.map(act => `
          <div class="statblock-action-item">
            <span class="action-name">${act.name}.</span>
            <span class="action-desc">${act.desc}</span>
          </div>
        `).join('')
      : '<p class="statblock-empty">Nenhuma ação catalogada nesta criatura.</p>';

    const traitsHtml = creature.traits && creature.traits.length > 0
      ? creature.traits.map(tr => `
          <div class="statblock-trait-item">
            <span class="trait-name">${tr.name}.</span>
            <span class="trait-desc">${tr.desc}</span>
          </div>
        `).join('')
      : '<p class="statblock-empty">Nenhum traço místico específico registrado.</p>';

    const speedString = Object.entries(creature.speed)
      .map(([k, v]) => `${k}: ${v} pés`)
      .join(', ');

    container.innerHTML = `
      <div class="statblock-wrapper">
        <div class="statblock-nav-bar">
          <button id="btn-back-from-sheet" class="btn btn-outline btn-sm">
            ← Voltar ao Compêndio
          </button>
          <div class="unlocked-badge-pill">
            <span>✨ Ficha Completa Desbloqueada</span>
          </div>
          <button id="btn-print-sheet" class="btn btn-secondary btn-sm">
            🖨️ Imprimir Ficha
          </button>
        </div>

        <div class="monster-statblock parchment-card">
          <div class="statblock-header">
            <h1 class="monster-name">${creature.name}</h1>
            <p class="monster-type-line">
              Porte ${creature.getSizeDisplay()}, ${creature.getTypeDisplay()}, ${creature.getAlignmentDisplay()}
            </p>
          </div>

          <div class="statblock-tapered-rule"></div>

          <div class="statblock-vital-stats">
            <div class="vital-line">
              <strong>Classe de Armadura (CA):</strong> ${creature.armorClass} ${creature.armorDetail ? `(${creature.armorDetail})` : ''}
            </div>
            <div class="vital-line">
              <strong>Pontos de Vida (PV):</strong> ${creature.hitPoints} <span class="hit-dice">(${creature.hitDice})</span>
            </div>
            <div class="vital-line">
              <strong>Deslocamento (Speed):</strong> ${speedString || '30 pés'}
            </div>
          </div>

          <div class="statblock-tapered-rule"></div>

          <div class="statblock-attributes-grid">
            ${Object.entries(CONFIG.ABILITIES).map(([key, info]) => {
              const val = abilities[key] || 10;
              const mod = creature.getAbilityModifier(val);
              return `
                <div class="ability-box">
                  <span class="ability-name">${info.abbr}</span>
                  <span class="ability-score">${val}</span>
                  <span class="ability-modifier">${mod}</span>
                </div>
              `;
            }).join('')}
          </div>

          <div class="statblock-tapered-rule"></div>

          <div class="statblock-details-block">
            <div class="detail-line">
              <strong>Idiomas:</strong> ${creature.languages}
            </div>
            <div class="detail-line">
              <strong>Sentidos:</strong> Percepção passiva ${creature.passivePerception} ${creature.darkvision ? `, Visão no Escuro ${creature.darkvision} pés` : ''}
            </div>
            <div class="detail-line">
              <strong>Nível de Desafio (ND):</strong> ${creature.challengeRating} (${creature.experiencePoints} XP)
            </div>
          </div>

          <div class="statblock-tapered-rule"></div>

          <div class="statblock-section">
            <h3 class="statblock-section-heading">Características & Habilidades</h3>
            ${traitsHtml}
          </div>

          <div class="statblock-section">
            <h3 class="statblock-section-heading">Ações de Combate</h3>
            ${actionsHtml}
          </div>

          <div class="statblock-tapered-rule"></div>

          <div class="statblock-notes-section">
            <h3 class="statblock-section-heading">📝 Diário de Campo do Aventureiro</h3>
            <p class="notes-hint">Anotações pessoais e estratégias de combate:</p>
            <textarea 
              id="creature-user-notes" 
              class="form-control notes-textarea" 
              rows="3" 
              placeholder="Ex: Fraquezas observadas, estratégias recomendadas pelo grupo..."
            >${creature.userNotes || ''}</textarea>
            <div class="notes-footer">
              <span id="notes-saved-indicator" class="notes-indicator">Anotações salvas no diário</span>
            </div>
          </div>
        </div>
      </div>
    `;

    const btnBackSheet = container.querySelector('#btn-back-from-sheet');
    const btnPrint = container.querySelector('#btn-print-sheet');
    const notesInput = container.querySelector('#creature-user-notes');
    const notesIndicator = container.querySelector('#notes-saved-indicator');

    if (btnBackSheet) btnBackSheet.addEventListener('click', () => onBack());
    if (btnPrint) btnPrint.addEventListener('click', () => window.print());

    if (notesInput) {
      notesInput.addEventListener('input', (e) => {
        creature.addNote(e.target.value);
        if (notesIndicator) notesIndicator.textContent = 'Salvando...';
        window.dispatchEvent(new CustomEvent('creature-note-changed', {
          detail: { creature }
        }));
        setTimeout(() => {
          if (notesIndicator) notesIndicator.textContent = '✓ Anotações salvas no diário';
        }, 500);
      });
    }
  }

  /**
   * Renderiza a seção Catalogados (Apenas Descobertas)
   */
  static renderEncyclopediaGrid(container, discoveredCreatures, onSelectCreature) {
    if (!container) return;
    container.innerHTML = '';

    if (discoveredCreatures.length === 0) {
      container.innerHTML = `
        <div class="empty-state parchment-box">
          <div class="empty-icon">📖</div>
          <h3>Nenhum Monstro Catalogado</h3>
          <p>Nenhuma criatura catalogada no momento.</p>
          <p class="empty-sub">Explore o Compêndio, acesse a Mesa de Investigação e identifique o porte, tipo e alinhamento dos monstros para desvendá-los!</p>
        </div>
      `;
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'encyclopedia-cards-grid';

    discoveredCreatures.forEach(creature => {
      const card = document.createElement('div');
      card.className = 'encyclopedia-card';
      card.innerHTML = `
        <div class="encyclopedia-card-top">
          <span class="encyclopedia-icon">${creature.getTypeIcon()}</span>
          <span class="encyclopedia-cr">ND ${creature.challengeRating}</span>
        </div>
        <h4 class="encyclopedia-title">${creature.name}</h4>
        <p class="encyclopedia-subtitle">Porte ${creature.getSizeDisplay()} • ${creature.getTypeDisplay()}</p>
        <div class="encyclopedia-stats-row">
          <span>❤️ ${creature.hitPoints} PV</span>
          <span>🛡️ CA ${creature.armorClass}</span>
          <span>⚡ ${creature.experiencePoints} XP</span>
        </div>
        <button class="btn btn-primary btn-sm w-full mt-2 action-view-full">
          Consultar Ficha Completa
        </button>
      `;

      card.addEventListener('click', () => onSelectCreature(creature));
      grid.appendChild(card);
    });

    container.appendChild(grid);
  }

  /**
   * Exibe mensagens Toast
   */
  static showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast-item toast-${type}`;
    
    const icons = {
      success: '✨',
      error: '⚠️',
      info: '📜',
      warning: '🔥'
    };

    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || '📜'}</span>
      <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-fadeout');
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }
}
