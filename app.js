(() => {
  'use strict';

  const STORAGE_KEY = 'miamplan_pwa_state_v1';

  const UNITS = [
    'g',
    'kg',
    'ml',
    'L',
    'pièce(s)',
    'c. à soupe',
    'c. à café',
    'pincée',
    'tranche(s)',
    'boîte(s)'
  ];

  const AISLES = [
    'Fruits & Légumes',
    'Viandes & Poissons',
    'Frais & Crèmerie',
    'Épicerie',
    'Surgelés',
    'Autre'
  ];

  const AISLE_ICONS = {
    'Fruits & Légumes': '🥦',
    'Viandes & Poissons': '🥩',
    'Frais & Crèmerie': '🧀',
    'Épicerie': '🥫',
    'Surgelés': '❄️',
    'Autre': '🧺'
  };

  const CATEGORIES = [
    'Viande',
    'Poisson',
    'Végétarien',
    'Pâtes & Riz',
    'Salade / Léger',
    'Plat mijoté',
    'Autre'
  ];

  const DAYS = [
    { key: 'lundi', label: 'Lundi' },
    { key: 'mardi', label: 'Mardi' },
    { key: 'mercredi', label: 'Mercredi' },
    { key: 'jeudi', label: 'Jeudi' },
    { key: 'vendredi', label: 'Vendredi' },
    { key: 'samedi', label: 'Samedi' },
    { key: 'dimanche', label: 'Dimanche' }
  ];

  // Crisp Lucide-style inline SVGs
  const ICONS = {
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>',
    rotateCcw: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>'
  };

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createEmptyPlan() {
    const plan = {};
    DAYS.forEach((d) => {
      plan[d.key] = { midi: null, soir: null };
    });
    return plan;
  }

  function getDemoRecipes() {
    return [
      {
        id: 'rec_demo_1',
        name: 'Poulet curry & riz basmati',
        category: 'Viande',
        prepTime: 25,
        servings: 2,
        notes: 'Faire revenir l\'oignon et l\'ail dans l\'huile d\'olive, ajouter le poulet en dés et le curry, puis déglacer au lait de coco. Laisser mijoter 12 min pendant la cuisson du riz.',
        ingredients: [
          { id: 'ing_1a', name: 'Blanc de poulet', quantity: 300, unit: 'g', aisle: 'Viandes & Poissons' },
          { id: 'ing_1b', name: 'Riz basmati', quantity: 160, unit: 'g', aisle: 'Épicerie' },
          { id: 'ing_1c', name: 'Lait de coco', quantity: 200, unit: 'ml', aisle: 'Épicerie' },
          { id: 'ing_1d', name: 'Oignon', quantity: 1, unit: 'pièce(s)', aisle: 'Fruits & Légumes' },
          { id: 'ing_1e', name: 'Gousse d\'ail', quantity: 2, unit: 'pièce(s)', aisle: 'Fruits & Légumes' },
          { id: 'ing_1f', name: 'Curry en poudre', quantity: 2, unit: 'c. à café', aisle: 'Épicerie' },
          { id: 'ing_1g', name: 'Huile d\'olive', quantity: 1, unit: 'c. à soupe', aisle: 'Épicerie' }
        ]
      },
      {
        id: 'rec_demo_2',
        name: 'Tagliatelles saumon & épinards',
        category: 'Poisson',
        prepTime: 20,
        servings: 2,
        notes: 'Cuire les pâtes al dente. Poêler le saumon en cubes, faire tomber les épinards avec l\'ail, ajouter la crème fraîche, le jus de citron et le parmesan.',
        ingredients: [
          { id: 'ing_2a', name: 'Tagliatelles', quantity: 200, unit: 'g', aisle: 'Épicerie' },
          { id: 'ing_2b', name: 'Pavé de saumon', quantity: 250, unit: 'g', aisle: 'Viandes & Poissons' },
          { id: 'ing_2c', name: 'Épinards frais', quantity: 200, unit: 'g', aisle: 'Fruits & Légumes' },
          { id: 'ing_2d', name: 'Crème fraîche', quantity: 150, unit: 'ml', aisle: 'Frais & Crèmerie' },
          { id: 'ing_2e', name: 'Citron', quantity: 1, unit: 'pièce(s)', aisle: 'Fruits & Légumes' },
          { id: 'ing_2f', name: 'Parmesan râpé', quantity: 40, unit: 'g', aisle: 'Frais & Crèmerie' },
          { id: 'ing_2g', name: 'Gousse d\'ail', quantity: 1, unit: 'pièce(s)', aisle: 'Fruits & Légumes' }
        ]
      },
      {
        id: 'rec_demo_3',
        name: 'Poêlée bœuf, haricots verts & riz',
        category: 'Viande',
        prepTime: 20,
        servings: 2,
        notes: 'Saisir l\'oignon émincé et le bœuf haché à feu vif. Ajouter les haricots verts et la sauce soja, couvrir 8 min. Servir avec le riz basmati.',
        ingredients: [
          { id: 'ing_3a', name: 'Bœuf haché 5%', quantity: 300, unit: 'g', aisle: 'Viandes & Poissons' },
          { id: 'ing_3b', name: 'Riz basmati', quantity: 150, unit: 'g', aisle: 'Épicerie' },
          { id: 'ing_3c', name: 'Haricots verts', quantity: 300, unit: 'g', aisle: 'Surgelés' },
          { id: 'ing_3d', name: 'Oignon', quantity: 1, unit: 'pièce(s)', aisle: 'Fruits & Légumes' },
          { id: 'ing_3e', name: 'Sauce soja', quantity: 2, unit: 'c. à soupe', aisle: 'Épicerie' },
          { id: 'ing_3f', name: 'Huile d\'olive', quantity: 1, unit: 'c. à soupe', aisle: 'Épicerie' }
        ]
      },
      {
        id: 'rec_demo_4',
        name: 'Omelette champignons, feta & salade',
        category: 'Végétarien',
        prepTime: 15,
        servings: 2,
        notes: 'Faire dorer les champignons émincés au beurre. Verser les œufs battus avec un peu de poivre, émietter la feta en fin de cuisson. Servir avec salade et tomates cerises.',
        ingredients: [
          { id: 'ing_4a', name: 'Œufs', quantity: 4, unit: 'pièce(s)', aisle: 'Frais & Crèmerie' },
          { id: 'ing_4b', name: 'Champignons de Paris', quantity: 200, unit: 'g', aisle: 'Fruits & Légumes' },
          { id: 'ing_4c', name: 'Feta', quantity: 100, unit: 'g', aisle: 'Frais & Crèmerie' },
          { id: 'ing_4d', name: 'Salade verte', quantity: 1, unit: 'pièce(s)', aisle: 'Fruits & Légumes' },
          { id: 'ing_4e', name: 'Tomates cerises', quantity: 150, unit: 'g', aisle: 'Fruits & Légumes' },
          { id: 'ing_4f', name: 'Beurre', quantity: 15, unit: 'g', aisle: 'Frais & Crèmerie' }
        ]
      }
    ];
  }

  function getInitialState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.recipes) && parsed.plan) {
          // Ensure every day exists
          const plan = createEmptyPlan();
          DAYS.forEach((d) => {
            if (parsed.plan[d.key]) {
              plan[d.key] = {
                midi: parsed.plan[d.key].midi || null,
                soir: parsed.plan[d.key].soir || null
              };
            }
          });
          return {
            version: 1,
            recipes: parsed.recipes,
            plan,
            adjustments: parsed.adjustments || {},
            manualItems: Array.isArray(parsed.manualItems) ? parsed.manualItems : []
          };
        }
      }
    } catch (err) {
      console.error('Erreur chargement localStorage:', err);
    }

    // First launch: prefill with 4 realistic recipes + 2 planned meals so user sees everything in action right away
    const plan = createEmptyPlan();
    plan.lundi.soir = { recipeId: 'rec_demo_1', multiplier: 1 };
    plan.mardi.soir = { recipeId: 'rec_demo_3', multiplier: 1 };

    const freshState = {
      version: 1,
      recipes: getDemoRecipes(),
      plan,
      adjustments: {},
      manualItems: []
    };
    saveState(freshState);
    return freshState;
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (err) {
      console.error('Erreur sauvegarde localStorage:', err);
      showToast('Impossible de sauvegarder (stockage plein).');
    }
  }

  // App state & UI ephemeral state
  let state = getInitialState();
  let ui = {
    activeTab: 'recipes', // 'recipes' | 'planning' | 'shopping'
    recipeSearch: '',
    recipeFilter: 'all', // 'all' | 'fast' | category name
    showHiddenSection: false,
    showCheckedSection: false,
    quickAddName: '',
    quickAddQty: '1',
    quickAddUnit: 'pièce(s)',
    quickAddAisle: 'Autre',
    showQuickAddOptions: false,
    deferredInstallPrompt: null
  };

  // DOM References
  const mainEl = document.getElementById('main-content');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');
  const headerSubtitle = document.getElementById('header-subtitle');
  const badgeRecipes = document.getElementById('badge-recipes');
  const badgePlanning = document.getElementById('badge-planning');
  const badgeShopping = document.getElementById('badge-shopping');
  const importFileInput = document.getElementById('import-file-input');
  const btnInstallPwa = document.getElementById('btn-install-pwa');

  // Utilities
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function roundQty(val) {
    return Math.round((Number(val) + Number.EPSILON) * 100) / 100;
  }

  function formatQty(val) {
    const num = roundQty(val);
    if (Number.isNaN(num)) return '0';
    return Number.isInteger(num) ? String(num) : String(num).replace('.', ',');
  }

  function normalizeIngredientName(name) {
    return String(name || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function makeShoppingKey(name, unit) {
    return `${normalizeIngredientName(name)}__${unit}`;
  }

  function getStepForUnit(unit, currentQty) {
    if (unit === 'g' || unit === 'ml') {
      return currentQty > 100 ? 50 : 10;
    }
    if (unit === 'kg' || unit === 'L') {
      return 0.25;
    }
    if (unit === 'c. à soupe' || unit === 'c. à café') {
      return 0.5;
    }
    return 1;
  }

  function getRecipeById(id) {
    return state.recipes.find((r) => r.id === id) || null;
  }

  function countPlannedMeals() {
    let count = 0;
    DAYS.forEach((d) => {
      if (state.plan[d.key]?.midi && getRecipeById(state.plan[d.key].midi.recipeId)) count++;
      if (state.plan[d.key]?.soir && getRecipeById(state.plan[d.key].soir.recipeId)) count++;
    });
    return count;
  }

  // Compute aggregated shopping list
  function computeShoppingList() {
    const map = new Map();

    DAYS.forEach((d) => {
      ['midi', 'soir'].forEach((slotName) => {
        const slot = state.plan[d.key]?.[slotName];
        if (!slot) return;
        const recipe = getRecipeById(slot.recipeId);
        if (!recipe) return;

        const mult = Number(slot.multiplier) || 1;
        (recipe.ingredients || []).forEach((ing) => {
          const cleanName = (ing.name || '').trim();
          if (!cleanName) return;
          const unit = ing.unit || 'pièce(s)';
          const key = makeShoppingKey(cleanName, unit);
          const qty = (Number(ing.quantity) || 0) * mult;

          if (!map.has(key)) {
            map.set(key, {
              key,
              isManual: false,
              name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
              unit,
              aisle: AISLES.includes(ing.aisle) ? ing.aisle : 'Autre',
              requiredQty: qty,
              sources: new Set([recipe.name])
            });
          } else {
            const existing = map.get(key);
            existing.requiredQty = roundQty(existing.requiredQty + qty);
            existing.sources.add(recipe.name);
          }
        });
      });
    });

    const items = [];

    map.forEach((entry) => {
      const adj = state.adjustments[entry.key] || { deducted: 0, hidden: false, checked: false };
      const deducted = Number(adj.deducted) || 0;
      const buyQty = roundQty(Math.max(0, entry.requiredQty - deducted));
      const isHidden = Boolean(adj.hidden) || (buyQty <= 0 && entry.requiredQty > 0);

      items.push({
        ...entry,
        sources: Array.from(entry.sources),
        requiredQty: roundQty(entry.requiredQty),
        deducted: roundQty(deducted),
        buyQty,
        hidden: isHidden,
        checked: Boolean(adj.checked)
      });
    });

    // Add manual items
    (state.manualItems || []).forEach((m) => {
      items.push({
        key: m.id,
        isManual: true,
        id: m.id,
        name: m.name,
        unit: m.unit || 'pièce(s)',
        aisle: AISLES.includes(m.aisle) ? m.aisle : 'Autre',
        requiredQty: roundQty(Number(m.quantity) || 1),
        deducted: 0,
        buyQty: roundQty(Number(m.quantity) || 1),
        sources: [],
        hidden: false,
        checked: Boolean(m.checked)
      });
    });

    return items;
  }

  // Toast Notifications
  let toastTimer = null;
  function showToast(message, undoAction = null) {
    toastRoot.innerHTML = '';
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${esc(message)}</span>`;
    if (undoAction) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo';
      btn.textContent = 'Annuler';
      btn.addEventListener('click', () => {
        undoAction();
        toastRoot.innerHTML = '';
      });
      el.appendChild(btn);
    }
    toastRoot.appendChild(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastRoot.innerHTML = '';
    }, undoAction ? 4200 : 2800);
  }

  // Update Badges & Header
  function updateChrome() {
    const plannedCount = countPlannedMeals();
    const shoppingItems = computeShoppingList();
    const toBuyCount = shoppingItems.filter((i) => !i.hidden && !i.checked).length;

    badgeRecipes.textContent = String(state.recipes.length);
    badgeRecipes.classList.toggle('is-zero', state.recipes.length === 0);

    badgePlanning.textContent = String(plannedCount);
    badgePlanning.classList.toggle('is-zero', plannedCount === 0);

    badgeShopping.textContent = String(toBuyCount);
    badgeShopping.classList.toggle('is-zero', toBuyCount === 0);

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === ui.activeTab);
    });

    if (ui.activeTab === 'recipes') {
      headerSubtitle.textContent = `${state.recipes.length} recette${state.recipes.length > 1 ? 's' : ''} enregistrée${state.recipes.length > 1 ? 's' : ''}`;
    } else if (ui.activeTab === 'planning') {
      headerSubtitle.textContent = `${plannedCount} repas planifié${plannedCount > 1 ? 's' : ''} cette semaine`;
    } else {
      headerSubtitle.textContent = toBuyCount > 0 ? `${toBuyCount} article${toBuyCount > 1 ? 's' : ''} à acheter` : 'Liste de courses à jour';
    }
  }

  // Main Render Router
  function render() {
    updateChrome();
    if (ui.activeTab === 'recipes') {
      renderRecipesTab();
    } else if (ui.activeTab === 'planning') {
      renderPlanningTab();
    } else {
      renderShoppingTab();
    }
  }

  // =========================================================
  // TAB 1 : RECETTES
  // =========================================================
  function renderRecipesTab() {
    const q = ui.recipeSearch.trim().toLowerCase();
    const filtered = state.recipes.filter((r) => {
      if (ui.recipeFilter === 'fast' && (Number(r.prepTime) || 999) > 20) return false;
      if (ui.recipeFilter !== 'all' && ui.recipeFilter !== 'fast' && r.category !== ui.recipeFilter) return false;
      if (!q) return true;
      const inName = r.name.toLowerCase().includes(q);
      const inNotes = (r.notes || '').toLowerCase().includes(q);
      const inIng = (r.ingredients || []).some((i) => i.name.toLowerCase().includes(q));
      return inName || inNotes || inIng;
    });

    const filterChips = [
      { id: 'all', label: 'Toutes' },
      { id: 'fast', label: '⚡ Rapide (≤ 20 min)' },
      ...CATEGORIES.map((c) => ({ id: c, label: c }))
    ];

    let html = `
      <div class="search-box">
        ${ICONS.search}
        <input id="recipe-search-input" class="input search-input" type="search" placeholder="Rechercher une recette ou un ingrédient..." value="${esc(ui.recipeSearch)}" />
        ${ui.recipeSearch ? `<button id="btn-clear-recipe-search" class="search-clear" type="button" aria-label="Effacer">${ICONS.x}</button>` : ''}
      </div>

      <div class="chip-row" role="tablist" aria-label="Filtres de recettes">
        ${filterChips.map((c) => `
          <button type="button" class="chip ${ui.recipeFilter === c.id ? 'active' : ''}" data-filter="${esc(c.id)}">
            ${esc(c.label)}
          </button>
        `).join('')}
      </div>
    `;

    if (state.recipes.length === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-icon">${ICONS.book}</div>
          <h2 class="empty-title">Aucune recette enregistrée</h2>
          <p class="empty-desc">Ajoutez vos plats favoris calibrés pour 2 personnes pour planifier vos semaines en quelques clics.</p>
          <button type="button" class="btn btn-primary" data-action="new-recipe">
            ${ICONS.plus} Créer ma première recette
          </button>
        </div>
      `;
    } else if (filtered.length === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-icon">${ICONS.search}</div>
          <h2 class="empty-title">Aucun résultat</h2>
          <p class="empty-desc">Aucune recette ne correspond à votre recherche ou filtre actuel.</p>
          <button type="button" class="btn btn-secondary" data-action="reset-recipe-filters">
            Réinitialiser les filtres
          </button>
        </div>
      `;
    } else {
      html += `<div class="recipe-grid">`;
      filtered.forEach((r) => {
        const ingPreview = (r.ingredients || []).map((i) => i.name).join(', ');
        html += `
          <article class="card recipe-card" data-recipe-id="${esc(r.id)}">
            <div class="recipe-card-top" data-action="view-recipe" data-id="${esc(r.id)}" style="cursor:pointer;">
              <div style="min-width:0;flex:1;">
                <h2 class="recipe-title">${esc(r.name)}</h2>
                <div class="recipe-meta">
                  <span class="pill pill-green">${esc(r.category || 'Autre')}</span>
                  ${r.prepTime ? `<span class="pill">${ICONS.clock.replace('width="24"', '').replace('<svg', '<svg style="width:12px;height:12px;"')} ${esc(r.prepTime)} min</span>` : ''}
                  <span class="pill">${esc(r.servings || 2)} pers.</span>
                  <span class="pill">${(r.ingredients || []).length} ingr.</span>
                </div>
              </div>
            </div>
            <p class="recipe-preview" data-action="view-recipe" data-id="${esc(r.id)}" style="cursor:pointer;">
              ${ingPreview ? esc(ingPreview) : 'Aucun ingrédient renseigné'}
            </p>
            <div class="recipe-card-actions">
              <button type="button" class="btn btn-soft btn-sm" data-action="quick-plan-recipe" data-id="${esc(r.id)}">
                ${ICONS.calendar} Planifier
              </button>
              <div class="recipe-card-actions-right">
                <button type="button" class="action-icon-btn" title="Modifier" aria-label="Modifier" data-action="edit-recipe" data-id="${esc(r.id)}">${ICONS.edit}</button>
                <button type="button" class="action-icon-btn danger" title="Supprimer" aria-label="Supprimer" data-action="delete-recipe" data-id="${esc(r.id)}">${ICONS.trash}</button>
              </div>
            </div>
          </article>
        `;
      });
      html += `</div>`;
    }

    html += `
      <button type="button" class="fab" data-action="new-recipe">
        ${ICONS.plus} Nouvelle recette
      </button>
    `;

    mainEl.innerHTML = html;

    // Bind search input smoothly without losing focus
    const searchInput = document.getElementById('recipe-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const cursor = e.target.selectionStart;
        ui.recipeSearch = e.target.value;
        renderRecipesTab();
        const nextInput = document.getElementById('recipe-search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(cursor, cursor);
        }
      });
    }

    const clearBtn = document.getElementById('btn-clear-recipe-search');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        ui.recipeSearch = '';
        renderRecipesTab();
      });
    }
  }

  // =========================================================
  // TAB 2 : PLANNING DE LA SEMAINE
  // =========================================================
  function renderPlanningTab() {
    const plannedCount = countPlannedMeals();

    let html = `
      <div class="section-toolbar">
        <div class="section-summary">
          <strong>${plannedCount}</strong> repas planifié${plannedCount > 1 ? 's' : ''} sur 14 créneaux
        </div>
        ${plannedCount > 0 ? `
          <button type="button" class="btn btn-danger-soft btn-sm" data-action="clear-week-confirm">
            ${ICONS.trash} Vider la semaine
          </button>
        ` : ''}
      </div>
    `;

    if (plannedCount === 0 && state.recipes.length === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-icon">${ICONS.calendar}</div>
          <h2 class="empty-title">Ajoutez d'abord des recettes</h2>
          <p class="empty-desc">Votre base de recettes est vide. Créez vos premières recettes pour composer votre planning.</p>
          <button type="button" class="btn btn-primary" data-action="new-recipe">
            ${ICONS.plus} Créer une recette
          </button>
        </div>
      `;
      mainEl.innerHTML = html;
      return;
    }

    html += `<div class="day-list">`;

    DAYS.forEach((day) => {
      const dayData = state.plan[day.key] || { midi: null, soir: null };
      html += `
        <section class="card day-card">
          <div class="day-header">
            <h2 class="day-name">${esc(day.label)}</h2>
          </div>
          <div class="day-slots">
            ${renderMealSlot(day.key, 'midi', 'Midi', dayData.midi)}
            ${renderMealSlot(day.key, 'soir', 'Soir', dayData.soir)}
          </div>
        </section>
      `;
    });

    html += `</div>`;
    mainEl.innerHTML = html;
  }

  function renderMealSlot(dayKey, slotName, label, slotData) {
    const recipe = slotData ? getRecipeById(slotData.recipeId) : null;
    const slotIcon = slotName === 'midi'
      ? ICONS.sun.replace('<svg', '<svg style="width:14px;height:14px;color:#f59e0b;"')
      : ICONS.moon.replace('<svg', '<svg style="width:14px;height:14px;color:#6366f1;"');

    if (!recipe) {
      return `
        <div class="meal-slot">
          <div class="slot-label">${slotIcon} ${label}</div>
          <button type="button" class="slot-empty-btn" data-action="open-picker" data-day="${dayKey}" data-slot="${slotName}">
            ${ICONS.plus.replace('<svg', '<svg style="width:16px;height:16px;"')} Choisir un repas
          </button>
        </div>
      `;
    }

    const mult = Number(slotData.multiplier) || 1;
    const totalPers = roundQty((Number(recipe.servings) || 2) * mult);

    return `
      <div class="meal-slot">
        <div class="slot-label">${slotIcon} ${label}</div>
        <div class="slot-filled">
          <div class="slot-filled-top">
            <button type="button" class="slot-recipe-btn" data-action="open-picker" data-day="${dayKey}" data-slot="${slotName}" title="Changer de recette">
              <span class="slot-recipe-name">${esc(recipe.name)}</span>
              <span class="slot-recipe-sub">${esc(recipe.category || 'Recette')}${recipe.prepTime ? ` • ${esc(recipe.prepTime)} min` : ''}</span>
            </button>
            <button type="button" class="slot-remove-btn" title="Retirer ce repas" aria-label="Retirer ce repas" data-action="remove-slot" data-day="${dayKey}" data-slot="${slotName}">
              ${ICONS.x.replace('<svg', '<svg style="width:16px;height:16px;"')}
            </button>
          </div>
          <div class="slot-controls">
            <div class="multiplier-control" aria-label="Multiplicateur de portions">
              <button type="button" class="mult-btn" data-action="change-mult" data-day="${dayKey}" data-slot="${slotName}" data-delta="-0.5" aria-label="Réduire les portions">−</button>
              <span class="mult-val">x${formatQty(mult)} (${formatQty(totalPers)} pers.)</span>
              <button type="button" class="mult-btn" data-action="change-mult" data-day="${dayKey}" data-slot="${slotName}" data-delta="0.5" aria-label="Augmenter les portions">+</button>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" style="min-height:32px;padding:4px 10px;font-size:0.75rem;" data-action="view-recipe" data-id="${esc(recipe.id)}">
              Voir
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================
  // TAB 3 : LISTE DE COURSES
  // =========================================================
  function renderShoppingTab() {
    const allItems = computeShoppingList();
    const activeItems = allItems.filter((i) => !i.hidden && !i.checked);
    const checkedItems = allItems.filter((i) => !i.hidden && i.checked);
    const hiddenItems = allItems.filter((i) => i.hidden);

    const totalTrackable = activeItems.length + checkedItems.length;
    const progressPct = totalTrackable > 0 ? Math.round((checkedItems.length / totalTrackable) * 100) : 0;

    const hasAdjustments = Object.keys(state.adjustments).length > 0 || checkedItems.length > 0;

    let html = `
      <!-- Quick manual add bar -->
      <form id="quick-add-form" class="card quick-add-card">
        <div class="quick-add-row">
          <input id="quick-add-name" class="input" type="text" placeholder="Ajouter un article (café, essuie-tout...)" value="${esc(ui.quickAddName)}" autocomplete="off" />
          <button type="button" class="icon-btn" id="btn-toggle-quick-options" title="Quantité et rayon" aria-label="Options d'ajout">
            ${ICONS.chevronDown}
          </button>
          <button type="submit" class="btn btn-primary" style="padding:0 14px;" aria-label="Ajouter">
            ${ICONS.plus}
          </button>
        </div>
        <div class="quick-add-extras ${ui.showQuickAddOptions ? '' : 'hidden'}">
          <input id="quick-add-qty" class="input" type="number" step="any" min="0.1" value="${esc(ui.quickAddQty)}" placeholder="Qté" />
          <select id="quick-add-unit" class="select">
            ${UNITS.map((u) => `<option value="${esc(u)}" ${u === ui.quickAddUnit ? 'selected' : ''}>${esc(u)}</option>`).join('')}
          </select>
          <select id="quick-add-aisle" class="select">
            ${AISLES.map((a) => `<option value="${esc(a)}" ${a === ui.quickAddAisle ? 'selected' : ''}>${esc(a)}</option>`).join('')}
          </select>
        </div>
      </form>
    `;

    if (allItems.length === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-icon">${ICONS.cart}</div>
          <h2 class="empty-title">Votre liste de courses est vide</h2>
          <p class="empty-desc">Planifiez des repas dans l'onglet Planning pour générer automatiquement vos courses, ou ajoutez des articles manuellement ci-dessus.</p>
          <button type="button" class="btn btn-primary" data-action="go-planning">
            ${ICONS.calendar} Aller au Planning
          </button>
        </div>
      `;
      mainEl.innerHTML = html;
      bindQuickAddForm();
      return;
    }

    // Progress & Reset toolbar
    html += `
      <div class="card progress-card">
        <div class="progress-top">
          <div class="section-summary">
            <strong>${checkedItems.length} / ${totalTrackable}</strong> dans le caddie
            ${hiddenItems.length > 0 ? ` • <span style="color:#b45309;">${hiddenItems.length} déjà à la maison</span>` : ''}
          </div>
          ${hasAdjustments ? `
            <button type="button" class="btn btn-secondary btn-sm" data-action="reset-shopping-confirm">
              ${ICONS.rotateCcw.replace('<svg', '<svg style="width:14px;height:14px;"')} Réinitialiser
            </button>
          ` : ''}
        </div>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" style="width:${progressPct}%;"></div>
        </div>
      </div>
    `;

    if (activeItems.length === 0) {
      html += `
        <div class="empty-state" style="padding:24px 16px;">
          <div class="empty-icon">${ICONS.check}</div>
          <h2 class="empty-title">Tout est réglé !</h2>
          <p class="empty-desc" style="margin-bottom:0;">Tous les articles sont soit dans votre caddie, soit déjà en stock à la maison.</p>
        </div>
      `;
    } else {
      // Group active items by Aisle
      AISLES.forEach((aisle) => {
        const group = activeItems
          .filter((i) => i.aisle === aisle)
          .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
        if (group.length === 0) return;

        html += `
          <section class="aisle-group">
            <div class="aisle-header">
              <h2 class="aisle-title"><span>${AISLE_ICONS[aisle] || '🧺'}</span> ${esc(aisle)}</h2>
              <span class="aisle-count">${group.length}</span>
            </div>
            <div class="shop-list">
              ${group.map((item) => renderShoppingItem(item)).join('')}
            </div>
          </section>
        `;
      });
    }

    // Collapsible: Checked items (In Cart)
    if (checkedItems.length > 0) {
      html += `
        <div class="collapsible-box ${ui.showCheckedSection ? 'open' : ''}">
          <button type="button" class="collapsible-toggle" data-action="toggle-checked-section">
            <span>🛒 Dans le caddie (${checkedItems.length})</span>
            ${ICONS.chevronDown}
          </button>
          <div class="collapsible-body">
            ${checkedItems.map((item) => renderShoppingItem(item)).join('')}
          </div>
        </div>
      `;
    }

    // Collapsible: Already at Home (Hidden / Zeroed)
    if (hiddenItems.length > 0) {
      html += `
        <div class="collapsible-box ${ui.showHiddenSection ? 'open' : ''}">
          <button type="button" class="collapsible-toggle" data-action="toggle-hidden-section">
            <span>🏠 Déjà à la maison (${hiddenItems.length})</span>
            ${ICONS.chevronDown}
          </button>
          <div class="collapsible-body">
            ${hiddenItems.map((item) => `
              <div class="card shop-item" style="background:var(--bg);opacity:0.85;">
                <div class="shop-info">
                  <div class="shop-name" style="text-decoration:line-through;color:var(--text-muted);">${esc(item.name)}</div>
                  <div class="shop-sub">Requis : ${formatQty(item.requiredQty)} ${esc(item.unit)}</div>
                </div>
                <button type="button" class="btn btn-soft btn-sm" data-action="restore-home-item" data-key="${esc(item.key)}">
                  Remettre
                </button>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    mainEl.innerHTML = html;
    bindQuickAddForm();
  }

  function renderShoppingItem(item) {
    const qtyLabel = `${formatQty(item.buyQty)} ${item.unit}`;
    const hasStockReduction = !item.isManual && item.deducted > 0;
    const hasExtraBoost = !item.isManual && item.deducted < 0;

    return `
      <div class="card shop-item ${item.checked ? 'is-checked' : ''}">
        <button type="button" class="shop-check ${item.checked ? 'checked' : ''}" data-action="toggle-shop-check" data-key="${esc(item.key)}" data-manual="${item.isManual ? '1' : '0'}" aria-label="Cocher ${esc(item.name)}">
          ${ICONS.check}
        </button>

        <div class="shop-info">
          <div class="shop-name-row">
            <span class="shop-name">${esc(item.name)}</span>
            ${item.isManual ? `<span class="manual-badge">Ajout manuel</span>` : ''}
            ${hasStockReduction ? `<span class="stock-badge">-${formatQty(item.deducted)} ${esc(item.unit)} en stock</span>` : ''}
            ${hasExtraBoost ? `<span class="stock-badge">+${formatQty(Math.abs(item.deducted))} ${esc(item.unit)}</span>` : ''}
          </div>
          ${!item.isManual && item.sources.length > 0 ? `
            <div class="shop-sub">
              <span>${esc(item.sources.join(', '))}</span>
              ${hasStockReduction ? `<span>• Total prévu : ${formatQty(item.requiredQty)} ${esc(item.unit)}</span>` : ''}
            </div>
          ` : ''}
        </div>

        <div class="shop-controls">
          <div class="qty-stepper">
            <button type="button" class="qty-btn" data-action="step-shop-qty" data-key="${esc(item.key)}" data-manual="${item.isManual ? '1' : '0'}" data-dir="-1" aria-label="Réduire la quantité">−</button>
            <button type="button" class="qty-value-btn" data-action="edit-shop-qty" data-key="${esc(item.key)}" data-manual="${item.isManual ? '1' : '0'}" title="Modifier la quantité exacte">${esc(qtyLabel)}</button>
            <button type="button" class="qty-btn" data-action="step-shop-qty" data-key="${esc(item.key)}" data-manual="${item.isManual ? '1' : '0'}" data-dir="1" aria-label="Augmenter la quantité">+</button>
          </div>
          ${item.isManual ? `
            <button type="button" class="home-btn danger" data-action="delete-manual-item" data-id="${esc(item.id)}" title="Supprimer cet article" aria-label="Supprimer">
              ${ICONS.trash}
            </button>
          ` : `
            <button type="button" class="home-btn" data-action="mark-at-home" data-key="${esc(item.key)}" title="Déjà à la maison (masquer)" aria-label="Déjà à la maison">
              ${ICONS.eyeOff}
            </button>
          `}
        </div>
      </div>
    `;
  }

  function bindQuickAddForm() {
    const form = document.getElementById('quick-add-form');
    const nameInput = document.getElementById('quick-add-name');
    const qtyInput = document.getElementById('quick-add-qty');
    const unitSelect = document.getElementById('quick-add-unit');
    const aisleSelect = document.getElementById('quick-add-aisle');
    const toggleBtn = document.getElementById('btn-toggle-quick-options');

    if (nameInput) {
      nameInput.addEventListener('input', (e) => { ui.quickAddName = e.target.value; });
    }
    if (qtyInput) {
      qtyInput.addEventListener('input', (e) => { ui.quickAddQty = e.target.value; });
    }
    if (unitSelect) {
      unitSelect.addEventListener('change', (e) => { ui.quickAddUnit = e.target.value; });
    }
    if (aisleSelect) {
      aisleSelect.addEventListener('change', (e) => { ui.quickAddAisle = e.target.value; });
    }
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        ui.showQuickAddOptions = !ui.showQuickAddOptions;
        renderShoppingTab();
      });
    }
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = (ui.quickAddName || '').trim();
        if (!name) {
          showToast('Saisissez le nom d\'un article.');
          return;
        }
        const qty = parseFloat(ui.quickAddQty);
        state.manualItems.unshift({
          id: uid('man'),
          name: name.charAt(0).toUpperCase() + name.slice(1),
          quantity: !Number.isNaN(qty) && qty > 0 ? roundQty(qty) : 1,
          unit: ui.quickAddUnit || 'pièce(s)',
          aisle: ui.quickAddAisle || 'Autre',
          checked: false
        });
        ui.quickAddName = '';
        ui.quickAddQty = '1';
        saveState(state);
        render();
        showToast(`« ${name} » ajouté à la liste.`);
      });
    }
  }

  // =========================================================
  // MODALS
  // =========================================================
  function openModal(html) {
    modalRoot.innerHTML = `<div class="modal-sheet">${html}</div>`;
    modalRoot.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
    document.body.style.overflow = '';
  }

  modalRoot.addEventListener('click', (e) => {
    if (e.target === modalRoot || e.target.closest('[data-close-modal]')) {
      closeModal();
    }
  });

  // Confirm Dialog Modal
  function openConfirmModal({ title, message, confirmLabel = 'Confirmer', danger = false, onConfirm }) {
    openModal(`
      <div class="modal-header">
        <h3 class="modal-title">${esc(title)}</h3>
        <button type="button" class="modal-close" data-close-modal aria-label="Fermer">${ICONS.x}</button>
      </div>
      <div class="modal-body">
        <p style="margin:0;color:var(--text-secondary);font-size:0.94rem;">${esc(message)}</p>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-close-modal>Annuler</button>
        <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="modal-confirm-btn">${esc(confirmLabel)}</button>
      </div>
    `);
    document.getElementById('modal-confirm-btn').addEventListener('click', () => {
      closeModal();
      onConfirm();
    });
  }

  // Recipe Detail Modal
  function openRecipeDetailModal(recipeId) {
    const r = getRecipeById(recipeId);
    if (!r) return;

    openModal(`
      <div class="modal-header">
        <h3 class="modal-title">${esc(r.name)}</h3>
        <button type="button" class="modal-close" data-close-modal aria-label="Fermer">${ICONS.x}</button>
      </div>
      <div class="modal-body">
        <div class="recipe-meta" style="margin-top:0;margin-bottom:14px;">
          <span class="pill pill-green">${esc(r.category || 'Autre')}</span>
          ${r.prepTime ? `<span class="pill">${esc(r.prepTime)} min</span>` : ''}
          <span class="pill">Pour ${esc(r.servings || 2)} personnes</span>
        </div>

        <h4 style="margin:0 0 8px;font-size:0.88rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:0.04em;">Ingrédients</h4>
        <ul class="detail-ingredients">
          ${(r.ingredients || []).map((ing) => `
            <li>
              <span><strong>${esc(ing.name)}</strong> <span style="font-size:0.75rem;color:var(--text-muted);">(${esc(ing.aisle)})</span></span>
              <span class="pill pill-green">${formatQty(ing.quantity)} ${esc(ing.unit)}</span>
            </li>
          `).join('')}
        </ul>

        ${r.notes ? `
          <h4 style="margin:0 0 8px;font-size:0.88rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:0.04em;">Préparation / Notes</h4>
          <div class="detail-notes">${esc(r.notes)}</div>
        ` : ''}
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" id="detail-edit-btn">${ICONS.edit} Modifier</button>
        <button type="button" class="btn btn-primary" id="detail-plan-btn">${ICONS.calendar} Planifier</button>
      </div>
    `);

    document.getElementById('detail-edit-btn').addEventListener('click', () => {
      openRecipeFormModal(r.id);
    });
    document.getElementById('detail-plan-btn').addEventListener('click', () => {
      openQuickSlotSelectorModal(r.id);
    });
  }

  // Quick Slot Selector (from Recipe card -> pick day & slot)
  function openQuickSlotSelectorModal(recipeId) {
    const r = getRecipeById(recipeId);
    if (!r) return;

    openModal(`
      <div class="modal-header">
        <h3 class="modal-title">Planifier : ${esc(r.name)}</h3>
        <button type="button" class="modal-close" data-close-modal aria-label="Fermer">${ICONS.x}</button>
      </div>
      <div class="modal-body">
        <p style="margin:0 0 12px;font-size:0.86rem;color:var(--text-muted);">Choisissez le créneau de la semaine :</p>
        <div class="picker-list">
          ${DAYS.map((d) => {
            const midiRec = state.plan[d.key]?.midi ? getRecipeById(state.plan[d.key].midi.recipeId) : null;
            const soirRec = state.plan[d.key]?.soir ? getRecipeById(state.plan[d.key].soir.recipeId) : null;
            return `
              <div class="card" style="padding:10px 12px;">
                <div style="font-weight:800;font-size:0.84rem;margin-bottom:8px;color:var(--text-secondary);">${esc(d.label)}</div>
                <div class="form-row-2">
                  <button type="button" class="btn ${midiRec ? 'btn-secondary' : 'btn-soft'} btn-sm" data-pick-slot-day="${d.key}" data-pick-slot-meal="midi" style="justify-content:flex-start;overflow:hidden;">
                    <span style="overflow:hidden;text-overflow:ellipsis;">Midi${midiRec ? ' (rempl.)' : ''}</span>
                  </button>
                  <button type="button" class="btn ${soirRec ? 'btn-secondary' : 'btn-soft'} btn-sm" data-pick-slot-day="${d.key}" data-pick-slot-meal="soir" style="justify-content:flex-start;overflow:hidden;">
                    <span style="overflow:hidden;text-overflow:ellipsis;">Soir${soirRec ? ' (rempl.)' : ''}</span>
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `);

    modalRoot.querySelectorAll('[data-pick-slot-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const day = btn.dataset.pickSlotDay;
        const meal = btn.dataset.pickSlotMeal;
        state.plan[day][meal] = { recipeId: r.id, multiplier: 1 };
        saveState(state);
        closeModal();
        render();
        const dayLabel = DAYS.find((d) => d.key === day)?.label || day;
        showToast(`${r.name} ajouté (${dayLabel} ${meal}).`);
      });
    });
  }

  // Recipe Add / Edit Modal
  function openRecipeFormModal(recipeId = null, onCreatedCallback = null) {
    const editing = recipeId ? getRecipeById(recipeId) : null;
    const draft = editing
      ? JSON.parse(JSON.stringify(editing))
      : {
          id: uid('rec'),
          name: '',
          category: 'Viande',
          prepTime: 20,
          servings: 2,
          notes: '',
          ingredients: [
            { id: uid('ing'), name: '', quantity: '', unit: 'g', aisle: 'Fruits & Légumes' }
          ]
        };

    function renderIngredientRowHtml(ing, index) {
      return `
        <div class="ingredient-row-card" data-ing-index="${index}">
          <div class="ingredient-row-top">
            <input type="text" class="input ing-name" placeholder="Nom de l'ingrédient (ex: Poulet)" value="${esc(ing.name)}" required />
            <button type="button" class="action-icon-btn danger btn-remove-ing" title="Retirer" aria-label="Retirer">
              ${ICONS.trash}
            </button>
          </div>
          <div class="ingredient-row-bottom">
            <input type="number" step="any" min="0" class="input ing-qty" placeholder="Qté" value="${esc(ing.quantity)}" required />
            <select class="select ing-unit">
              ${UNITS.map((u) => `<option value="${esc(u)}" ${u === ing.unit ? 'selected' : ''}>${esc(u)}</option>`).join('')}
            </select>
            <select class="select ing-aisle">
              ${AISLES.map((a) => `<option value="${esc(a)}" ${a === ing.aisle ? 'selected' : ''}>${esc(a)}</option>`).join('')}
            </select>
          </div>
        </div>
      `;
    }

    openModal(`
      <div class="modal-header">
        <h3 class="modal-title">${editing ? 'Modifier la recette' : 'Nouvelle recette'}</h3>
        <button type="button" class="modal-close" data-close-modal aria-label="Fermer">${ICONS.x}</button>
      </div>
      <form id="recipe-form" style="display:flex;flex-direction:column;flex:1;min-height:0;">
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label" for="rf-name">Nom de la recette *</label>
            <input id="rf-name" class="input" type="text" placeholder="Ex: Risotto aux champignons" value="${esc(draft.name)}" required />
          </div>

          <div class="form-row-3 form-group">
            <div>
              <label class="form-label" for="rf-servings">Portions</label>
              <input id="rf-servings" class="input" type="number" min="1" max="20" value="${esc(draft.servings || 2)}" required />
            </div>
            <div>
              <label class="form-label" for="rf-time">Temps (min)</label>
              <input id="rf-time" class="input" type="number" min="0" max="600" value="${esc(draft.prepTime ?? '')}" placeholder="20" />
            </div>
            <div>
              <label class="form-label" for="rf-category">Catégorie</label>
              <select id="rf-category" class="select">
                ${CATEGORIES.map((c) => `<option value="${esc(c)}" ${c === draft.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-group">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <label id="rf-ing-label" class="form-label" style="margin:0;">Ingrédients (pour ${esc(draft.servings || 2)} pers.)</label>
            </div>
            <div id="ing-editor-list" class="ingredient-editor-list">
              ${draft.ingredients.map((ing, i) => renderIngredientRowHtml(ing, i)).join('')}
            </div>
            <button type="button" id="btn-add-ing-row" class="btn btn-soft btn-sm btn-full">
              ${ICONS.plus} Ajouter un ingrédient
            </button>
          </div>

          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="rf-notes">Instructions / Notes (optionnel)</label>
            <textarea id="rf-notes" class="textarea" placeholder="Étapes rapides, astuces de cuisson...">${esc(draft.notes || '')}</textarea>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-close-modal>Annuler</button>
          <button type="submit" class="btn btn-primary">${editing ? 'Enregistrer' : 'Créer la recette'}</button>
        </div>
      </form>
    `);

    const listEl = document.getElementById('ing-editor-list');
    const addBtn = document.getElementById('btn-add-ing-row');
    const formEl = document.getElementById('recipe-form');
    const servingsInput = document.getElementById('rf-servings');
    const ingLabel = document.getElementById('rf-ing-label');

    if (servingsInput && ingLabel) {
      servingsInput.addEventListener('input', () => {
        const val = parseInt(servingsInput.value, 10);
        ingLabel.textContent = `Ingrédients (pour ${!Number.isNaN(val) && val > 0 ? val : 2} pers.)`;
      });
    }

    function attachRemoveHandlers() {
      listEl.querySelectorAll('.btn-remove-ing').forEach((btn) => {
        btn.onclick = () => {
          const rows = listEl.querySelectorAll('.ingredient-row-card');
          if (rows.length <= 1) {
            showToast('Une recette doit contenir au moins un ingrédient.');
            return;
          }
          btn.closest('.ingredient-row-card').remove();
        };
      });
    }

    attachRemoveHandlers();

    addBtn.addEventListener('click', () => {
      const idx = listEl.children.length;
      const wrapper = document.createElement('div');
      wrapper.innerHTML = renderIngredientRowHtml(
        { id: uid('ing'), name: '', quantity: '', unit: 'g', aisle: 'Épicerie' },
        idx
      );
      const node = wrapper.firstElementChild;
      listEl.appendChild(node);
      attachRemoveHandlers();
      node.querySelector('.ing-name').focus();
    });

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('rf-name').value.trim();
      const servings = parseInt(document.getElementById('rf-servings').value, 10) || 2;
      const prepTimeVal = document.getElementById('rf-time').value;
      const prepTime = prepTimeVal !== '' ? Math.max(0, parseInt(prepTimeVal, 10) || 0) : null;
      const category = document.getElementById('rf-category').value;
      const notes = document.getElementById('rf-notes').value.trim();

      if (!name) {
        showToast('Le nom de la recette est requis.');
        return;
      }

      const ingredients = [];
      let valid = true;
      listEl.querySelectorAll('.ingredient-row-card').forEach((row) => {
        const ingName = row.querySelector('.ing-name').value.trim();
        const ingQty = parseFloat(row.querySelector('.ing-qty').value);
        const ingUnit = row.querySelector('.ing-unit').value;
        const ingAisle = row.querySelector('.ing-aisle').value;
        if (!ingName || Number.isNaN(ingQty) || ingQty <= 0) {
          valid = false;
          return;
        }
        ingredients.push({
          id: uid('ing'),
          name: ingName,
          quantity: roundQty(ingQty),
          unit: ingUnit,
          aisle: ingAisle
        });
      });

      if (!valid || ingredients.length === 0) {
        showToast('Vérifiez que chaque ingrédient a un nom et une quantité > 0.');
        return;
      }

      const newRecipe = {
        id: draft.id,
        name,
        category,
        prepTime,
        servings,
        notes,
        ingredients
      };

      if (editing) {
        const idx = state.recipes.findIndex((r) => r.id === editing.id);
        if (idx !== -1) state.recipes[idx] = newRecipe;
      } else {
        state.recipes.unshift(newRecipe);
      }

      saveState(state);
      closeModal();
      render();
      showToast(editing ? 'Recette mise à jour.' : 'Recette ajoutée !');
      if (typeof onCreatedCallback === 'function') {
        onCreatedCallback(newRecipe);
      }
    });
  }

  // Recipe Picker Modal (from Planning slot)
  function openRecipePickerModal(dayKey, slotName) {
    const dayLabel = DAYS.find((d) => d.key === dayKey)?.label || dayKey;
    const slotLabel = slotName === 'midi' ? 'Midi' : 'Soir';
    let pickerSearch = '';

    function renderPickerBody() {
      const q = pickerSearch.trim().toLowerCase();
      const matches = state.recipes.filter((r) => {
        if (!q) return true;
        return r.name.toLowerCase().includes(q) || (r.category || '').toLowerCase().includes(q);
      });

      const listContainer = document.getElementById('picker-list-container');
      if (!listContainer) return;

      if (matches.length === 0) {
        listContainer.innerHTML = `
          <div class="empty-state" style="padding:20px 14px;margin:0;">
            <p class="empty-desc" style="margin-bottom:12px;">Aucune recette trouvée.</p>
            <button type="button" class="btn btn-soft btn-sm" id="picker-create-new">${ICONS.plus} Créer une nouvelle recette</button>
          </div>
        `;
        const createBtn = document.getElementById('picker-create-new');
        if (createBtn) {
          createBtn.addEventListener('click', () => {
            openRecipeFormModal(null, (created) => {
              state.plan[dayKey][slotName] = { recipeId: created.id, multiplier: 1 };
              saveState(state);
              render();
            });
          });
        }
        return;
      }

      listContainer.innerHTML = matches.map((r) => `
        <button type="button" class="picker-item" data-pick-recipe-id="${esc(r.id)}">
          <div style="min-width:0;">
            <div style="font-weight:750;font-size:0.94rem;">${esc(r.name)}</div>
            <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px;">
              ${esc(r.category || 'Recette')}${r.prepTime ? ` • ${esc(r.prepTime)} min` : ''} • ${esc(r.servings || 2)} pers.
            </div>
          </div>
          <span class="pill pill-green">Choisir</span>
        </button>
      `).join('');

      listContainer.querySelectorAll('[data-pick-recipe-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rid = btn.dataset.pickRecipeId;
          const prevMult = state.plan[dayKey]?.[slotName]?.multiplier || 1;
          state.plan[dayKey][slotName] = { recipeId: rid, multiplier: prevMult };
          saveState(state);
          closeModal();
          render();
          showToast(`Repas planifié pour ${dayLabel} ${slotLabel}.`);
        });
      });
    }

    openModal(`
      <div class="modal-header">
        <h3 class="modal-title">${esc(dayLabel)} — ${esc(slotLabel)}</h3>
        <button type="button" class="modal-close" data-close-modal aria-label="Fermer">${ICONS.x}</button>
      </div>
      <div class="modal-body">
        <div class="search-box">
          ${ICONS.search}
          <input id="picker-search-input" class="input search-input" type="search" placeholder="Filtrer vos recettes..." autocomplete="off" />
        </div>
        <div id="picker-list-container" class="picker-list"></div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-soft btn-sm" id="picker-add-recipe-btn">${ICONS.plus} Nouvelle recette</button>
        <button type="button" class="btn btn-secondary btn-sm" data-close-modal>Fermer</button>
      </div>
    `);

    renderPickerBody();

    document.getElementById('picker-search-input').addEventListener('input', (e) => {
      pickerSearch = e.target.value;
      renderPickerBody();
    });

    document.getElementById('picker-add-recipe-btn').addEventListener('click', () => {
      openRecipeFormModal(null, (created) => {
        state.plan[dayKey][slotName] = { recipeId: created.id, multiplier: 1 };
        saveState(state);
        render();
      });
    });
  }

  // Exact Quantity Edit Modal (Shopping list)
  function openEditQtyModal(item) {
    openModal(`
      <div class="modal-header">
        <h3 class="modal-title">Ajuster : ${esc(item.name)}</h3>
        <button type="button" class="modal-close" data-close-modal aria-label="Fermer">${ICONS.x}</button>
      </div>
      <form id="edit-qty-form">
        <div class="modal-body">
          ${!item.isManual ? `
            <p style="margin:0 0 12px;font-size:0.86rem;color:var(--text-muted);">
              Quantité totale prévue par vos recettes : <strong>${formatQty(item.requiredQty)} ${esc(item.unit)}</strong>.<br/>
              Indiquez la quantité qu'il vous reste à acheter (ou <strong>0</strong> si vous avez tout à la maison).
            </p>
          ` : ''}
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="eq-input">Quantité à acheter (${esc(item.unit)})</label>
            <input id="eq-input" class="input" type="number" step="any" min="0" value="${roundQty(item.buyQty)}" required />
          </div>
        </div>
        <div class="modal-footer">
          ${!item.isManual && item.deducted !== 0 ? `<button type="button" class="btn btn-soft btn-sm" id="eq-reset-btn">Remettre (${formatQty(item.requiredQty)})</button>` : ''}
          <button type="button" class="btn btn-secondary" data-close-modal>Annuler</button>
          <button type="submit" class="btn btn-primary">Valider</button>
        </div>
      </form>
    `);

    const input = document.getElementById('eq-input');
    input.focus();
    input.select();

    const resetBtn = document.getElementById('eq-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (state.adjustments[item.key]) {
          state.adjustments[item.key].deducted = 0;
          state.adjustments[item.key].hidden = false;
        }
        saveState(state);
        closeModal();
        render();
      });
    }

    document.getElementById('edit-qty-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = parseFloat(input.value);
      if (Number.isNaN(val) || val < 0) return;

      if (item.isManual) {
        const target = state.manualItems.find((m) => m.id === item.id);
        if (target) {
          if (val === 0) {
            state.manualItems = state.manualItems.filter((m) => m.id !== item.id);
          } else {
            target.quantity = roundQty(val);
          }
        }
      } else {
        const current = state.adjustments[item.key] || { deducted: 0, hidden: false, checked: false };
        current.deducted = roundQty(item.requiredQty - val);
        current.hidden = val <= 0;
        state.adjustments[item.key] = current;
      }

      saveState(state);
      closeModal();
      render();
      if (val <= 0 && !item.isManual) {
        showToast(`« ${item.name} » déplacé dans Déjà à la maison.`);
      }
    });
  }

  // Settings / Export / Import Modal
  function openSettingsModal() {
    openModal(`
      <div class="modal-header">
        <h3 class="modal-title">Paramètres &amp; Sauvegarde</h3>
        <button type="button" class="modal-close" data-close-modal aria-label="Fermer">${ICONS.x}</button>
      </div>
      <div class="modal-body">
        <div class="settings-section">
          <h4>Sauvegarde &amp; Transfert (JSON)</h4>
          <p>Toutes vos données sont stockées localement sur votre appareil. Exportez un fichier JSON pour sauvegarder vos recettes ou les transférer sur un autre téléphone.</p>
          <div class="form-row-2">
            <button type="button" class="btn btn-primary btn-sm" id="btn-export-json">${ICONS.download} Exporter</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-import-json">${ICONS.upload} Importer</button>
          </div>
        </div>

        <div class="settings-section">
          <h4>Installer sur votre téléphone</h4>
          <p style="margin-bottom:${ui.deferredInstallPrompt ? '10px' : '0'};">
            <strong>Android (Chrome) :</strong> Menu ⋮ → « Installer l'application ».<br/>
            <strong>iPhone (Safari) :</strong> Bouton Partager → « Sur l'écran d'accueil ».
          </p>
          ${ui.deferredInstallPrompt ? `<button type="button" class="btn btn-soft btn-sm btn-full" id="btn-modal-install">${ICONS.download} Installer MiamPlan maintenant</button>` : ''}
        </div>

        <div class="settings-section" style="margin-bottom:0;">
          <h4>Recettes d'exemple</h4>
          <p>Besoin de repartir de zéro avec les 4 recettes de démonstration ?</p>
          <button type="button" class="btn btn-danger-soft btn-sm" id="btn-restore-demo">Restaurer les données d'exemple</button>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-close-modal>Fermer</button>
      </div>
    `);

    document.getElementById('btn-export-json').addEventListener('click', () => {
      const today = new Date().toISOString().slice(0, 10);
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `miamplan-sauvegarde-${today}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Sauvegarde JSON téléchargée !');
    });

    document.getElementById('btn-import-json').addEventListener('click', () => {
      importFileInput.value = '';
      importFileInput.click();
    });

    const modalInstallBtn = document.getElementById('btn-modal-install');
    if (modalInstallBtn) {
      modalInstallBtn.addEventListener('click', triggerPwaInstall);
    }

    document.getElementById('btn-restore-demo').addEventListener('click', () => {
      openConfirmModal({
        title: 'Restaurer les exemples ?',
        message: 'Cela remplacera vos recettes, votre planning et votre liste actuelle par les 4 recettes de démonstration.',
        confirmLabel: 'Restaurer',
        danger: true,
        onConfirm: () => {
          localStorage.removeItem(STORAGE_KEY);
          state = getInitialState();
          render();
          showToast('Données d\'exemple restaurées.');
        }
      });
    });
  }

  // Handle JSON file import
  importFileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.recipes) || !parsed.plan || typeof parsed.plan !== 'object') {
          throw new Error('Format invalide');
        }
        openConfirmModal({
          title: 'Importer cette sauvegarde ?',
          message: `Ce fichier contient ${parsed.recipes.length} recette(s). L'import remplacera vos données actuelles.`,
          confirmLabel: 'Importer',
          onConfirm: () => {
            const plan = createEmptyPlan();
            DAYS.forEach((d) => {
              if (parsed.plan[d.key]) {
                plan[d.key] = {
                  midi: parsed.plan[d.key].midi || null,
                  soir: parsed.plan[d.key].soir || null
                };
              }
            });
            state = {
              version: 1,
              recipes: parsed.recipes,
              plan,
              adjustments: parsed.adjustments || {},
              manualItems: Array.isArray(parsed.manualItems) ? parsed.manualItems : []
            };
            saveState(state);
            render();
            showToast('Données importées avec succès !');
          }
        });
      } catch (err) {
        showToast('Fichier JSON invalide ou corrompu.');
      }
    };
    reader.readAsText(file);
  });

  // =========================================================
  // GLOBAL EVENT DELEGATION
  // =========================================================
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.activeTab = btn.dataset.tab;
      window.scrollTo(0, 0);
      render();
    });
  });

  document.getElementById('btn-open-settings').addEventListener('click', openSettingsModal);

  mainEl.addEventListener('click', (e) => {
    // Filter chip
    const filterChip = e.target.closest('[data-filter]');
    if (filterChip) {
      ui.recipeFilter = filterChip.dataset.filter;
      renderRecipesTab();
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;

    // --- Recipes actions ---
    if (action === 'new-recipe') {
      openRecipeFormModal(null);
    } else if (action === 'reset-recipe-filters') {
      ui.recipeSearch = '';
      ui.recipeFilter = 'all';
      renderRecipesTab();
    } else if (action === 'view-recipe') {
      openRecipeDetailModal(actionEl.dataset.id);
    } else if (action === 'edit-recipe') {
      openRecipeFormModal(actionEl.dataset.id);
    } else if (action === 'quick-plan-recipe') {
      openQuickSlotSelectorModal(actionEl.dataset.id);
    } else if (action === 'delete-recipe') {
      const r = getRecipeById(actionEl.dataset.id);
      if (!r) return;
      openConfirmModal({
        title: 'Supprimer la recette ?',
        message: `« ${r.name} » sera supprimée de votre base et retirée du planning de la semaine.`,
        confirmLabel: 'Supprimer',
        danger: true,
        onConfirm: () => {
          state.recipes = state.recipes.filter((item) => item.id !== r.id);
          DAYS.forEach((d) => {
            if (state.plan[d.key].midi?.recipeId === r.id) state.plan[d.key].midi = null;
            if (state.plan[d.key].soir?.recipeId === r.id) state.plan[d.key].soir = null;
          });
          saveState(state);
          render();
          showToast(`« ${r.name} » supprimée.`);
        }
      });
    }

    // --- Planning actions ---
    else if (action === 'open-picker') {
      openRecipePickerModal(actionEl.dataset.day, actionEl.dataset.slot);
    } else if (action === 'remove-slot') {
      const { day, slot } = actionEl.dataset;
      const previous = state.plan[day][slot];
      state.plan[day][slot] = null;
      saveState(state);
      render();
      showToast('Repas retiré du planning.', () => {
        state.plan[day][slot] = previous;
        saveState(state);
        render();
      });
    } else if (action === 'change-mult') {
      const { day, slot } = actionEl.dataset;
      const delta = parseFloat(actionEl.dataset.delta);
      const entry = state.plan[day][slot];
      if (!entry) return;
      const next = roundQty(Math.min(6, Math.max(0.5, (Number(entry.multiplier) || 1) + delta)));
      entry.multiplier = next;
      saveState(state);
      render();
    } else if (action === 'clear-week-confirm') {
      openConfirmModal({
        title: 'Vider tout le planning ?',
        message: 'Tous les repas planifiés de lundi à dimanche seront retirés pour repartir sur une nouvelle semaine.',
        confirmLabel: 'Vider la semaine',
        danger: true,
        onConfirm: () => {
          state.plan = createEmptyPlan();
          state.adjustments = {};
          saveState(state);
          render();
          showToast('Planning de la semaine vidé.');
        }
      });
    }

    // --- Shopping actions ---
    else if (action === 'go-planning') {
      ui.activeTab = 'planning';
      render();
    } else if (action === 'toggle-shop-check') {
      const key = actionEl.dataset.key;
      const isManual = actionEl.dataset.manual === '1';
      if (isManual) {
        const m = state.manualItems.find((i) => i.id === key);
        if (m) m.checked = !m.checked;
      } else {
        const curr = state.adjustments[key] || { deducted: 0, hidden: false, checked: false };
        curr.checked = !curr.checked;
        state.adjustments[key] = curr;
      }
      saveState(state);
      render();
    } else if (action === 'step-shop-qty') {
      const key = actionEl.dataset.key;
      const isManual = actionEl.dataset.manual === '1';
      const dir = parseInt(actionEl.dataset.dir, 10);
      const allItems = computeShoppingList();
      const item = allItems.find((i) => i.key === key);
      if (!item) return;

      const step = getStepForUnit(item.unit, item.buyQty);

      if (isManual) {
        const m = state.manualItems.find((i) => i.id === key);
        if (!m) return;
        const nextQty = roundQty(Math.max(0, m.quantity + dir * step));
        if (nextQty <= 0) {
          state.manualItems = state.manualItems.filter((i) => i.id !== key);
          showToast(`« ${m.name} » retiré.`);
        } else {
          m.quantity = nextQty;
        }
      } else {
        const curr = state.adjustments[key] || { deducted: 0, hidden: false, checked: false };
        const nextBuyQty = roundQty(Math.max(0, item.buyQty + dir * step));
        curr.deducted = roundQty(item.requiredQty - nextBuyQty);
        if (nextBuyQty <= 0) {
          curr.hidden = true;
          showToast(`« ${item.name} » marqué déjà à la maison.`, () => {
            curr.deducted = 0;
            curr.hidden = false;
            saveState(state);
            render();
          });
        } else {
          curr.hidden = false;
        }
        state.adjustments[key] = curr;
      }
      saveState(state);
      render();
    } else if (action === 'edit-shop-qty') {
      const key = actionEl.dataset.key;
      const allItems = computeShoppingList();
      const item = allItems.find((i) => i.key === key);
      if (item) openEditQtyModal(item);
    } else if (action === 'mark-at-home') {
      const key = actionEl.dataset.key;
      const allItems = computeShoppingList();
      const item = allItems.find((i) => i.key === key);
      if (!item) return;
      const prev = state.adjustments[key] ? { ...state.adjustments[key] } : null;
      const curr = state.adjustments[key] || { deducted: 0, hidden: false, checked: false };
      curr.hidden = true;
      state.adjustments[key] = curr;
      saveState(state);
      render();
      showToast(`« ${item.name} » déjà à la maison.`, () => {
        if (prev) state.adjustments[key] = prev;
        else delete state.adjustments[key];
        saveState(state);
        render();
      });
    } else if (action === 'restore-home-item') {
      const key = actionEl.dataset.key;
      if (state.adjustments[key]) {
        state.adjustments[key].hidden = false;
        const item = computeShoppingList().find((i) => i.key === key);
        if (item && item.buyQty <= 0) {
          state.adjustments[key].deducted = 0;
        }
      }
      saveState(state);
      render();
      showToast('Article remis dans la liste de courses.');
    } else if (action === 'delete-manual-item') {
      const id = actionEl.dataset.id;
      const removed = state.manualItems.find((m) => m.id === id);
      state.manualItems = state.manualItems.filter((m) => m.id !== id);
      saveState(state);
      render();
      if (removed) {
        showToast(`« ${removed.name} » supprimé.`, () => {
          state.manualItems.unshift(removed);
          saveState(state);
          render();
        });
      }
    } else if (action === 'toggle-hidden-section') {
      ui.showHiddenSection = !ui.showHiddenSection;
      renderShoppingTab();
    } else if (action === 'toggle-checked-section') {
      ui.showCheckedSection = !ui.showCheckedSection;
      renderShoppingTab();
    } else if (action === 'reset-shopping-confirm') {
      openConfirmModal({
        title: 'Réinitialiser les ajustements ?',
        message: 'Toutes les réductions de stock, les articles « Déjà à la maison » et les coches seront réinitialisés selon votre planning actuel (vos ajouts manuels sont conservés).',
        confirmLabel: 'Réinitialiser',
        onConfirm: () => {
          state.adjustments = {};
          state.manualItems.forEach((m) => { m.checked = false; });
          saveState(state);
          render();
          showToast('Liste de courses réinitialisée.');
        }
      });
    }
  });

  // =========================================================
  // PWA SERVICE WORKER & INSTALL PROMPT
  // =========================================================
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    ui.deferredInstallPrompt = e;
    btnInstallPwa.classList.remove('hidden');
  });

  function triggerPwaInstall() {
    if (!ui.deferredInstallPrompt) return;
    ui.deferredInstallPrompt.prompt();
    ui.deferredInstallPrompt.userChoice.then((choice) => {
      if (choice.outcome === 'accepted') {
        showToast('MiamPlan installé !');
      }
      ui.deferredInstallPrompt = null;
      btnInstallPwa.classList.add('hidden');
      closeModal();
    });
  }

  btnInstallPwa.addEventListener('click', triggerPwaInstall);

  window.addEventListener('appinstalled', () => {
    ui.deferredInstallPrompt = null;
    btnInstallPwa.classList.add('hidden');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      const hadController = Boolean(navigator.serviceWorker.controller);
      let reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController && !reloading) {
          reloading = true;
          window.location.reload();
        }
      });
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((err) => {
        console.warn('Service Worker non enregistré:', err);
      });
    });
  }

  // Initial render
  render();
})();
