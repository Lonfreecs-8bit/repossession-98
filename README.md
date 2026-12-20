# REPOSSESSION '98

Jeu 3D en vue subjective, rendu PS1 (1998). Huissier de saisie nocturne, ADN Undertale.

**Jouer :** https://lonfreecs-8bit.github.io/repossession-98/

## Contrôles
- ↑ ↓ (ou Z S) : avancer / reculer
- ← → : tourner
- Q D : se décaler
- P : afficher / masquer le compteur d'images
- C : lignes CRT

## Publier une mise à jour
1. Changer le numéro dans `version.js` (seul endroit à modifier).
2. Si un nouveau fichier est ajouté, l'ajouter à la liste `FILES` de `sw.js`.
3. Pousser sur `main`. Au lancement suivant, l'iPad recharge tout seul la nouvelle version.

## Structure
- `src/ps1.js` : rendu PS1 (jitter, textures affines, Gouraud, brouillard, 5 bits + Bayer)
- `src/textures.js` : textures 64-128 px peintes au code (bible visuelle)
- `src/corridor.js` : le couloir du 4e étage, néons, portes, objets
- `src/player.js` : déplacements, balancement, collisions
- `src/audio.js` : sons synthétisés (pas, néons, immeuble)
- `vendor/three.module.min.js` : Three.js r170 (local, pour le hors-ligne)

## Avancement
- [x] Étape 1 : dépôt, page en ligne, installable, hors-ligne, version affichée
- [x] Étape 2 : couloir PS1, déplacements, collisions, pas, compteur d'images
- [ ] Étape 3 : un appartement meublé
