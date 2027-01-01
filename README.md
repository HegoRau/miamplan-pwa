# MiamPlan — Repas & Courses (PWA)

**MiamPlan** est une Progressive Web App (PWA) mobile-first de planification des repas de la semaine et de génération automatique de liste de courses, calibrée par défaut pour **2 personnes**. Elle fonctionne **100 % hors-ligne**, sans serveur ni dépendance externe.

🔗 **Accès direct à l'application :** https://hegorau.github.io/miamplan-pwa/

---

## Fonctionnalités

- **Recettes & Macros (V1.2) :** Création, modification, suppression, vignettes photo de référence, calcul automatique des **calories (kcal)** et **grammes de protéines par personne** en direct selon les ingrédients saisis, recherche instantanée et filtres rapides (`💪 Protéiné ≥ 35g`, `🥗 Léger ≤ 500 kcal`, `⚡ Rapide ≤ 20 min`, catégories).
- **Planning hebdomadaire :** Organisation du lundi au dimanche (Midi & Soir), ajustement rapide du multiplicateur de portions (`x0,5` à `x6`) et réinitialisation de la semaine en un clic.
- **Liste de courses intelligente :**
  - Regroupement en 2 catégories pratiques : **🧺 Marché** (fruits, légumes, viandes & poissons par défaut) et **🛒 Lidl** (tout le reste), avec **glissement tactile (swipe)** à gauche ou à droite sur chaque article pour le changer de catégorie instantanément.
  - Gestion du stock déjà présent à la maison : réduction rapide des quantités (`-` / `+` ou saisie exacte) et masquage en un geste (« Déjà à la maison ») avec section pliable pour restaurer un article.
  - Ajout manuel d'articles hors recettes (café, essuie-tout, etc.) avec quantité, unité et rayon optionnels.
  - Suivi d'avancement en temps réel dans le caddie.
- **Synchronisation temps réel (2 téléphones) :** Connexion instantanée entre un iPhone et un Google Pixel via un simple **Code foyer** ou lien de partage (propulsé par Supabase + Realtime Broadcast). Fonctionne en mode **offline-first** : les modifications faites hors-ligne en magasin sont sauvegardées localement et envoyées automatiquement dès le retour du réseau.
- **100 % Hors-ligne & Sauvegarde JSON :** Données persistées dans le `localStorage` du téléphone, avec **Export / Import JSON** depuis le menu Paramètres (engrenage en haut à droite).

---

## Installer MiamPlan sur votre téléphone

Ouvrez https://hegorau.github.io/miamplan-pwa/ depuis le navigateur mobile :

- **Android (Chrome) :**
  Appuyez sur le bouton d'installation en haut à droite de l'application (ou Menu `⋮` → **« Installer l'application »** / **« Ajouter à l'écran d'accueil »**).
- **iPhone / iPad (Safari) :**
  Appuyez sur le bouton **Partager** (carré avec flèche vers le haut) puis sélectionnez **« Sur l'écran d'accueil »**.

---

## Architecture

Application statique autonome (HTML / CSS / JavaScript vanilla, zéro étape de build) hébergée sur GitHub Pages. Pour les conventions de développement et de maintenance, voir [`PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md).
