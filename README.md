# 📜 Discovery Compendium — Bestiário Interativo de RPG de Mesa

Aplicação web temática de RPG de fantasia medieval desenvolvida como um **bestiário interativo e progressivo**. Inspirada nos livros de monstros de D&D 5e e integrada à **Open5e API**, o usuário atua como um aventureiro e pesquisador arcano que adiciona criaturas validadas na API e desbloqueia fichas técnicas completas.

---

## 🎯 Mecânicas Principais

### 1. ➕ Adicionar Monstro Novo com Validação na API
- No topo do Compêndio, o usuário pode **digitar o nome de uma criatura** (ex: *Goblin, Skeleton, Young Red Dragon, Aboleth, Mimic, Wolf, Zombie, Orc...*).
- O sistema realiza uma requisição assíncrona (`fetch()` com `async/await`) na **Open5e API** para checar se o nome é válido:
  - **Se for validado:** importa a criatura oficial e a insere no compêndio como **BLOQUEADA**!
  - **Se não for válido:** exibe aviso informando que a criatura não existe na base de dados do SRD.

### 2. 🔒 Compêndio: Nome Visível, Restante Bloqueado
- Em cada card do compêndio, o **NOME do monstro aparece com clareza** (ex: *Aboleth*, *Goblin*, etc.).
- Todas as demais características continuam bloqueadas:
  - Tipo: `Tipo: ???`
  - Porte: `Porte: ???`
  - Alinhamento: Oculto
  - Pontos de Vida, CA, Atributos e Ações: Bloqueados sob o selo
  - Badge: `🔒 Bloqueado`
  - Botão de ação: `🔍 Investigar & Desvendar`

### 3. 🔍 Mesa de Investigação: Digitar o Porte (Tamanho)
- Na Mesa de Investigação, o nome do monstro aparece como o alvo da investigação: `Mesa de Investigação: [Nome da Criatura]`.
- O usuário precisa deduzir e informar:
  1. **Porte (Tamanho):** O usuário **digita o porte** em um campo de texto (ex: *Médio, Grande, Pequeno, Enorme, Imenso* ou em inglês *Medium, Large, Small, Huge, Gargantuan*).
  2. **Tipo:** Seleção da categoria biológica/planar (*Aberração, Fera, Dragão, Humanoide, Morto-vivo, etc.*).
  3. **Alinhamento Moral:** Seleção da índole ética (*Caótico e Mau, Leal e Bom, Neutro, Sem Alinhamento, etc.*).
- Ao acertar o porte, tipo e alinhamento, o selo é quebrado e o **Statblock completo de D&D 5e** é revelado na aba **Catalogados**!

---

## 🏛️ Aplicação dos Conceitos da Disciplina

| Conceito da Disciplina | Onde foi Aplicado | Descrição da Implementação |
| :--- | :--- | :--- |
| **Objetos Literais** | [config.js](file:///d:/Projetos/DiscoveryCompedium/js/config.js) e [app.js](file:///d:/Projetos/DiscoveryCompedium/js/app.js) | `CONFIG` armazena mapeamentos de portes, tipos, alinhamentos e constantes. `AppState` gerencia o estado reativo da aplicação (filtros, criaturas e criatura ativa). |
| **Orientação a Objetos** | [Creature.js](file:///d:/Projetos/DiscoveryCompedium/js/models/Creature.js) | Classe `Creature` com método `validateIdentification({ size, type, alignment })`, `unlock()`, cálculo de modificadores D&D e serialização. |
| **Manipulação do DOM** | [dom.js](file:///d:/Projetos/DiscoveryCompedium/js/ui/dom.js) | Renderização procedural da grade (com nomes visíveis), painel de adição de monstros, campo de digitação do porte e statblocks completos. |
| **Tratamento de Eventos** | [app.js](file:///d:/Projetos/DiscoveryCompedium/js/app.js) e [dom.js](file:///d:/Projetos/DiscoveryCompedium/js/ui/dom.js) | Submissão de novos monstros com validação, envio de palpites com `submit`, buscas com debounce, selects e atalhos de teclado. |
| **Requisições Assíncronas** | [api.js](file:///d:/Projetos/DiscoveryCompedium/js/services/api.js) | Chamadas `fetch` com `async/await` e `try/catch` para validar novos monstros digitados na Open5e API. |

---

## 🚀 Como Executar o Projeto

```bash
# Iniciar o servidor local:
npm start
# ou: node server.js
```

Abra o navegador em: [http://localhost:3000](http://localhost:3000)
