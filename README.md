# REPOSSESSION '98

Jeu 3D en vue subjective, rendu PS1 (1998). Huissier de saisie nocturne, ADN Undertale.

**Jouer :** https://lonfreecs-8bit.github.io/repossession-98/

## Contrôles
- ↑ ↓ (ou Z S) : avancer / reculer
- ← → : tourner
- Q D : se décaler
- R F : regarder en haut / en bas (sinon la visée verticale est assistée)
- Espace / Entrée, clic ou toucher l'écran : agir (ouvrir, tamponner, interroger)
- Tab ou bouton DICTAPHONE (iPad) : sortir / ranger le dictaphone
- 1 à 4 ou ↑ ↓ + Espace, ou toucher : choisir dans les menus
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
- `src/audio.js` : sons synthétisés (pas, néons, porte, tampon, fax, compteur, frigo, télé)
- `src/apartment.js` + `src/aptTextures.js` : appartement 402, meubles, 12 objets, lumières
- `src/viewmodel.js` : main droite, manche et tampon SAISI
- `src/collide.js` : collisions par boîtes, glissement contre les murs
- `src/config.js` : étape publiée (3 à 6) et quota
- `src/flow.js` + `src/cinema.js` + `src/meta.js` : allumage, démarrage, écran titre, introduction, mémoire des nuits
- `src/story.js` : tous les textes de la nuit 1 (Henri, papiers, faille, rapport)
- `src/henri.js` : Henri Delmas · `src/objects.js` : les 12 objets · `src/furniture.js` : meubles et décors · `src/paint.js` : peinture de textures
- `src/npc.js` : la pile de papiers · `src/dictaphone.js` · `src/dialogue.js` · `src/report.js`
- `vendor/three.module.min.js` : Three.js r170 (local, pour le hors-ligne)

## Avancement
- [x] Étape 1 : dépôt, page en ligne, installable, hors-ligne, version affichée
- [x] Étape 2 : couloir PS1, déplacements, collisions, pas, compteur d'images
- [x] Étape 3 : appartement 402, 12 objets inspectables, viseur, collisions (v0.3.0)
- [x] Étape 4 : tampon SAISI, effacement, quota 600 € (v0.4.0)
- [x] Étape 5 : Henri, dictaphone, dialogues (v0.5.0)
- [x] Étape 6 : faille du 29 février, ascenseur, bilan de nuit (v0.6.0)
- [x] Écran d'accueil, démarrage, introduction de la nuit 1 (v0.7.0)
- [x] Bibles de production 01-03 : Henri détaillé, mains, 12 objets 6 faces + traces, meubles, fenêtre, couloir (v0.8.0)
- [ ] Étape 7 : la dégradation visible
