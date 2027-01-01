(() => {
  'use strict';

  const STORAGE_KEY = 'miamplan_pwa_state_v1';
  const SYNC_STORAGE_KEY = 'miamplan_pwa_sync_v1';
  const SUPABASE_URL = 'https://epdgeniykfxnwqrmvchl.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_u9HauqBFyvnJbZXUvlbG_Q_yjPwD5jk';
  const SUPABASE_SDK_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.min.js';
  const SYNC_CODE_REGEX = /^MIAM-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/;
  const SYNC_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const TAB_INSTANCE_ID = `tab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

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

  const SHOP_STORES = ['Marché', 'Lidl'];
  const SHOP_STORE_META = {
    'Marché': { icon: '🧺', label: 'Marché', headerClass: 'aisle-header-marche', targetClass: 'target-marche' },
    'Lidl': { icon: '🛒', label: 'Lidl', headerClass: 'aisle-header-lidl', targetClass: 'target-lidl' }
  };

  function getDefaultStoreForAisle(aisle) {
    if (aisle === 'Marché' || aisle === 'Fruits & Légumes' || aisle === 'Viandes & Poissons') {
      return 'Marché';
    }
    return 'Lidl';
  }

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

  const CATEGORY_VISUALS = {
    'Viande': { emoji: '🥩', bg: 'linear-gradient(135deg, #fff1f2, #ffe4e6)', color: '#be123c' },
    'Poisson': { emoji: '🐟', bg: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)', color: '#0369a1' },
    'Végétarien': { emoji: '🥦', bg: 'linear-gradient(135deg, #ecfdf5, #d1fae5)', color: '#047857' },
    'Pâtes & Riz': { emoji: '🍝', bg: 'linear-gradient(135deg, #fffbeb, #fef3c7)', color: '#b45309' },
    'Salade / Léger': { emoji: '🥗', bg: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', color: '#15803d' },
    'Plat mijoté': { emoji: '🍲', bg: 'linear-gradient(135deg, #fff7ed, #ffedd5)', color: '#c2410c' },
    'Autre': { emoji: '🍽️', bg: 'linear-gradient(135deg, #f8fafc, #e2e8f0)', color: '#475569' }
  };

  // French CIQUAL-calibrated nutrition reference (per 100g or 100ml raw, plus unit gram equivalents)
  const NUTRITION_DB = [
    // Viandes & Volailles
    { keys: ['blanc de poulet', 'filet de poulet', 'aiguillette de poulet', 'escalope de poulet', 'poulet'], kcal: 115, prot: 24, piece: 150 },
    { keys: ['cuisse de poulet', 'cuisses de poulet', 'pilon de poulet'], kcal: 155, prot: 20, piece: 160 },
    { keys: ['escalope de dinde', 'filet de dinde', 'blanc de dinde', 'dinde'], kcal: 110, prot: 24, piece: 150 },
    { keys: ['steak hache 15%', 'boeuf hache 15%', 'viande hachee 15%', 'steaks haches 15%'], kcal: 210, prot: 19, piece: 125 },
    { keys: ['steak hache 5%', 'boeuf hache 5%', 'viande hachee 5%', 'steaks haches 5%'], kcal: 125, prot: 21, piece: 125 },
    { keys: ['steak hache', 'steaks haches', 'boeuf hache', 'viande hachee'], kcal: 210, prot: 19, piece: 125 },
    { keys: ['emince de boeuf', 'saute de boeuf', 'roulade de boeuf', 'bavette', 'rumsteck', 'filet de boeuf', 'boeuf'], kcal: 135, prot: 22, piece: 150 },
    { keys: ['filet mignon', 'roti de porc', 'porc maigre', 'porc'], kcal: 140, prot: 22, piece: 150 },
    { keys: ['lapin', 'rables de lapin', 'cuisse de lapin'], kcal: 135, prot: 21, piece: 180 },
    { keys: ['jambon blanc', 'jambon degraisse', 'jambon de dinde', 'jambon de poulet'], kcal: 110, prot: 21, tranche: 40, piece: 40 },
    { keys: ['jambon cru', 'jambon seche', 'jambon serrano', 'jambon de parme', 'prosciutto', 'jambon'], kcal: 230, prot: 28, tranche: 25, piece: 25 },
    { keys: ['bacon', 'allumettes de bacon'], kcal: 130, prot: 20, tranche: 15 },
    { keys: ['lardons', 'lardon'], kcal: 290, prot: 16 },
    { keys: ['saucisse', 'merguez', 'chipolata'], kcal: 250, prot: 15, piece: 65 },
    // Poissons & Fruits de mer
    { keys: ['cabillaud', 'dos de cabillaud', 'colin', 'lieu noir', 'merlu', 'poisson blanc'], kcal: 82, prot: 18, piece: 150 },
    { keys: ['pave de saumon', 'filet de saumon', 'saumon frais', 'saumon fume', 'saumon'], kcal: 195, prot: 20, piece: 140, tranche: 35 },
    { keys: ['thon au naturel', 'thon en boite', 'thon'], kcal: 115, prot: 25, boite: 140 },
    { keys: ['crevettes', 'crevette', 'gambas'], kcal: 95, prot: 20, piece: 12 },
    // Oeufs, Laitages & Fromages
    { keys: ['oeuf dur', 'oeufs durs', 'oeufs', 'oeuf'], kcal: 145, prot: 12.6, piece: 60 },
    { keys: ['yaourt grec 0%', 'yaourt grec', 'skyr'], kcal: 60, prot: 10, cs: 20, cc: 7, piece: 125 },
    { keys: ['fromage blanc 0%', 'fromage blanc'], kcal: 55, prot: 7.5, cs: 20, cc: 7 },
    { keys: ['yaourt nature', 'yaourt'], kcal: 60, prot: 4.5, piece: 125, cs: 20 },
    { keys: ['creme fraiche legere', 'creme liquide legere', 'creme legere', 'creme 4%', 'creme 5%', 'creme 12%', 'creme 15%'], kcal: 135, prot: 2.8, cs: 15, cc: 5 },
    { keys: ['creme fraiche', 'creme liquide', 'creme'], kcal: 290, prot: 2.3, cs: 15, cc: 5 },
    { keys: ['lait de coco leger', 'lait de coco light'], kcal: 85, prot: 1, cs: 15 },
    { keys: ['lait de coco'], kcal: 185, prot: 2, cs: 15 },
    { keys: ['lait ecreme', 'lait demi-ecreme', 'lait'], kcal: 46, prot: 3.3, cs: 15 },
    { keys: ['mozzarella legere', 'mozza legere', 'billes de mozzarella legere'], kcal: 165, prot: 19, piece: 125 },
    { keys: ['mozzarella', 'mozza', 'billes de mozzarella'], kcal: 250, prot: 18, piece: 125 },
    { keys: ['burrata'], kcal: 260, prot: 15, piece: 125 },
    { keys: ['parmesan rape', 'parmesan', 'pecorino'], kcal: 400, prot: 35, cs: 10, cc: 4 },
    { keys: ['emmental allege', 'fromage rape allege', 'gruyere allege'], kcal: 265, prot: 30, cs: 10 },
    { keys: ['emmental', 'gruyere', 'comte', 'fromage rape'], kcal: 380, prot: 28, cs: 10 },
    { keys: ['cheddar'], kcal: 400, prot: 25, tranche: 20 },
    { keys: ['feta'], kcal: 265, prot: 14 },
    { keys: ['mascarpone'], kcal: 415, prot: 4.5, cs: 15 },
    { keys: ['saint moret', 'st moret', 'fromage a tartiner'], kcal: 205, prot: 5.5, cs: 15 },
    { keys: ['beurre allege', 'beurre'], kcal: 720, prot: 0.7, cs: 12, cc: 5 },
    // Feculents, Pains & Legumineuses (poids crus sauf frais/pains)
    { keys: ['pates completes', 'spaghetti complets', 'penne completes', 'coquillettes', 'spaghetti', 'tagliatelles', 'penne', 'fusilli', 'cannellonis', 'cannelloni', 'pates'], kcal: 350, prot: 12.5, piece: 15 },
    { keys: ['spaetzle', 'spatzle', 'spaetzele'], kcal: 210, prot: 8 },
    { keys: ['ravioles du dauphine', 'ravioles', 'raviole'], kcal: 245, prot: 9.5 },
    { keys: ['riz basmati', 'riz complet', 'riz a sushi', 'riz vinaigre', 'riz'], kcal: 350, prot: 7.5 },
    { keys: ['semoule complete', 'semoule', 'couscous'], kcal: 355, prot: 12 },
    { keys: ['ebly', 'ble'], kcal: 345, prot: 12 },
    { keys: ['patate douce', 'patates douces'], kcal: 86, prot: 1.6, piece: 250 },
    { keys: ['pommes de terre', 'pomme de terre', 'grenaille'], kcal: 80, prot: 2, piece: 150 },
    { keys: ['wrap complet', 'tortilla complete', 'wrap', 'tortilla', 'galette de ble'], kcal: 295, prot: 8.5, piece: 60 },
    { keys: ['pain burger complet', 'pain burger', 'bun complet', 'bun'], kcal: 265, prot: 9, piece: 65 },
    { keys: ['pain de mie complet', 'pain complet', 'pain de campagne', 'pain'], kcal: 250, prot: 9, tranche: 35, piece: 35 },
    { keys: ['pate a pizza fine', 'pate a pizza'], kcal: 265, prot: 8, piece: 230 },
    { keys: ['farine', 'maizena', 'fecule'], kcal: 355, prot: 10, cs: 12, cc: 4 },
    { keys: ['flocons d\'avoine', 'avoine'], kcal: 375, prot: 13.5, cs: 10 },
    { keys: ['chapelure'], kcal: 370, prot: 12, cs: 10, cc: 4 },
    { keys: ['lentilles corail', 'lentilles vertes', 'lentilles'], kcal: 335, prot: 24 },
    { keys: ['haricots rouges'], kcal: 115, prot: 8, boite: 250 },
    { keys: ['edamame'], kcal: 122, prot: 11.5 },
    { keys: ['mais doux', 'mais'], kcal: 95, prot: 3.2, boite: 140, cs: 15 },
    // Legumes & Fruits
    { keys: ['brocolis', 'brocoli'], kcal: 34, prot: 2.8, piece: 350 },
    { keys: ['chou rouge', 'chou blanc', 'chou-fleur', 'chou'], kcal: 31, prot: 1.4, piece: 800 },
    { keys: ['ratatouille'], kcal: 45, prot: 1.4, boite: 400 },
    { keys: ['courgettes', 'courgette'], kcal: 17, prot: 1.2, piece: 200 },
    { keys: ['courge butternut', 'butternut', 'potimarron'], kcal: 45, prot: 1, piece: 800 },
    { keys: ['aubergines', 'aubergine'], kcal: 25, prot: 1, piece: 250 },
    { keys: ['poivrons', 'poivron'], kcal: 26, prot: 0.9, piece: 150 },
    { keys: ['carottes', 'carotte'], kcal: 40, prot: 0.8, piece: 80 },
    { keys: ['tomates cerises', 'tomate cerise', 'tomates', 'tomate'], kcal: 18, prot: 0.9, piece: 120 },
    { keys: ['concentre de tomate'], kcal: 82, prot: 4.3, cs: 15, cc: 5 },
    { keys: ['sauce tomate', 'coulis de tomate', 'tomates concassees', 'pulpe de tomate', 'passata'], kcal: 35, prot: 1.5, boite: 400, cs: 15 },
    { keys: ['haricots verts'], kcal: 31, prot: 1.8 },
    { keys: ['champignons de paris', 'champignons', 'champignon'], kcal: 22, prot: 3.1 },
    { keys: ['epinards frais', 'epinards', 'epinard'], kcal: 23, prot: 2.9 },
    { keys: ['concombre'], kcal: 15, prot: 0.7, piece: 300 },
    { keys: ['salade verte', 'roquette', 'mache', 'laitue', 'salade'], kcal: 16, prot: 1.4, piece: 150 },
    { keys: ['oignon rouge', 'oignons', 'oignon', 'echalote', 'echalotes'], kcal: 40, prot: 1.1, piece: 100 },
    { keys: ['gousse d\'ail', 'gousses d\'ail', 'ail'], kcal: 140, prot: 6, piece: 5, cc: 3 },
    { keys: ['legumes de saison', 'legumes'], kcal: 32, prot: 1.6 },
    { keys: ['avocat'], kcal: 160, prot: 2, piece: 140 },
    { keys: ['melon'], kcal: 34, prot: 0.8, piece: 600 },
    { keys: ['mangue'], kcal: 60, prot: 0.8, piece: 250 },
    { keys: ['abricots secs', 'abricot sec'], kcal: 240, prot: 3.4, piece: 15 },
    { keys: ['abricots', 'abricot'], kcal: 48, prot: 1.4, piece: 50 },
    { keys: ['airelles rouges', 'airelles', 'cranberries'], kcal: 160, prot: 0.4, cs: 20, cc: 7 },
    { keys: ['jus de citron', 'citron'], kcal: 29, prot: 1.1, piece: 50, cs: 15, cc: 5 },
    // Huiles, Sauces & Condiments
    { keys: ['huile d\'olive', 'huile de sesame', 'huile'], kcal: 884, prot: 0, cs: 10, cc: 4 },
    { keys: ['pesto', 'pesto basilic'], kcal: 420, prot: 5, cs: 15, cc: 5 },
    { keys: ['sauce teriyaki'], kcal: 110, prot: 4, cs: 15, cc: 5 },
    { keys: ['sauce soja'], kcal: 60, prot: 8, cs: 15, cc: 5 },
    { keys: ['moutarde'], kcal: 150, prot: 7, cs: 15, cc: 5 },
    { keys: ['miel'], kcal: 304, prot: 0.3, cs: 20, cc: 7 },
    { keys: ['sucre en poudre', 'sucre'], kcal: 400, prot: 0, cs: 12, cc: 4 },
    { keys: ['vinaigre balsamique', 'vinaigre de riz', 'vinaigre'], kcal: 88, prot: 0.5, cs: 15, cc: 5 },
    { keys: ['graines de sesame', 'sesame'], kcal: 570, prot: 18, cs: 10, cc: 4 },
    { keys: ['cornichon', 'cornichons'], kcal: 16, prot: 0.6, piece: 12 },
    { keys: ['vin rouge', 'cotes du rhone', 'vin blanc'], kcal: 35, prot: 0.1, cs: 15 },
    { keys: ['bouillon de legumes', 'bouillon', 'cube de bouillon'], kcal: 5, prot: 0.2, piece: 10, cs: 15 },
    { keys: ['curry', 'paprika', 'cumin', 'curcuma', 'piment', 'epices', 'herbes', 'bouquet garni', 'laurier', 'persil', 'basilic', 'ciboulette', 'coriandre', 'thym', 'romarin', 'origan', 'menthe', 'aneth', 'sel', 'poivre', 'muscade', 'cannelle'], kcal: 0, prot: 0, cc: 2, cs: 5, piece: 5 }
  ];

  function stripAccents(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/œ/g, 'oe')
      .replace(/æ/g, 'ae')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function lookupNutritionEntry(name) {
    const norm = stripAccents(name);
    if (!norm) return null;
    let best = null;
    let bestLen = 0;
    for (let i = 0; i < NUTRITION_DB.length; i++) {
      const entry = NUTRITION_DB[i];
      for (let j = 0; j < entry.keys.length; j++) {
        const key = entry.keys[j];
        if (norm === key) return entry;
        if (norm.includes(key) && key.length > bestLen) {
          best = entry;
          bestLen = key.length;
        }
      }
    }
    return best;
  }

  function ingredientToGrams(ing, entry) {
    const qty = Number(ing.quantity) || 0;
    if (qty <= 0) return 0;
    const unit = ing.unit || 'g';
    if (unit === 'g' || unit === 'ml') return qty;
    if (unit === 'kg' || unit === 'L') return qty * 1000;
    if (unit === 'c. à soupe') return qty * (entry?.cs ?? 15);
    if (unit === 'c. à café') return qty * (entry?.cc ?? 5);
    if (unit === 'pincée') return qty * 1;
    if (unit === 'tranche(s)') return qty * (entry?.tranche ?? 30);
    if (unit === 'boîte(s)') return qty * (entry?.boite ?? 250);
    if (unit === 'pièce(s)') return qty * (entry?.piece ?? 100);
    return qty;
  }

  function computeIngredientNutrition(ing) {
    const entry = lookupNutritionEntry(ing?.name);
    if (!entry) return { matched: false, kcal: 0, prot: 0 };
    const grams = ingredientToGrams(ing, entry);
    return {
      matched: true,
      kcal: (grams / 100) * entry.kcal,
      prot: (grams / 100) * entry.prot
    };
  }

  function computeRecipeNutrition(recipe) {
    const servings = Math.max(1, Number(recipe?.servings) || 2);
    let totalKcal = 0;
    let totalProt = 0;
    const unmatched = [];
    (recipe?.ingredients || []).forEach((ing) => {
      if (!ing || !String(ing.name || '').trim()) return;
      const res = computeIngredientNutrition(ing);
      if (res.matched) {
        totalKcal += res.kcal;
        totalProt += res.prot;
      } else {
        unmatched.push(ing.name.trim());
      }
    });
    return {
      kcalPerPerson: Math.round(totalKcal / servings),
      protPerPerson: Math.round(totalProt / servings),
      totalKcal: Math.round(totalKcal),
      totalProt: Math.round(totalProt),
      unmatched
    };
  }

  function renderRecipeThumb(recipe, sizeClass = 'recipe-thumb') {
    if (recipe.image) {
      return `<img class="${sizeClass}" src="${esc(recipe.image)}" alt="${esc(recipe.name)}" loading="lazy" />`;
    }
    const vis = CATEGORY_VISUALS[recipe.category] || CATEGORY_VISUALS['Autre'];
    const fontSize = sizeClass === 'picker-thumb' ? '1.35rem' : '1.9rem';
    return `<div class="${sizeClass === 'picker-thumb' ? 'picker-thumb' : 'recipe-thumb-placeholder'}" style="background:${vis.bg};color:${vis.color};display:flex;align-items:center;justify-content:center;font-size:${fontSize};" aria-hidden="true">${vis.emoji}</div>`;
  }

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
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>',
    cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>'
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
          { id: 'ing_3a', name: 'Bœuf haché 15%', quantity: 500, unit: 'g', aisle: 'Viandes & Poissons' },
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

  function normalizeState(parsed) {
    if (!parsed || !Array.isArray(parsed.recipes) || !parsed.plan || typeof parsed.plan !== 'object') {
      return null;
    }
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
      adjustments: parsed.adjustments && typeof parsed.adjustments === 'object' ? parsed.adjustments : {},
      manualItems: Array.isArray(parsed.manualItems) ? parsed.manualItems : []
    };
  }

  function createDemoState() {
    const plan = createEmptyPlan();
    plan.lundi.soir = { recipeId: 'rec_demo_1', multiplier: 1 };
    plan.mardi.soir = { recipeId: 'rec_demo_3', multiplier: 1 };
    return {
      version: 1,
      recipes: getDemoRecipes(),
      plan,
      adjustments: {},
      manualItems: []
    };
  }

  function loadSyncMeta() {
    try {
      const raw = localStorage.getItem(SYNC_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            syncCode: typeof parsed.syncCode === 'string' && SYNC_CODE_REGEX.test(parsed.syncCode) ? parsed.syncCode : null,
            deviceId: typeof parsed.deviceId === 'string' && parsed.deviceId ? parsed.deviceId : uid('dev'),
            revision: Number(parsed.revision) || 0,
            dirty: Boolean(parsed.dirty),
            lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null
          };
        }
      }
    } catch (err) {
      console.error('Erreur chargement config sync:', err);
    }
    const fresh = {
      syncCode: null,
      deviceId: uid('dev'),
      revision: 0,
      dirty: false,
      lastSyncedAt: null
    };
    saveSyncMeta(fresh);
    return fresh;
  }

  function saveSyncMeta(meta) {
    try {
      localStorage.setItem(SYNC_STORAGE_KEY, JSON.stringify(meta));
    } catch (err) {
      console.error('Erreur sauvegarde config sync:', err);
    }
  }

  function getInitialState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const normalized = normalizeState(JSON.parse(raw));
        if (normalized) return normalized;
      }
    } catch (err) {
      console.error('Erreur chargement localStorage:', err);
    }

    // First launch: prefill with 4 realistic recipes + 2 planned meals so user sees everything in action right away
    const freshState = createDemoState();
    saveState(freshState, { skipSync: true });
    return freshState;
  }

  let syncMeta = loadSyncMeta();
  const syncRuntime = {
    status: syncMeta.syncCode ? 'connecting' : 'disconnected',
    errorMessage: '',
    client: null,
    channel: null,
    sdkPromise: null,
    pushTimer: null,
    pushing: false,
    pendingPush: false
  };

  function saveState(nextState, options = {}) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (err) {
      console.error('Erreur sauvegarde localStorage:', err);
      showToast('Impossible de sauvegarder (stockage plein).');
      return;
    }
    if (!options.skipSync && syncMeta && syncMeta.syncCode) {
      syncMeta.dirty = true;
      saveSyncMeta(syncMeta);
      scheduleCloudPush();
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
    quickAddAisle: 'Lidl',
    showQuickAddOptions: false,
    deferredInstallPrompt: null,
    openModalType: null
  };

  // DOM References
  const mainEl = document.getElementById('main-content');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');
  const btnOpenSync = document.getElementById('btn-open-sync');
  const syncStatusLabel = document.getElementById('sync-status-label');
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
      const defaultStore = getDefaultStoreForAisle(entry.aisle);
      const store = SHOP_STORES.includes(adj.store) ? adj.store : defaultStore;

      items.push({
        ...entry,
        store,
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
      const store = SHOP_STORES.includes(m.store)
        ? m.store
        : getDefaultStoreForAisle(m.aisle);
      items.push({
        key: m.id,
        isManual: true,
        id: m.id,
        name: m.name,
        unit: m.unit || 'pièce(s)',
        aisle: AISLES.includes(m.aisle) ? m.aisle : 'Autre',
        store,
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
      if (ui.recipeFilter === 'high-prot') {
        const nut = computeRecipeNutrition(r);
        if (nut.protPerPerson < 35) return false;
      }
      if (ui.recipeFilter === 'light') {
        const nut = computeRecipeNutrition(r);
        if (nut.kcalPerPerson === 0 || nut.kcalPerPerson > 500) return false;
      }
      if (
        ui.recipeFilter !== 'all' &&
        ui.recipeFilter !== 'fast' &&
        ui.recipeFilter !== 'high-prot' &&
        ui.recipeFilter !== 'light' &&
        r.category !== ui.recipeFilter
      ) {
        return false;
      }
      if (!q) return true;
      const inName = r.name.toLowerCase().includes(q);
      const inNotes = (r.notes || '').toLowerCase().includes(q);
      const inIng = (r.ingredients || []).some((i) => i.name.toLowerCase().includes(q));
      return inName || inNotes || inIng;
    });

    const filterChips = [
      { id: 'all', label: 'Toutes' },
      { id: 'high-prot', label: '💪 Protéiné (≥ 35g)' },
      { id: 'light', label: '🥗 Léger (≤ 500 kcal)' },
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
        const nut = computeRecipeNutrition(r);
        html += `
          <article class="card recipe-card" data-recipe-id="${esc(r.id)}">
            <div class="recipe-card-top" data-action="view-recipe" data-id="${esc(r.id)}" style="cursor:pointer;">
              ${renderRecipeThumb(r, 'recipe-thumb')}
              <div style="min-width:0;flex:1;">
                <h2 class="recipe-title">${esc(r.name)}</h2>
                <div class="recipe-meta">
                  <span class="pill pill-green">${esc(r.category || 'Autre')}</span>
                  ${nut.kcalPerPerson > 0 ? `<span class="pill pill-kcal">🔥 ${nut.kcalPerPerson} kcal</span>` : ''}
                  ${nut.protPerPerson > 0 ? `<span class="pill pill-prot">💪 ${nut.protPerPerson} g prot</span>` : ''}
                  ${r.prepTime ? `<span class="pill">${ICONS.clock.replace('width="24"', '').replace('<svg', '<svg style="width:12px;height:12px;"')} ${esc(r.prepTime)} min</span>` : ''}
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
      const midiRec = dayData.midi ? getRecipeById(dayData.midi.recipeId) : null;
      const soirRec = dayData.soir ? getRecipeById(dayData.soir.recipeId) : null;
      let dayKcal = 0;
      let dayProt = 0;
      if (midiRec) {
        const n = computeRecipeNutrition(midiRec);
        dayKcal += n.kcalPerPerson;
        dayProt += n.protPerPerson;
      }
      if (soirRec) {
        const n = computeRecipeNutrition(soirRec);
        dayKcal += n.kcalPerPerson;
        dayProt += n.protPerPerson;
      }
      html += `
        <section class="card day-card">
          <div class="day-header">
            <h2 class="day-name">${esc(day.label)}</h2>
            ${dayKcal > 0 ? `<span class="day-macros">🔥 ${dayKcal} kcal • 💪 ${dayProt} g</span>` : ''}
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
    const nut = computeRecipeNutrition(recipe);

    return `
      <div class="meal-slot">
        <div class="slot-label">${slotIcon} ${label}</div>
        <div class="slot-filled">
          <div class="slot-filled-top">
            <button type="button" class="slot-recipe-btn" data-action="open-picker" data-day="${dayKey}" data-slot="${slotName}" title="Changer de recette">
              <span class="slot-recipe-name">${esc(recipe.name)}</span>
              <span class="slot-recipe-sub">${nut.kcalPerPerson > 0 ? `🔥 ${nut.kcalPerPerson} kcal • 💪 ${nut.protPerPerson}g` : esc(recipe.category || 'Recette')}${recipe.prepTime ? ` • ${esc(recipe.prepTime)} min` : ''}</span>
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
            ${SHOP_STORES.map((s) => `<option value="${esc(s)}" ${s === ui.quickAddAisle ? 'selected' : ''}>${SHOP_STORE_META[s].icon} ${esc(s)}</option>`).join('')}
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
      html += `<div class="swipe-tip">↔️ Glissez un article à gauche ou à droite pour le passer entre <strong>Marché</strong> et <strong>Lidl</strong></div>`;
      // Group active items into 2 stores: Marché & Lidl
      SHOP_STORES.forEach((store) => {
        const group = activeItems
          .filter((i) => i.store === store)
          .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
        if (group.length === 0) return;
        const meta = SHOP_STORE_META[store];

        html += `
          <section class="aisle-group" data-store-group="${esc(store)}">
            <div class="aisle-header ${meta.headerClass}">
              <h2 class="aisle-title"><span>${meta.icon}</span> ${esc(meta.label)}</h2>
              <span class="aisle-count">${group.length}</span>
            </div>
            <div class="shop-list">
              ${group.map((item) => renderShoppingItem(item, true)).join('')}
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

  function renderShoppingItem(item, swipeable = false) {
    const qtyLabel = `${formatQty(item.buyQty)} ${item.unit}`;
    const hasStockReduction = !item.isManual && item.deducted > 0;
    const hasExtraBoost = !item.isManual && item.deducted < 0;
    const targetStore = item.store === 'Marché' ? 'Lidl' : 'Marché';
    const targetMeta = SHOP_STORE_META[targetStore];

    const cardHtml = `
      <div class="card shop-item ${swipeable ? 'shop-swipe-item' : ''} ${item.checked ? 'is-checked' : ''}" ${swipeable ? `data-swipe-key="${esc(item.key)}" data-swipe-manual="${item.isManual ? '1' : '0'}" data-swipe-target="${esc(targetStore)}"` : ''}>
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

    if (!swipeable) return cardHtml;

    return `
      <div class="shop-swipe-wrap">
        <div class="shop-swipe-bg ${targetMeta.targetClass}" aria-hidden="true">
          <span>${targetMeta.icon} ${esc(targetStore)} →</span>
          <span>← ${targetMeta.icon} ${esc(targetStore)}</span>
        </div>
        ${cardHtml}
      </div>
    `;
  }

  function moveShoppingItemStore(key, isManual, nextStore) {
    const allItems = computeShoppingList();
    const item = allItems.find((i) => i.key === key);
    if (!item || !SHOP_STORES.includes(nextStore) || item.store === nextStore) return;
    const prevStore = item.store;

    if (isManual) {
      const target = state.manualItems.find((m) => m.id === key);
      if (!target) return;
      target.store = nextStore;
      target.aisle = nextStore;
    } else {
      const curr = state.adjustments[key] || { deducted: 0, hidden: false, checked: false };
      curr.store = nextStore;
      state.adjustments[key] = curr;
    }

    saveState(state);
    render();
    showToast(`« ${item.name} » déplacé vers ${nextStore}.`, () => {
      if (isManual) {
        const target = state.manualItems.find((m) => m.id === key);
        if (target) {
          target.store = prevStore;
          target.aisle = prevStore;
        }
      } else if (state.adjustments[key]) {
        state.adjustments[key].store = prevStore;
      }
      saveState(state);
      render();
    });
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
        const chosenStore = SHOP_STORES.includes(ui.quickAddAisle) ? ui.quickAddAisle : 'Lidl';
        state.manualItems.unshift({
          id: uid('man'),
          name: name.charAt(0).toUpperCase() + name.slice(1),
          quantity: !Number.isNaN(qty) && qty > 0 ? roundQty(qty) : 1,
          unit: ui.quickAddUnit || 'pièce(s)',
          aisle: chosenStore,
          store: chosenStore,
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
  function openModal(html, modalType = null) {
    ui.openModalType = modalType;
    modalRoot.innerHTML = `<div class="modal-sheet">${html}</div>`;
    modalRoot.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    ui.openModalType = null;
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
    const nut = computeRecipeNutrition(r);

    openModal(`
      <div class="modal-header">
        <h3 class="modal-title">${esc(r.name)}</h3>
        <button type="button" class="modal-close" data-close-modal aria-label="Fermer">${ICONS.x}</button>
      </div>
      <div class="modal-body">
        ${r.image ? `<img class="detail-hero-img" src="${esc(r.image)}" alt="${esc(r.name)}" />` : ''}

        <div class="recipe-meta" style="margin-top:0;margin-bottom:12px;">
          <span class="pill pill-green">${esc(r.category || 'Autre')}</span>
          ${r.prepTime ? `<span class="pill">${esc(r.prepTime)} min</span>` : ''}
          <span class="pill">Pour ${esc(r.servings || 2)} personnes</span>
        </div>

        <div class="nutrition-banner">
          <div class="nutrition-stat is-kcal">
            <span class="nutrition-stat-val">🔥 ${nut.kcalPerPerson} kcal</span>
            <span class="nutrition-stat-lbl">par personne (estimé)</span>
          </div>
          <div class="nutrition-stat is-prot">
            <span class="nutrition-stat-val">💪 ${nut.protPerPerson} g prot.</span>
            <span class="nutrition-stat-lbl">par personne (estimé)</span>
          </div>
        </div>

        <h4 style="margin:0 0 8px;font-size:0.88rem;text-transform:uppercase;color:var(--text-muted);letter-spacing:0.04em;">Ingrédients</h4>
        <ul class="detail-ingredients">
          ${(r.ingredients || []).map((ing) => {
            const ingNut = computeIngredientNutrition(ing);
            const subNut = ingNut.matched && (Math.round(ingNut.kcal) > 0 || Math.round(ingNut.prot) > 0)
              ? `${Math.round(ingNut.kcal)} kcal • ${Math.round(ingNut.prot)}g prot`
              : ing.aisle;
            return `
            <li>
              <span><strong>${esc(ing.name)}</strong> <span style="font-size:0.75rem;color:var(--text-muted);">(${esc(subNut)})</span></span>
              <span class="pill pill-green">${formatQty(ing.quantity)} ${esc(ing.unit)}</span>
            </li>
          `;
          }).join('')}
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

          <div class="nutrition-live-box" id="rf-live-nutrition">
            <div class="nutrition-live-row">
              <span style="font-size:0.8rem;font-weight:750;color:var(--text-secondary);">Valeurs estimées / pers.</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <span class="pill pill-kcal" id="rf-live-kcal">🔥 0 kcal</span>
                <span class="pill pill-prot" id="rf-live-prot">💪 0 g prot</span>
              </div>
            </div>
            <div class="nutrition-live-hint hidden" id="rf-live-hint"></div>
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
    const liveKcalEl = document.getElementById('rf-live-kcal');
    const liveProtEl = document.getElementById('rf-live-prot');
    const liveHintEl = document.getElementById('rf-live-hint');

    function updateLiveNutritionPreview() {
      const servingsVal = parseInt(servingsInput.value, 10);
      const servings = !Number.isNaN(servingsVal) && servingsVal > 0 ? servingsVal : 2;
      const previewIngredients = [];
      listEl.querySelectorAll('.ingredient-row-card').forEach((row) => {
        const ingName = row.querySelector('.ing-name').value.trim();
        const ingQty = parseFloat(row.querySelector('.ing-qty').value);
        const ingUnit = row.querySelector('.ing-unit').value;
        if (ingName && !Number.isNaN(ingQty) && ingQty > 0) {
          previewIngredients.push({ name: ingName, quantity: ingQty, unit: ingUnit });
        }
      });
      const nut = computeRecipeNutrition({ servings, ingredients: previewIngredients });
      if (liveKcalEl) liveKcalEl.textContent = `🔥 ${nut.kcalPerPerson} kcal`;
      if (liveProtEl) liveProtEl.textContent = `💪 ${nut.protPerPerson} g prot`;
      if (liveHintEl) {
        if (nut.unmatched.length > 0) {
          liveHintEl.textContent = `Non reconnu dans la table : ${nut.unmatched.slice(0, 3).join(', ')}`;
          liveHintEl.classList.remove('hidden');
        } else {
          liveHintEl.classList.add('hidden');
        }
      }
    }

    if (servingsInput && ingLabel) {
      servingsInput.addEventListener('input', () => {
        const val = parseInt(servingsInput.value, 10);
        ingLabel.textContent = `Ingrédients (pour ${!Number.isNaN(val) && val > 0 ? val : 2} pers.)`;
        updateLiveNutritionPreview();
      });
    }

    listEl.addEventListener('input', updateLiveNutritionPreview);
    listEl.addEventListener('change', updateLiveNutritionPreview);

    function attachRemoveHandlers() {
      listEl.querySelectorAll('.btn-remove-ing').forEach((btn) => {
        btn.onclick = () => {
          const rows = listEl.querySelectorAll('.ingredient-row-card');
          if (rows.length <= 1) {
            showToast('Une recette doit contenir au moins un ingrédient.');
            return;
          }
          btn.closest('.ingredient-row-card').remove();
          updateLiveNutritionPreview();
        };
      });
    }

    attachRemoveHandlers();
    updateLiveNutritionPreview();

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
        ingredients,
        ...(draft.image ? { image: draft.image } : {})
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

      listContainer.innerHTML = matches.map((r) => {
        const nut = computeRecipeNutrition(r);
        return `
        <button type="button" class="picker-item" data-pick-recipe-id="${esc(r.id)}">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
            ${renderRecipeThumb(r, 'picker-thumb')}
            <div style="min-width:0;">
              <div style="font-weight:750;font-size:0.92rem;">${esc(r.name)}</div>
              <div style="font-size:0.76rem;color:var(--text-muted);margin-top:2px;">
                ${nut.kcalPerPerson > 0 ? `🔥 ${nut.kcalPerPerson} kcal • 💪 ${nut.protPerPerson}g` : esc(r.category || 'Recette')}${r.prepTime ? ` • ${esc(r.prepTime)} min` : ''}
              </div>
            </div>
          </div>
          <span class="pill pill-green">Choisir</span>
        </button>
      `;
      }).join('');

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
          <div class="form-group">
            <label class="form-label" for="eq-input">Quantité à acheter (${esc(item.unit)})</label>
            <input id="eq-input" class="input" type="number" step="any" min="0" value="${roundQty(item.buyQty)}" required />
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="eq-store">Catégorie courses</label>
            <select id="eq-store" class="select">
              ${SHOP_STORES.map((s) => `<option value="${esc(s)}" ${s === item.store ? 'selected' : ''}>${SHOP_STORE_META[s].icon} ${esc(s)}</option>`).join('')}
            </select>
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
      const storeSelect = document.getElementById('eq-store');
      const nextStore = storeSelect && SHOP_STORES.includes(storeSelect.value) ? storeSelect.value : item.store;

      if (item.isManual) {
        const target = state.manualItems.find((m) => m.id === item.id);
        if (target) {
          if (val === 0) {
            state.manualItems = state.manualItems.filter((m) => m.id !== item.id);
          } else {
            target.quantity = roundQty(val);
            target.store = nextStore;
            target.aisle = nextStore;
          }
        }
      } else {
        const current = state.adjustments[item.key] || { deducted: 0, hidden: false, checked: false };
        current.deducted = roundQty(item.requiredQty - val);
        current.hidden = val <= 0;
        current.store = nextStore;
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
          <h4>Synchronisation temps réel (2 téléphones)</h4>
          <p>${syncMeta.syncCode
            ? `Connecté au foyer <strong>${esc(syncMeta.syncCode)}</strong>. Toutes vos modifications sont partagées en direct entre vos appareils.`
            : 'Connectez votre iPhone et votre Google Pixel avec un simple Code foyer pour synchroniser recettes, planning et courses en direct.'}</p>
          <button type="button" class="btn ${syncMeta.syncCode ? 'btn-soft' : 'btn-primary'} btn-sm btn-full" id="btn-settings-open-sync">
            ${ICONS.cloud} ${syncMeta.syncCode ? 'Gérer la synchronisation foyer' : 'Activer la synchronisation foyer'}
          </button>
        </div>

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

    document.getElementById('btn-settings-open-sync').addEventListener('click', () => {
      openSyncModal();
    });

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
          state = createDemoState();
          saveState(state);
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
        const normalized = normalizeState(parsed);
        if (!normalized) {
          throw new Error('Format invalide');
        }
        openConfirmModal({
          title: 'Importer cette sauvegarde ?',
          message: `Ce fichier contient ${normalized.recipes.length} recette(s). L'import remplacera vos données actuelles.`,
          confirmLabel: 'Importer',
          onConfirm: () => {
            state = normalized;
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

  // Horizontal swipe gesture on shopping items (Marché <-> Lidl)
  let lastSwipeAt = 0;
  let activeSwipe = null;
  const SWIPE_THRESHOLD = 72;

  mainEl.addEventListener('pointerdown', (e) => {
    if (ui.activeTab !== 'shopping') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const itemEl = e.target.closest('.shop-swipe-item');
    if (!itemEl) return;
    const wrapEl = itemEl.closest('.shop-swipe-wrap');
    if (!wrapEl) return;

    activeSwipe = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastDx: 0,
      locked: null,
      vibrated: false,
      itemEl,
      wrapEl,
      key: itemEl.dataset.swipeKey,
      isManual: itemEl.dataset.swipeManual === '1',
      targetStore: itemEl.dataset.swipeTarget
    };
  });

  window.addEventListener('pointermove', (e) => {
    if (!activeSwipe || e.pointerId !== activeSwipe.pointerId) return;
    const dx = e.clientX - activeSwipe.startX;
    const dy = e.clientY - activeSwipe.startY;

    if (!activeSwipe.locked) {
      if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
        activeSwipe.locked = 'y';
        return;
      }
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        activeSwipe.locked = 'x';
        activeSwipe.wrapEl.classList.add('is-swiping');
        activeSwipe.itemEl.style.transition = 'none';
      } else {
        return;
      }
    }

    if (activeSwipe.locked !== 'x') return;

    const clamped = Math.max(-160, Math.min(160, dx));
    activeSwipe.lastDx = clamped;
    activeSwipe.itemEl.style.transform = `translateX(${clamped}px)`;

    const ready = Math.abs(clamped) >= SWIPE_THRESHOLD;
    activeSwipe.wrapEl.classList.toggle('is-ready', ready);
    if (ready && !activeSwipe.vibrated) {
      activeSwipe.vibrated = true;
      if (navigator.vibrate) {
        try { navigator.vibrate(10); } catch {}
      }
    } else if (!ready) {
      activeSwipe.vibrated = false;
    }
  });

  function finishActiveSwipe(e, cancelled = false) {
    if (!activeSwipe || (e && e.pointerId !== activeSwipe.pointerId)) return;
    const sw = activeSwipe;
    activeSwipe = null;

    if (sw.locked !== 'x') return;
    lastSwipeAt = Date.now();

    const shouldMove = !cancelled && Math.abs(sw.lastDx) >= SWIPE_THRESHOLD;
    if (shouldMove) {
      sw.itemEl.style.transition = 'transform 0.16s ease-out';
      sw.itemEl.style.transform = `translateX(${sw.lastDx > 0 ? '110%' : '-110%'})`;
      setTimeout(() => {
        moveShoppingItemStore(sw.key, sw.isManual, sw.targetStore);
      }, 155);
    } else {
      sw.itemEl.style.transition = 'transform 0.2s ease';
      sw.itemEl.style.transform = 'translateX(0)';
      sw.wrapEl.classList.remove('is-swiping', 'is-ready');
    }
  }

  window.addEventListener('pointerup', (e) => finishActiveSwipe(e, false));
  window.addEventListener('pointercancel', (e) => finishActiveSwipe(e, true));

  mainEl.addEventListener('click', (e) => {
    if (Date.now() - lastSwipeAt < 250) return;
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

  // =========================================================
  // REALTIME HOUSEHOLD SYNC (SUPABASE OFFLINE-FIRST)
  // =========================================================
  function generateSyncCode() {
    const bytes = new Uint8Array(12);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    let chars = '';
    for (let i = 0; i < 12; i++) {
      chars += SYNC_ALPHABET[bytes[i] % SYNC_ALPHABET.length];
    }
    return `MIAM-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
  }

  function normalizeSyncCode(raw) {
    return String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  }

  function buildShareLink(code) {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?sync=${encodeURIComponent(code)}`;
  }

  function formatSyncTime(iso) {
    if (!iso) return 'Jamais';
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return 'À l\'instant';
      return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'À l\'instant';
    }
  }

  function updateSyncPill() {
    if (!btnOpenSync || !syncStatusLabel) return;
    btnOpenSync.classList.remove('is-connected', 'is-syncing', 'is-offline', 'is-error');

    if (!syncMeta.syncCode) {
      syncStatusLabel.textContent = 'Sync';
      btnOpenSync.title = 'Activer la synchronisation foyer';
      return;
    }

    if (syncRuntime.status === 'connected') {
      btnOpenSync.classList.add('is-connected');
      syncStatusLabel.textContent = 'Direct';
      btnOpenSync.title = `Synchronisé en direct (${syncMeta.syncCode})`;
    } else if (syncRuntime.status === 'connecting' || syncRuntime.status === 'syncing') {
      btnOpenSync.classList.add('is-syncing');
      syncStatusLabel.textContent = 'Synchro…';
      btnOpenSync.title = 'Synchronisation en cours…';
    } else if (syncRuntime.status === 'offline') {
      btnOpenSync.classList.add('is-offline');
      syncStatusLabel.textContent = 'Hors-ligne';
      btnOpenSync.title = 'Hors-ligne — vos modifications seront envoyées dès le retour du réseau';
    } else if (syncRuntime.status === 'error') {
      btnOpenSync.classList.add('is-error');
      syncStatusLabel.textContent = 'Sync !';
      btnOpenSync.title = syncRuntime.errorMessage || 'Erreur de synchronisation';
    } else {
      syncStatusLabel.textContent = 'Sync';
    }
  }

  function setSyncStatus(nextStatus, errorMessage = '') {
    syncRuntime.status = nextStatus;
    syncRuntime.errorMessage = errorMessage;
    updateSyncPill();
    if (ui.openModalType === 'sync') {
      const banner = document.getElementById('sync-modal-status-banner');
      if (banner) {
        updateSyncBannerElement(banner);
      }
    }
  }

  function updateSyncBannerElement(banner) {
    banner.classList.remove('is-offline', 'is-error');
    if (syncRuntime.status === 'connected') {
      banner.textContent = `Connecté en temps réel • Dernière synchro : ${formatSyncTime(syncMeta.lastSyncedAt)}`;
    } else if (syncRuntime.status === 'syncing' || syncRuntime.status === 'connecting') {
      banner.textContent = 'Synchronisation en cours avec le foyer…';
    } else if (syncRuntime.status === 'offline') {
      banner.classList.add('is-offline');
      banner.textContent = syncMeta.dirty
        ? 'Hors-ligne — modifications enregistrées localement et en attente d\'envoi.'
        : 'Hors-ligne — reconnexion automatique dès le retour du réseau.';
    } else if (syncRuntime.status === 'error') {
      banner.classList.add('is-error');
      banner.textContent = syncRuntime.errorMessage || 'Erreur de synchronisation. Réessayez dans un instant.';
    } else {
      banner.textContent = 'Synchronisation prête.';
    }
  }

  function loadSupabaseSdk() {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      return Promise.resolve(window.supabase);
    }
    if (syncRuntime.sdkPromise) return syncRuntime.sdkPromise;

    syncRuntime.sdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SUPABASE_SDK_URL;
      script.async = true;
      const timer = setTimeout(() => {
        syncRuntime.sdkPromise = null;
        reject(new Error('Délai de chargement dépassé (hors-ligne)'));
      }, 10000);
      script.onload = () => {
        clearTimeout(timer);
        if (window.supabase && typeof window.supabase.createClient === 'function') {
          resolve(window.supabase);
        } else {
          syncRuntime.sdkPromise = null;
          reject(new Error('SDK Supabase indisponible'));
        }
      };
      script.onerror = () => {
        clearTimeout(timer);
        syncRuntime.sdkPromise = null;
        reject(new Error('Impossible de charger la synchronisation (hors-ligne)'));
      };
      document.head.appendChild(script);
    });

    return syncRuntime.sdkPromise;
  }

  async function ensureSupabaseClient(syncCode) {
    const sdk = await loadSupabaseSdk();
    if (syncRuntime.client && syncRuntime.clientCode === syncCode) {
      return syncRuntime.client;
    }
    await teardownRealtimeChannel();
    const client = sdk.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      global: {
        headers: { 'x-sync-code': syncCode }
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    });
    syncRuntime.client = client;
    syncRuntime.clientCode = syncCode;
    return client;
  }

  async function teardownRealtimeChannel() {
    if (syncRuntime.channel && syncRuntime.client) {
      try {
        await syncRuntime.client.removeChannel(syncRuntime.channel);
      } catch (err) {
        console.warn('Nettoyage canal Realtime:', err);
      }
    }
    syncRuntime.channel = null;
  }

  function applyRemoteState(remoteState, remoteRevision, remoteUpdatedAt) {
    const normalized = normalizeState(remoteState);
    if (!normalized) return;
    state = normalized;
    saveState(state, { skipSync: true });
    syncMeta.revision = Math.max(Number(remoteRevision) || 0, syncMeta.revision || 0);
    syncMeta.dirty = false;
    syncMeta.lastSyncedAt = remoteUpdatedAt || new Date().toISOString();
    saveSyncMeta(syncMeta);
    setSyncStatus('connected');
    render();
  }

  async function subscribeHouseholdChannel(syncCode) {
    const client = await ensureSupabaseClient(syncCode);
    await teardownRealtimeChannel();

    const channel = client
      .channel(`miamplan-foyer:${syncCode}`, {
        config: {
          broadcast: { self: false, ack: false }
        }
      })
      .on('broadcast', { event: 'state_sync' }, ({ payload }) => {
        if (!payload || payload.updated_by === TAB_INSTANCE_ID) return;
        const incomingRev = Number(payload.revision) || 0;
        if (incomingRev > (syncMeta.revision || 0) || (!syncMeta.dirty && incomingRev >= (syncMeta.revision || 0))) {
          if (payload.state) {
            applyRemoteState(payload.state, incomingRev, payload.updated_at);
          } else {
            reconcileWithCloud();
          }
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          if (syncMeta.dirty) {
            pushLocalStateNow();
          } else {
            setSyncStatus('connected');
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setSyncStatus('offline');
        }
      });

    syncRuntime.channel = channel;
  }

  function scheduleCloudPush() {
    if (!syncMeta.syncCode) return;
    clearTimeout(syncRuntime.pushTimer);
    if (!navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('syncing');
    syncRuntime.pushTimer = setTimeout(() => {
      pushLocalStateNow();
    }, 220);
  }

  async function pushLocalStateNow(forceRevision = null) {
    if (!syncMeta.syncCode) return false;
    if (!navigator.onLine) {
      setSyncStatus('offline');
      return false;
    }
    if (syncRuntime.pushing) {
      syncRuntime.pendingPush = true;
      return false;
    }

    syncRuntime.pushing = true;
    setSyncStatus('syncing');

    try {
      const client = await ensureSupabaseClient(syncMeta.syncCode);
      const nextRev = forceRevision !== null ? forceRevision : (Number(syncMeta.revision) || 0) + 1;
      const nowIso = new Date().toISOString();

      const { error } = await client
        .from('households')
        .upsert(
          {
            sync_code: syncMeta.syncCode,
            state,
            revision: nextRev,
            updated_by: TAB_INSTANCE_ID
          },
          { onConflict: 'sync_code' }
        );

      if (error) throw error;

      syncMeta.revision = nextRev;
      syncMeta.dirty = false;
      syncMeta.lastSyncedAt = nowIso;
      saveSyncMeta(syncMeta);

      if (syncRuntime.channel) {
        try {
          await syncRuntime.channel.send({
            type: 'broadcast',
            event: 'state_sync',
            payload: {
              revision: nextRev,
              updated_by: TAB_INSTANCE_ID,
              updated_at: nowIso,
              state
            }
          });
        } catch (broadcastErr) {
          console.warn('Broadcast Realtime différé:', broadcastErr);
        }
      }

      setSyncStatus('connected');
      return true;
    } catch (err) {
      console.error('Erreur push Supabase:', err);
      setSyncStatus(navigator.onLine ? 'error' : 'offline', err?.message || 'Erreur réseau');
      return false;
    } finally {
      syncRuntime.pushing = false;
      if (syncRuntime.pendingPush) {
        syncRuntime.pendingPush = false;
        pushLocalStateNow();
      }
    }
  }

  async function fetchHouseholdRow(syncCode) {
    const client = await ensureSupabaseClient(syncCode);
    const { data, error } = await client
      .from('households')
      .select('sync_code, state, revision, updated_by, updated_at')
      .eq('sync_code', syncCode)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async function reconcileWithCloud() {
    if (!syncMeta.syncCode) return;
    if (!navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    setSyncStatus('syncing');
    try {
      const remote = await fetchHouseholdRow(syncMeta.syncCode);
      if (syncMeta.dirty) {
        const nextRev = Math.max(Number(syncMeta.revision) || 0, Number(remote?.revision) || 0) + 1;
        await pushLocalStateNow(nextRev);
      } else if (remote && (Number(remote.revision) || 0) > (Number(syncMeta.revision) || 0)) {
        applyRemoteState(remote.state, remote.revision, remote.updated_at);
      } else if (!remote) {
        await pushLocalStateNow(Math.max(1, (Number(syncMeta.revision) || 0) + 1));
      } else {
        syncMeta.lastSyncedAt = new Date().toISOString();
        saveSyncMeta(syncMeta);
        setSyncStatus('connected');
      }

      if (!syncRuntime.channel || syncRuntime.channel.state !== 'joined') {
        await subscribeHouseholdChannel(syncMeta.syncCode);
      }
    } catch (err) {
      console.error('Erreur synchronisation cloud:', err);
      setSyncStatus(navigator.onLine ? 'error' : 'offline', err?.message || 'Impossible de joindre le serveur');
    }
  }

  async function createHouseholdSpace() {
    if (!navigator.onLine) {
      showToast('Connexion Internet requise pour créer un espace foyer.');
      return false;
    }
    const code = generateSyncCode();
    setSyncStatus('syncing');
    try {
      const client = await ensureSupabaseClient(code);
      const nowIso = new Date().toISOString();
      const { error } = await client
        .from('households')
        .upsert(
          {
            sync_code: code,
            state,
            revision: 1,
            updated_by: TAB_INSTANCE_ID
          },
          { onConflict: 'sync_code' }
        );
      if (error) throw error;

      syncMeta.syncCode = code;
      syncMeta.revision = 1;
      syncMeta.dirty = false;
      syncMeta.lastSyncedAt = nowIso;
      saveSyncMeta(syncMeta);

      await subscribeHouseholdChannel(code);
      setSyncStatus('connected');
      showToast('Espace foyer créé et synchronisé !');
      return true;
    } catch (err) {
      console.error('Erreur création foyer:', err);
      setSyncStatus('disconnected');
      showToast('Impossible de créer le foyer. Réessayez.');
      return false;
    }
  }

  async function joinHouseholdSpace(rawCode) {
    const code = normalizeSyncCode(rawCode);
    if (!SYNC_CODE_REGEX.test(code)) {
      showToast('Format invalide (ex : MIAM-XXXX-XXXX-XXXX).');
      return false;
    }
    if (!navigator.onLine) {
      showToast('Connexion Internet requise pour rejoindre un foyer.');
      return false;
    }
    setSyncStatus('syncing');
    try {
      const remote = await fetchHouseholdRow(code);
      if (!remote || !remote.state) {
        if (!syncMeta.syncCode) {
          syncRuntime.client = null;
          syncRuntime.clientCode = null;
          setSyncStatus('disconnected');
        } else {
          setSyncStatus('connected');
        }
        showToast('Code foyer introuvable. Vérifiez le code saisi.');
        return false;
      }

      const normalized = normalizeState(remote.state);
      if (!normalized) {
        throw new Error('Données du foyer invalides');
      }

      syncMeta.syncCode = code;
      syncMeta.revision = Number(remote.revision) || 1;
      syncMeta.dirty = false;
      syncMeta.lastSyncedAt = remote.updated_at || new Date().toISOString();
      saveSyncMeta(syncMeta);

      state = normalized;
      saveState(state, { skipSync: true });

      await subscribeHouseholdChannel(code);
      setSyncStatus('connected');
      render();
      showToast('Téléphone synchronisé avec le foyer !');
      return true;
    } catch (err) {
      console.error('Erreur connexion foyer:', err);
      setSyncStatus(syncMeta.syncCode ? 'error' : 'disconnected', err?.message || '');
      showToast('Impossible de rejoindre ce foyer.');
      return false;
    }
  }

  async function disconnectHouseholdSpace() {
    clearTimeout(syncRuntime.pushTimer);
    await teardownRealtimeChannel();
    syncRuntime.client = null;
    syncRuntime.clientCode = null;
    syncMeta.syncCode = null;
    syncMeta.revision = 0;
    syncMeta.dirty = false;
    syncMeta.lastSyncedAt = null;
    saveSyncMeta(syncMeta);
    setSyncStatus('disconnected');
    showToast('Synchronisation désactivée (données conservées en local).');
  }

  async function copyTextSafe(text, successMsg) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        showToast(successMsg);
        return;
      }
    } catch {
      // Fallback below
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('Copiez le code manuellement.');
    }
    ta.remove();
  }

  async function shareHouseholdLink(code) {
    const url = buildShareLink(code);
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'MiamPlan — Rejoindre notre foyer',
          text: `Ouvre ce lien pour synchroniser MiamPlan en temps réel (code : ${code})`,
          url
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyTextSafe(url, 'Lien d\'invitation copié !');
  }

  function openSyncModal() {
    if (syncMeta.syncCode) {
      openModal(`
        <div class="modal-header">
          <h3 class="modal-title">Synchronisation Foyer</h3>
          <button type="button" class="modal-close" data-close-modal aria-label="Fermer">${ICONS.x}</button>
        </div>
        <div class="modal-body">
          <div id="sync-modal-status-banner" class="sync-status-banner"></div>

          <div class="settings-section">
            <h4>Code de votre foyer</h4>
            <p>Partagez ce lien ou ce code sur l'autre téléphone (iPhone ou Pixel) pour synchroniser en temps réel.</p>
            <div class="sync-code-box">
              <span class="sync-code-value">${esc(syncMeta.syncCode)}</span>
              <button type="button" class="action-icon-btn" id="btn-copy-sync-code" title="Copier le code" aria-label="Copier le code">${ICONS.copy}</button>
            </div>
            <div class="form-row-2">
              <button type="button" class="btn btn-primary btn-sm" id="btn-share-sync-link">${ICONS.share} Partager le lien</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-sync-now">${ICONS.rotateCcw} Synchroniser</button>
            </div>
          </div>

          <div class="settings-section" style="margin-bottom:0;">
            <h4>Mode hors-ligne</h4>
            <p>Même sans réseau en magasin, vos modifications restent sauvegardées et s'envoient automatiquement au retour de la connexion.</p>
            <button type="button" class="btn btn-danger-soft btn-sm" id="btn-disconnect-sync">Déconnecter ce téléphone</button>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-close-modal>Fermer</button>
        </div>
      `, 'sync');

      const banner = document.getElementById('sync-modal-status-banner');
      if (banner) updateSyncBannerElement(banner);

      document.getElementById('btn-copy-sync-code').addEventListener('click', () => {
        copyTextSafe(syncMeta.syncCode, 'Code foyer copié !');
      });

      document.getElementById('btn-share-sync-link').addEventListener('click', () => {
        shareHouseholdLink(syncMeta.syncCode);
      });

      document.getElementById('btn-sync-now').addEventListener('click', async () => {
        await reconcileWithCloud();
        if (syncRuntime.status === 'connected') {
          showToast('Données à jour !');
        }
      });

      document.getElementById('btn-disconnect-sync').addEventListener('click', () => {
        openConfirmModal({
          title: 'Déconnecter la synchronisation ?',
          message: 'Ce téléphone repassera en mode local autonome. Vos recettes, votre planning et vos courses seront intégralement conservés sur cet appareil.',
          confirmLabel: 'Déconnecter',
          danger: true,
          onConfirm: async () => {
            await disconnectHouseholdSpace();
          }
        });
      });
      return;
    }

    openModal(`
      <div class="modal-header">
        <h3 class="modal-title">Synchronisation Foyer</h3>
        <button type="button" class="modal-close" data-close-modal aria-label="Fermer">${ICONS.x}</button>
      </div>
      <div class="modal-body">
        <div class="settings-section">
          <h4>1er téléphone — Créer un espace partagé</h4>
          <p>Active la synchronisation temps réel avec tes recettes, ton planning et ta liste actuels, puis génère un lien et un code à envoyer au 2ᵉ téléphone.</p>
          <button type="button" class="btn btn-primary btn-full" id="btn-create-household">
            ${ICONS.cloud} Créer un espace foyer
          </button>
        </div>

        <div class="settings-section" style="margin-bottom:0;">
          <h4>2ᵉ téléphone — Rejoindre un foyer</h4>
          <p>Saisis le code affiché sur le premier téléphone pour récupérer et synchroniser ses données en direct.</p>
          <form id="join-household-form" class="sync-join-row">
            <input id="join-code-input" class="input" type="text" placeholder="MIAM-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false" required />
            <button type="submit" class="btn btn-soft" id="btn-join-household">Rejoindre</button>
          </form>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-close-modal>Fermer</button>
      </div>
    `, 'sync');

    const createBtn = document.getElementById('btn-create-household');
    createBtn.addEventListener('click', async () => {
      createBtn.disabled = true;
      createBtn.textContent = 'Création en cours…';
      const ok = await createHouseholdSpace();
      if (ok) {
        openSyncModal();
      } else {
        createBtn.disabled = false;
        createBtn.innerHTML = `${ICONS.cloud} Créer un espace foyer`;
      }
    });

    const joinForm = document.getElementById('join-household-form');
    const joinBtn = document.getElementById('btn-join-household');
    joinForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rawCode = document.getElementById('join-code-input').value;
      joinBtn.disabled = true;
      joinBtn.textContent = 'Connexion…';
      const ok = await joinHouseholdSpace(rawCode);
      if (ok) {
        openSyncModal();
      } else {
        joinBtn.disabled = false;
        joinBtn.textContent = 'Rejoindre';
      }
    });
  }

  async function checkPendingSyncLink() {
    const params = new URLSearchParams(window.location.search);
    const rawCode = params.get('sync');
    if (!rawCode) return;

    const cleanUrl = `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState({}, document.title, cleanUrl);

    const code = normalizeSyncCode(rawCode);
    if (!SYNC_CODE_REGEX.test(code)) {
      showToast('Lien de synchronisation invalide.');
      return;
    }

    if (syncMeta.syncCode === code) {
      showToast('Déjà connecté à ce foyer !');
      reconcileWithCloud();
      return;
    }

    openConfirmModal({
      title: 'Rejoindre ce foyer ?',
      message: `Connecter ce téléphone au foyer ${code} ? Tes données locales seront remplacées par celles du foyer partagé et resteront synchronisées en temps réel.`,
      confirmLabel: 'Connecter ce téléphone',
      onConfirm: async () => {
        const ok = await joinHouseholdSpace(code);
        if (ok) {
          openSyncModal();
        }
      }
    });
  }

  if (btnOpenSync) {
    btnOpenSync.addEventListener('click', openSyncModal);
  }

  window.addEventListener('online', () => {
    if (syncMeta.syncCode) {
      reconcileWithCloud();
    }
  });

  window.addEventListener('offline', () => {
    if (syncMeta.syncCode) {
      setSyncStatus('offline');
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && syncMeta.syncCode) {
      reconcileWithCloud();
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        const normalized = normalizeState(JSON.parse(e.newValue));
        if (normalized) {
          state = normalized;
          render();
        }
      } catch {
        // Ignore malformed cross-tab value
      }
    }
  });

  // Initial render
  updateSyncPill();
  render();
  if (syncMeta.syncCode) {
    reconcileWithCloud();
  }
  checkPendingSyncLink();
})();
