# PROJECT_CONTEXT.md — MiamPlan PWA

Ce document définit l'architecture technique et les règles permanentes du projet **MiamPlan** pour garantir la continuité, la fiabilité des données utilisateur et la qualité mobile-first au fil des itérations.

---

## 1. Vue d'ensemble & Architecture

- **Type :** Progressive Web App (PWA) statique mobile-first, offline-first avec synchronisation temps réel optionnelle entre appareils.
- **Hébergement :** GitHub Pages depuis la branche `main` (dossier racine `/`) — URL publique : `https://hegorau.github.io/miamplan-pwa/`.
- **Backend Sync (V1.1) :** Projet Supabase `miamplan-pwa` (`eu-west-3`), table `public.households` protégée par RLS sur l'en-tête `x-sync-code`, + Supabase Realtime Broadcast (`miamplan-foyer:<sync_code>`). SDK `@supabase/supabase-js@2.121.0` chargé à la demande de façon asynchrone (aucun blocage hors-ligne).
- **Stack :** HTML5, CSS3, JavaScript vanilla ES6+ (aucun framework, aucune étape de build).
- **Structure des fichiers :**
  - `index.html` — Coque applicative, métadonnées PWA Android/iOS, header, zone de vue dynamique, barre de navigation inférieure (3 onglets : Recettes, Planning, Courses), racines modale/toast.
  - `styles.css` — Design system mobile-first (variables CSS, `safe-area-inset-*`, bottom sheets, cartes responsives sans débordement horizontal).
  - `app.js` — État applicatif, persistance `localStorage`, moteur d'agrégation de courses, gestion du stock, modales CRUD, Export/Import JSON et enregistrement du Service Worker.
  - `manifest.json` — Manifeste Web App avec chemins strictement relatifs (`./`) et icônes standard + maskable.
  - `sw.js` — Service Worker (cache-first sur les ressources même origine, nettoyage automatique des anciens caches à l'activation, fallback offline sur `./index.html`).
  - `icons/` — `icon-192.png` (192×192), `icon-512.png` (512×512), `icon-512-maskable.png` (512×512), `apple-touch-icon.png` (180×180).
  - `images/recipes/` — Vignettes carrées compressées (`280×280` JPEG ~20 Ko) générées pour illustrer les plats, mises en cache à la demande par le Service Worker.
  - `.nojekyll` — Désactive le traitement Jekyll sur GitHub Pages.

### Structure des données (`localStorage`)

- **Clé métier (V1, immuable) :** `miamplan_pwa_state_v1`
- **Clé métadonnées de synchro (V1.1) :** `miamplan_pwa_sync_v1` (`{ syncCode, deviceId, revision, dirty, lastSyncedAt }`) — séparée afin de garantir une rétrocompatibilité totale avec le schéma métier V1 et les exports JSON.
- **Schéma V1 :**
  ```json
  {
    "version": 1,
    "recipes": [
      {
        "id": "rec_...",
        "name": "Nom de la recette",
        "category": "Viande",
        "prepTime": 25,
        "servings": 2,
        "notes": "...",
        "ingredients": [
          { "id": "ing_...", "name": "Riz basmati", "quantity": 160, "unit": "g", "aisle": "Épicerie" }
        ]
      }
    ],
    "plan": {
      "lundi": { "midi": null, "soir": { "recipeId": "rec_...", "multiplier": 1 } }
    },
    "adjustments": {
      "riz basmati__g": { "deducted": 0, "hidden": false, "checked": false }
    },
    "manualItems": [
      { "id": "man_...", "name": "Café", "quantity": 1, "unit": "pièce(s)", "aisle": "Épicerie", "checked": false }
    ]
  }
  ```

---

## 2. Règles permanentes du projet

1. **Zéro perte de données utilisateur :**
   - Ne jamais casser, écraser ni réinitialiser le `localStorage` existant (`miamplan_pwa_state_v1`) lors d'une mise à jour.
   - Toute évolution de structure de données doit inclure une migration ascendante transparente, idempotente et rétrocompatible (y compris pour l'import de sauvegardes JSON d'une version antérieure).

2. **Mise à jour PWA garantie (Cache Busting) :**
   - À **chaque** modification de `index.html`, `styles.css` ou `app.js` (ou d'un asset listé dans `ASSETS_TO_CACHE`), il est **obligatoire d'incrémenter `CACHE_NAME`** dans `sw.js` (ex. : `miamplan-cache-v1.0.0` → `miamplan-cache-v1.0.1`).
   - Conserver tous les chemins strictement relatifs (`./`) dans `index.html`, `manifest.json` et `sw.js` pour la compatibilité avec le sous-chemin GitHub Pages `/miamplan-pwa/`.

3. **Architecture légère par défaut :**
   - Conserver l'architecture statique HTML/CSS/JS sans étape de build tant que l'utilisateur ne demande pas explicitement un backend ou un framework (ex. : ajout futur de Supabase pour synchroniser plusieurs téléphones).

4. **Qualité mobile-first :**
   - Aucun débordement horizontal sur mobile (360 px / 375 px et au-delà).
   - Boutons et zones tactiles confortables au pouce (≥ 36–44 px).
   - États vides, confirmations destructives et annulations (toasts) gérés proprement.
   - Test systématique dans le navigateur (zéro erreur console, vérification fonctionnelle) avant chaque push.

5. **Workflow Git propre :**
   - Commits clairs en français suivant les préfixes conventionnels (`feat:`, `fix:`, `ux:`, `chore:`, `docs:`).
   - Push sur `main` pour déclencher la mise à jour automatique sur GitHub Pages.
   - Après chaque livraison, fournir un résumé court des changements effectués et des points à tester sur mobile.

---

## 3. Préférences foyer (recettes)

- **Code foyer actif :** `MIAM-33UM-PQNF-SN38`
- **Portions par défaut :** 2 personnes, approche équilibrée / diet & riche en protéines.
- **Viande hachée / steak haché :** toujours **15 % MG** et **250 g par personne** (soit `500 g` pour 2 personnes).
- **Onglet Courses (V1.3) :** 2 catégories uniquement (**Marché** = fruits/légumes/viandes/poissons par défaut, **Lidl** = tout le reste), avec swipe horizontal gauche/droite pour basculer un article entre les deux (override persisté dans `adjustments[key].store` ou `manualItems[i].store`).
