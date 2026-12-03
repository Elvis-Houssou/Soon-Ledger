
#### ChatGPT a dit :

# SOON LEDGER — SPÉCIFICATION MOTION

## Maquette 9/9 — Vue Kanban des tâches

Document technique d'implémentation GSAP / React

## 1. Principes généraux d'animation

La vue Kanban doit donner une impression de fluidité, de précision et de maîtrise. Les animations ne sont pas décoratives : elles doivent aider l'utilisateur à comprendre les changements d'état, les déplacements de tâches et les actions réalisées.

### 1.1. Règles de mouvement

| Paramètre | Valeur recommandée |
|---|---|
| Entrée des éléments | power3.out |
| Sortie des éléments | power2.in |
| Transitions de position | power3.inOut |
| Réorganisation des cartes | power2.inOut |
| Micro-confirmations | back.out(1.4) |
| Transition des couleurs | power2.out |
| Durée standard | 200–350 ms |
| Durée des transitions importantes | 350–600 ms |
| Compteurs | 450–700 ms |
| Interactions de glisser-déposer | 150–300 ms |
| Décalage entre éléments | 30–80 ms |


### 1.2. Principes techniques
- Les interactions doivent être instantanément accessibles. Une animation ne doit jamais empêcher un clic, une sélection ou un déplacement.
- Les animations doivent être exécutées sur les propriétés transform et opacity autant que possible.
- Les dimensions et positions doivent être recalculées lorsque les cartes changent de colonne.
- Les éléments déplacés doivent conserver leur identité React (key stable).
- Les déplacements entre colonnes doivent utiliser une animation FLIP : mémoriser la position initiale, appliquer le nouvel ordre, puis animer la différence.
- Le glisser-déposer doit fonctionner avec les événements de pointeur et rester utilisable au clavier.
- L'état métier ne doit pas dépendre de la fin d'une animation.
- Les animations doivent pouvoir être interrompues proprement si une nouvelle interaction intervient.

### 1.3. Variables visuelles de référence

| Élément | Valeur |
|---|---|
| Fond général | #F8FAFC |
| Sidebar | #0B1220 |
| Bleu primaire | #2563EB |
| Bleu clair | #60A5FA |
| Texte principal | #0F172A |
| Texte secondaire | #64748B |
| Bordures | #E2E8F0 |
| Ambre | #F59E0B |
| Vert | #16A34A |
| Violet | Selon le statut de soumission |
| Rayon des cartes | 14 px |


# 2. Zone 1 — Chargement initial et séquence d'entrée

La page doit apparaître progressivement. L'objectif est de créer une entrée orchestrée : l'utilisateur comprend d'abord la structure générale, puis découvre les tâches.

Ordre exact d'apparition :
1. Fond de page et sidebar.
2. Barre supérieure.
3. En-tête « Tâches » et compteur.
4. Sélecteur Liste / Kanban.
5. Onglets rapides.
6. Bouton « Nouvelle tâche ».
7. Filtres.
8. Champ de recherche.
9. Les cinq colonnes.
10. Les cartes de chaque colonne.
11. Les éléments spécifiques des cartes : badges, avatars, preuves, commentaires.
12. L'état de glisser-déposer, uniquement lorsqu'il est actif dans la démonstration ou pendant une interaction réelle.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Fond général | Chargement | opacity: 0 → 1 | 250 ms, power2.out | 0 ms |
| Sidebar | Chargement | opacity: 0, x: -18 → opacity: 1, x: 0 | 350 ms, power3.out | Après le fond, 30 ms |
| Logo SOON LEDGER | Chargement | opacity: 0, y: -6 → opacity: 1, y: 0 | 300 ms, power3.out | 100 ms |
| Menu de navigation | Chargement | opacity: 0, x: -8 → opacity: 1, x: 0 | 250 ms, power3.out | Stagger de 35 ms |
| Élément actif « Tâches » | Chargement | Fond bleu opacity: 0 → 1, icône scale: 0.94 → 1 | 300 ms, power3.out | Avec le menu |
| Barre supérieure | Chargement | opacity: 0, y: -10 → opacity: 1, y: 0 | 350 ms, power3.out | 80 ms |
| Champ de recherche global | Chargement | opacity: 0, scale: 0.98 → opacity: 1, scale: 1 | 250 ms, power3.out | 120 ms |
| Notifications | Chargement | opacity: 0, scale: 0.8 → opacity: 1, scale: 1 | 250 ms, back.out(1.4) | 180 ms |
| Profil manager | Chargement | opacity: 0, x: 8 → opacity: 1, x: 0 | 300 ms, power3.out | 160 ms |
| Titre « Tâches » | Chargement | opacity: 0, y: 12 → opacity: 1, y: 0 | 350 ms, power3.out | 150 ms |
| Compteur général | Chargement | opacity: 0, scale: 0.8 → opacity: 1, scale: 1 | 300 ms, back.out(1.4) | 220 ms |
| Sélecteur Liste / Kanban | Chargement | opacity: 0, y: 8 → opacity: 1, y: 0 | 300 ms, power3.out | 200 ms |
| Onglets rapides | Chargement | opacity: 0, y: 8 → opacity: 1, y: 0 | 280 ms, power3.out | Stagger de 45 ms |
| Bouton Nouvelle tâche | Chargement | opacity: 0, scale: 0.96 → opacity: 1, scale: 1 | 350 ms, back.out(1.2) | 260 ms |
| Filtres | Chargement | opacity: 0, y: 10 → opacity: 1, y: 0 | 300 ms, power3.out | 280 ms |
| Recherche des tâches | Chargement | opacity: 0, x: 10 → opacity: 1, x: 0 | 300 ms, power3.out | 320 ms |
| Conteneur Kanban | Chargement | opacity: 0 → opacity: 1 | 300 ms, power2.out | 350 ms |
| Colonnes | Chargement | opacity: 0, y: 16 → opacity: 1, y: 0 | 400 ms, power3.out | Stagger de 55 ms, de gauche à droite |
| En-têtes des colonnes | Chargement | opacity: 0, y: 6 → opacity: 1, y: 0 | 250 ms, power3.out | 60 ms après chaque colonne |
| Cartes de tâches | Chargement | opacity: 0, y: 16, scale: 0.98 → opacity: 1, y: 0, scale: 1 | 350 ms, power3.out | Stagger de 45 ms par colonne |
| Contenu des cartes | Chargement | opacity: 0 → opacity: 1 | 200 ms, power2.out | 100 ms après la carte |
| Avatars | Chargement | opacity: 0, scale: 0.8 → opacity: 1, scale: 1 | 250 ms, back.out(1.3) | Avec le contenu de la carte |
| Badges de statut et priorité | Chargement | opacity: 0, scale: 0.9 → opacity: 1, scale: 1 | 250 ms, back.out(1.2) | 30 ms après le contenu |
| Compteurs de cartes | Chargement | Valeur initiale 0 → valeur réelle | 550 ms, power3.out | Après l'entrée des colonnes |


Alternative prefers-reduced-motion pour chaque ligne : supprimer les déplacements et changements d'échelle ; afficher directement l'élément à sa position finale avec une transition d'opacité de 100 ms maximum, ou sans transition.

# 3. Zone 2 — Sidebar et navigation

La sidebar reste stable. Elle ne doit pas bouger lors des interactions Kanban.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Logo SOON LEDGER | Survol | scale: 1 → 1.025 | 180 ms, power2.out | Immédiat |
| Icône de navigation | Survol | scale: 1 → 1.08 | 180 ms, power2.out | Immédiat |
| Texte de navigation | Survol | Couleur secondaire → blanc | 180 ms, power2.out | Avec l'icône |
| Fond d'un item | Survol | background: transparent → rgba(255,255,255,0.07) | 180 ms, power2.out | Immédiat |
| Élément actif | Changement de section | Fond bleu opacity: 0 → 1 | 250 ms, power2.out | Immédiat |
| Icône active | Changement de section | scale: 0.92 → 1 | 200 ms, back.out(1.3) | Avec le fond |
| Séparateur | Chargement | scaleX: 0 → 1 | 250 ms, power2.out | Après le menu |


Alternative prefers-reduced-motion pour chaque ligne : aucune mise à l'échelle ni translation ; appliquer directement les couleurs et fonds finaux.

# 4. Zone 3 — En-tête, sélecteur de vue et onglets

Cette zone concentre les changements de contexte. Les transitions doivent être rapides et lisibles.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Titre « Tâches » | Changement de données | opacity: 0.7 → 1 | 180 ms, power2.out | Immédiat |
| Compteur général | Changement de données | Ancienne valeur → nouvelle valeur, compteur interpolé | 500 ms, power3.out | Immédiat |
| Badge du compteur | Changement de valeur | scale: 1 → 1.12 → 1 | 250 ms, back.out(1.3) | À la fin du compteur |
| Bouton Liste | Clic | Fond actif → inactif, texte bleu → navy | 200 ms, power2.out | Immédiat |
| Bouton Kanban | Clic | Fond inactif → bleu, texte navy → blanc | 220 ms, power2.out | Immédiat |
| Indicateur actif du sélecteur | Clic | Translation horizontale vers le nouvel onglet | 250 ms, power3.inOut | Immédiat |
| Onglet rapide | Survol | y: 0 → -1, bordure légèrement renforcée | 160 ms, power2.out | Immédiat |
| Onglet rapide | Clic | Fond neutre → fond bleu très clair | 180 ms, power2.out | Immédiat |
| Onglet « En retard » | Changement de données | Compteur actuel → nouveau compteur | 450 ms, power3.out | Immédiat |
| Badge ambre « En retard » | Survol | scale: 1 → 1.06 | 150 ms, power2.out | Immédiat |
| Bouton Nouvelle tâche | Survol | y: 0 → -2, box-shadow légère → plus marquée | 180 ms, power2.out | Immédiat |
| Icône plus | Survol | rotate: 0 → 90deg | 200 ms, power2.out | Immédiat |
| Raccourci « C » | Focus clavier | Bordure neutre → bordure bleue | 150 ms, power2.out | Immédiat |
| Bouton Nouvelle tâche | Clic | scale: 1 → 0.97 → 1 | 160 ms, power2.out | Immédiat |


Alternative prefers-reduced-motion pour chaque ligne : modifier immédiatement les styles actifs, les compteurs peuvent changer sans interpolation et aucun élément ne doit se déplacer ou s'agrandir.

# 5. Zone 4 — Filtres et recherche

Les filtres peuvent modifier le contenu de plusieurs colonnes. La transition ne doit pas donner l'impression que toutes les cartes disparaissent et réapparaissent sans raison.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Filtre Projet | Survol | Bordure #E2E8F0 → #CBD5E1 | 150 ms, power2.out | Immédiat |
| Filtre Assigné | Survol | Bordure neutre → bordure bleue légère | 150 ms, power2.out | Immédiat |
| Filtre Statut | Survol | Fond blanc → fond légèrement bleuté | 150 ms, power2.out | Immédiat |
| Filtre Échéance | Survol | Bordure neutre → bordure bleue légère | 150 ms, power2.out | Immédiat |
| Menu déroulant | Clic | opacity: 0, y: -6, scale: 0.98 → opacity: 1, y: 0, scale: 1 | 180 ms, power3.out | Immédiat |
| Options du menu | Ouverture | opacity: 0, x: -4 → opacity: 1, x: 0 | 150 ms, power2.out | Stagger de 20 ms |
| Option sélectionnée | Sélection | Fond neutre → bleu clair, coche scale: 0.7 → 1 | 180 ms, back.out(1.2) | Immédiat |
| Fermeture du menu | Clic extérieur / Échap | opacity: 1, y: 0, scale: 1 → opacity: 0, y: -4, scale: 0.98 | 150 ms, power2.in | Immédiat |
| Champ de recherche | Focus | Bordure neutre → bleu, halo discret opacity: 0 → 1 | 180 ms, power2.out | Immédiat |
| Icône loupe | Focus | Couleur secondaire → bleu | 150 ms, power2.out | Immédiat |
| Texte saisi | Saisie | Pas de déplacement ; actualisation du contenu | 0 ms pour la saisie | Résultat après debounce technique |
| Cartes filtrées | Changement de données | opacity: 0, y: 6 → opacity: 1, y: 0 | 220 ms, power2.out | Stagger de 20 ms |
| Cartes exclues | Changement de données | opacity: 1, y: 0 → opacity: 0, y: -4 | 150 ms, power2.in | Immédiat |
| Bouton effacer filtres | Apparition | opacity: 0, scale: 0.9 → opacity: 1, scale: 1 | 180 ms, back.out(1.2) | Après activation d'un filtre |
| Indicateur de filtres actifs | Changement de données | scale: 0.8 → 1 | 180 ms, back.out(1.2) | Immédiat |


Alternative prefers-reduced-motion pour chaque ligne : affichage direct des menus, mise à jour instantanée des filtres et remplacement direct des listes sans translation ni mise à l'échelle.

# 6. Zone 5 — Colonnes Kanban

Les cinq colonnes constituent la structure principale de l'écran.

Colonnes :
1. À faire
2. En cours
3. Bloquée
4. Soumise pour validation
5. Validée

Les colonnes doivent garder leur largeur et leur alignement pendant les interactions. Seul leur contenu se réorganise.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur des colonnes | Chargement | opacity: 0 → 1 | 300 ms, power2.out | Après les filtres |
| Colonne | Chargement | opacity: 0, y: 16 → opacity: 1, y: 0 | 400 ms, power3.out | Stagger de 55 ms |
| Fond de colonne | Survol de zone de dépôt | Fond normal → fond bleu très léger | 180 ms, power2.out | Immédiat |
| Bordure de colonne | Survol de zone de dépôt | Bordure normale → bordure bleue | 180 ms, power2.out | Immédiat |
| En-tête de colonne | Chargement | opacity: 0, y: 5 → opacity: 1, y: 0 | 250 ms, power3.out | Après l'entrée de la colonne |
| Nom de colonne | Changement de statut | Couleur normale → couleur associée au statut | 200 ms, power2.out | Immédiat |
| Compteur de colonne | Chargement | 0 → valeur réelle | 550 ms, power3.out | Après l'entrée de la colonne |
| Compteur de colonne | Ajout ou retrait | Ancienne valeur → nouvelle valeur | 400 ms, power3.out | Après confirmation de la mise à jour |
| Badge compteur | Ajout ou retrait | scale: 1 → 1.15 → 1 | 250 ms, back.out(1.3) | Avec le compteur |
| Icône « + » | Survol | scale: 1 → 1.12, couleur navy → bleu | 160 ms, power2.out | Immédiat |
| Icône « + » | Clic | rotate: 0 → 90deg, scale: 1 → 0.9 → 1 | 200 ms, back.out(1.2) | Immédiat |
| Zone de dépôt | Entrée du pointeur avec carte | opacity: 0 → 1 | 150 ms, power2.out | Immédiat |
| Zone de dépôt | Sortie du pointeur | opacity: 1 → 0 | 150 ms, power2.in | Immédiat |
| Colonne vide | Chargement ou suppression de la dernière carte | Message opacity: 0, y: 6 → opacity: 1, y: 0 | 220 ms, power3.out | Après disparition de la dernière carte |
| Colonne qui redevient occupée | Ajout d'une carte | Message vide opacity: 1 → 0 | 150 ms, power2.in | Avant l'apparition de la carte |


Alternative prefers-reduced-motion pour chaque ligne : aucun déplacement des colonnes, aucun zoom des compteurs, changements directs de couleur et affichage immédiat des états vides ou occupés.

# 7. Zone 6 — Cartes de tâches

Chaque carte doit rester lisible et stable. Les micro-interactions doivent être discrètes et ne pas provoquer de déplacement involontaire.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte entière | Chargement | opacity: 0, y: 16, scale: 0.98 → opacity: 1, y: 0, scale: 1 | 350 ms, power3.out | Stagger de 45 ms par colonne |
| Carte | Survol | y: 0 → -2, ombre légère → ombre renforcée | 180 ms, power2.out | Immédiat |
| Bordure de carte | Survol | #E2E8F0 → #CBD5E1 | 180 ms, power2.out | Avec l'ombre |
| Carte | Sortie du survol | y: -2 → 0, ombre renforcée → ombre légère | 180 ms, power2.out | Immédiat |
| Titre de tâche | Survol de carte | Couleur principale inchangée, légère accentuation du contraste si lien | 150 ms, power2.out | Immédiat |
| Projet | Survol de carte | Couleur secondaire → bleu discret si cliquable | 150 ms, power2.out | Immédiat |
| Avatar | Chargement | opacity: 0, scale: 0.8 → opacity: 1, scale: 1 | 250 ms, back.out(1.3) | Avec le contenu |
| Avatar | Survol | scale: 1 → 1.08 | 150 ms, power2.out | Immédiat |
| Nom de l'assigné | Survol de l'avatar | Couleur secondaire → navy | 150 ms, power2.out | Immédiat |
| Date d'échéance | Changement de données | Ancienne date → nouvelle date | 180 ms, power2.out | Immédiat |
| Icône calendrier | Survol | scale: 1 → 1.08 | 150 ms, power2.out | Immédiat |
| Badge priorité Haute | Chargement | opacity: 0, scale: 0.85 → opacity: 1, scale: 1 | 220 ms, back.out(1.2) | Après le titre |
| Badge priorité Normale | Survol | Fond bleu clair légèrement renforcé | 150 ms, power2.out | Immédiat |
| Badge priorité Basse | Survol | Fond vert clair légèrement renforcé | 150 ms, power2.out | Immédiat |
| Badge « En retard » | Apparition | opacity: 0, scale: 0.85 → opacity: 1, scale: 1 | 220 ms, back.out(1.2) | Après la date |
| Badge « En retard » | Changement de date | Disparition opacity: 1 → 0, puis apparition si nécessaire | 180 ms, power2.out | En deux temps |
| Icône trombone | Survol | rotate: 0 → -8deg → 0 | 180 ms, power2.out | Immédiat |
| Compteur de preuves | Changement de données | Ancienne valeur → nouvelle valeur | 300 ms, power3.out | Après mise à jour |
| Bulle de commentaires | Survol | scale: 1 → 1.08 | 150 ms, power2.out | Immédiat |
| Compteur de commentaires | Nouveau commentaire | Ancienne valeur → nouvelle valeur | 350 ms, power3.out | Immédiat |
| Menu contextuel | Clic sur les trois points | opacity: 0, y: -5, scale: 0.97 → opacity: 1, y: 0, scale: 1 | 180 ms, power3.out | Immédiat |
| Menu contextuel | Fermeture | opacity: 1, y: 0 → opacity: 0, y: -4 | 150 ms, power2.in | Immédiat |
| Actions rapides | Survol de carte | opacity: 0, x: 5 → opacity: 1, x: 0 | 160 ms, power2.out | Immédiat |
| Actions rapides | Sortie du survol | opacity: 1, x: 0 → opacity: 0, x: 5 | 140 ms, power2.in | Immédiat |


Alternative prefers-reduced-motion pour chaque ligne : aucune élévation, inclinaison, rotation ou mise à l'échelle ; appliquer uniquement les changements de couleur et d'opacité, sans décalage.

# 8. Zone 7 — Cas particulier : cartes Bloquées

Une tâche bloquée doit attirer l'attention sans adopter une esthétique d'alerte agressive. L'ambre est réservé à l'information de blocage.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte passant en Bloquée | Changement de données | Position initiale → position dans la colonne Bloquée via FLIP | 350 ms, power3.inOut | Après validation de l'état |
| Badge Bloquée | Changement de statut | Badge neutre → badge ambre | 200 ms, power2.out | Avec le déplacement |
| Ligne de blocage | Apparition | opacity: 0, height: 0, y: -4 → opacity: 1, height: auto, y: 0 | 250 ms, power3.out | 100 ms après le déplacement |
| Icône d'information | Apparition | scale: 0.75 → 1 | 220 ms, back.out(1.3) | Avec la ligne |
| Motif du blocage | Apparition | opacity: 0 → opacity: 1 | 200 ms, power2.out | 40 ms après l'icône |
| Nom du déclarant | Apparition | opacity: 0 → opacity: 1 | 200 ms, power2.out | 80 ms après le motif |
| Ligne de blocage | Modification | Ancien texte → nouveau texte par fondu croisé | 200 ms, power2.out | Immédiat |
| Blocage résolu | Changement de données | height: auto → 0, opacity: 1 → 0 | 220 ms, power2.in | Avant déplacement vers la nouvelle colonne |
| Fond de carte | Survol | Fond blanc → fond très légèrement ambré | 180 ms, power2.out | Immédiat |


Alternative prefers-reduced-motion pour chaque ligne : afficher immédiatement la ligne ambre, sans déploiement vertical ni déplacement animé ; conserver une différence de couleur clairement perceptible.

# 9. Zone 8 — Cas particulier : cartes Validées

La validation représente une confirmation positive. Elle doit être visuellement claire, mais sobre.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte passant en Validée | Changement de données | Position initiale → position dans la colonne Validée via FLIP | 400 ms, power3.inOut | Après validation de l'API |
| Badge de statut | Changement de statut | Badge précédent → badge vert | 220 ms, power2.out | Avec le déplacement |
| Coche verte | Apparition | opacity: 0, scale: 0.6 → opacity: 1, scale: 1 | 260 ms, back.out(1.4) | 80 ms après l'arrivée |
| Texte « Validée par Marc K. » | Apparition | opacity: 0, x: 5 → opacity: 1, x: 0 | 220 ms, power3.out | Avec la coche |
| Fond du badge | Confirmation | Vert clair → vert clair final | 180 ms, power2.out | Immédiat |
| Compteur de colonne Validée | Changement de données | Ancienne valeur → nouvelle valeur | 450 ms, power3.out | Après le déplacement |
| Confirmation de validation | Succès API | scale: 1 → 1.04 → 1 | 260 ms, back.out(1.3) | Après réception du succès |
| Badge de validation | Survol | Fond vert clair légèrement renforcé | 150 ms, power2.out | Immédiat |


Alternative prefers-reduced-motion pour chaque ligne : afficher directement la coche, le texte et le statut vert ; ne pas utiliser de rebond ni de déplacement.

# 10. Zone 9 — Glisser-déposer complet (Drag & Drop)

C'est l'interaction la plus importante de la maquette 9.

Le mouvement doit donner l'impression que la carte est physiquement manipulée, sans devenir exagéré. L'utilisateur doit comprendre :
- quelle carte est sélectionnée ;
- où elle se trouve ;
- dans quelle colonne elle va être déposée ;
- à quel emplacement elle sera insérée ;
- si le déplacement a été accepté ou refusé.

## 10.1. Prise de la carte

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte sélectionnée | Début du glisser-déposer | scale: 1 → 1.025 | 150 ms, power2.out | Immédiat |
| Carte sélectionnée | Début du glisser-déposer | y: 0 → -4 | 150 ms, power2.out | Immédiat |
| Ombre | Début du glisser-déposer | Ombre légère → ombre marquée | 180 ms, power2.out | Simultané |
| Bordure | Début du glisser-déposer | Bordure normale → bordure bleue claire | 150 ms, power2.out | Simultané |
| Carte | Début du glisser-déposer | rotate: 0 → -1.5deg | 180 ms, power2.out | Après la prise |
| Contenu de la carte | Début du glisser-déposer | opacity: 1 → 0.98 | 150 ms, power2.out | Simultané |
| Curseur | Début du glisser-déposer | grab → grabbing | Immédiat | Immédiat |


Alternative prefers-reduced-motion pour chaque ligne : aucun zoom, aucune inclinaison ni élévation ; indiquer la sélection par une bordure bleue et un curseur adapté.

## 10.2. Suivi du pointeur

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte flottante | Mouvement du pointeur | x/y de la carte → position du pointeur avec décalage constant | Suivi direct, sans easing artificiel | À chaque événement de pointeur |
| Rotation de la carte | Mouvement horizontal | rotate: -1.5deg → valeur comprise entre -2deg et 2deg | 150 ms, power2.out | Selon la vitesse et la direction |
| Ombre | Mouvement du pointeur | Ombre marquée → légère variation selon la position | 180 ms, power2.out | Continu |
| Opacité | Mouvement du pointeur | opacity: 0.98 → 1 | 150 ms, power2.out | Immédiat |
| Colonnes | Survol d'une colonne cible | Fond normal → fond bleu très léger | 180 ms, power2.out | À l'entrée de la colonne |
| Bordure de la colonne cible | Survol d'une colonne cible | Bordure normale → bordure bleue | 180 ms, power2.out | Avec le fond |
| Zone de dépôt | Entrée dans la colonne cible | opacity: 0, scale: 0.98 → opacity: 1, scale: 1 | 180 ms, power3.out | Immédiat |


Alternative prefers-reduced-motion pour chaque ligne : la carte suit le pointeur sans inclinaison, sans déformation ni effet d'ombre dynamique ; l'indication de la colonne cible reste immédiate.

## 10.3. Emplacement fantôme (Drop placeholder)

L'emplacement fantôme doit conserver la hauteur approximative de la carte déplacée. Il indique précisément où elle sera insérée.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Emplacement fantôme | Début du déplacement | Hauteur 0 → hauteur de la carte | 200 ms, power3.out | Dès que la carte est prise |
| Bordure pointillée | Apparition | opacity: 0 → opacity: 1 | 150 ms, power2.out | Avec la hauteur |
| Fond fantôme | Apparition | Transparent → bleu très clair | 180 ms, power2.out | Simultané |
| Texte « Déposer la tâche ici » | Zone de dépôt vide | opacity: 0, y: 4 → opacity: 1, y: 0 | 200 ms, power3.out | 80 ms après la zone |
| Emplacement fantôme | Changement de position cible | Ancienne position → nouvelle position | 220 ms, power2.inOut | Immédiat |
| Emplacement fantôme | Sortie de colonne | opacity: 1 → 0 | 150 ms, power2.in | Immédiat |
| Emplacement fantôme | Entrée dans une autre colonne | opacity: 0 → 1 | 180 ms, power2.out | Après disparition de l'ancien |
| Bordure pointillée | Déplacement continu | Couleur bleue constante, sans clignotement | Aucune animation continue | Stable pendant le drag |


Alternative prefers-reduced-motion pour chaque ligne : afficher immédiatement un emplacement de même hauteur, avec bordure pointillée bleue ; aucun fondu ni changement de dimension animé.

## 10.4. Réorganisation des cartes autour de l'emplacement fantôme

Les autres cartes doivent s'écarter naturellement pour laisser la place à la carte déplacée.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte située après l'emplacement | Déplacement de l'emplacement fantôme | y: 0 → hauteur de l'emplacement + gap | 220 ms, power3.out | Simultanément |
| Carte située avant l'emplacement | Déplacement de l'emplacement fantôme | Position actuelle → nouvelle position | 220 ms, power3.inOut | Simultanément |
| Cartes de la colonne d'origine | Retrait de la carte | Position initiale → position compacte | 250 ms, power3.inOut | Après apparition du placeholder |
| Cartes de la colonne cible | Arrivée du placeholder | Position initiale → position décalée | 250 ms, power3.inOut | Avec le placeholder |
| Hauteur du conteneur | Déplacement | Hauteur initiale → hauteur recalculée | 220 ms, power2.inOut | Avec le FLIP |
| Carte voisine | Survol par l'emplacement | Position actuelle → nouvelle position | 200 ms, power3.inOut | À chaque changement d'index |


Alternative prefers-reduced-motion pour chaque ligne : réordonner immédiatement les cartes et leurs positions, sans interpolation. Le placeholder reste visible pour préserver la compréhension du déplacement.

## 10.5. Dépôt accepté

La mise à jour métier est confirmée par l'API. L'animation de succès ne commence qu'après cette confirmation.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte flottante | Relâchement dans une zone valide | Position du pointeur → position finale du placeholder | 280 ms, power3.inOut | Immédiat |
| Carte flottante | Relâchement | rotate: valeur actuelle → 0deg | 220 ms, power2.out | Avec le déplacement |
| Carte flottante | Relâchement | scale: 1.025 → 1 | 220 ms, power2.out | Avec le déplacement |
| Ombre | Relâchement | Ombre marquée → ombre normale | 250 ms, power2.out | Simultané |
| Bordure | Relâchement | Bordure bleue → bordure normale | 220 ms, power2.out | Simultané |
| Placeholder | Dépôt confirmé | opacity: 1 → 0, hauteur réservée → 0 | 180 ms, power2.in | Après positionnement de la carte |
| Carte déposée | Succès API | scale: 1 → 1.035 → 1 | 260 ms, back.out(1.3) | À la fin du déplacement |
| Badge de statut | Succès API | Ancien statut → nouveau statut | 220 ms, power2.out | Après le déplacement |
| Compteur colonne source | Succès API | Valeur actuelle → valeur - 1 | 450 ms, power3.out | Immédiat |
| Compteur colonne cible | Succès API | Valeur actuelle → valeur + 1 | 450 ms, power3.out | Simultané |
| Colonne cible | Succès API | Fond légèrement bleuté → fond normal | 250 ms, power2.out | Après la confirmation |
| Carte | Succès API | État déplacé stabilisé | Aucun mouvement supplémentaire | Fin de timeline |


Alternative prefers-reduced-motion pour chaque ligne : placer directement la carte dans sa position définitive, mettre à jour le statut et les compteurs immédiatement ; conserver une brève indication visuelle de succès par couleur.

## 10.6. Dépôt refusé ou échec API

Si le serveur refuse le déplacement, l'interface doit revenir à l'état précédent sans laisser de carte dans une colonne incorrecte.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte flottante | Échec API | Position actuelle → position d'origine | 300 ms, power3.inOut | Immédiat après l'erreur |
| Carte flottante | Échec API | rotate: valeur actuelle → 0deg | 220 ms, power2.out | Avec le retour |
| Carte flottante | Échec API | scale: 1.025 → 1 | 200 ms, power2.out | Avec le retour |
| Bordure de carte | Échec API | Bleu → ambre léger puis normal | 300 ms, power2.out | Pendant le retour |
| Placeholder | Échec API | opacity: 1 → 0, hauteur → 0 | 180 ms, power2.in | Après le retour |
| Cartes voisines | Échec API | Positions provisoires → positions initiales | 250 ms, power3.inOut | Après le retour de la carte |
| Colonne cible | Échec API | Fond bleu léger → fond normal | 180 ms, power2.out | Immédiat |
| Compteurs | Échec API | Valeurs provisoires → valeurs initiales | 350 ms, power3.out | Après restauration |
| Message d'erreur | Échec API | opacity: 0, y: -5 → opacity: 1, y: 0 | 220 ms, power3.out | Après restauration |
| Message d'erreur | Fermeture | opacity: 1 → 0, y: -4 | 180 ms, power2.in | Au clic ou après fermeture explicite |


Alternative prefers-reduced-motion pour chaque ligne : restaurer immédiatement la carte à sa position initiale, remettre les compteurs à leurs valeurs initiales et afficher l'erreur sans déplacement ni rebond.

## 10.7. Annulation du glisser-déposer

L'utilisateur peut annuler en appuyant sur Échap ou en relâchant hors d'une zone valide.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte flottante | Échap | Position actuelle → position initiale | 280 ms, power3.inOut | Immédiat |
| Carte flottante | Relâchement hors zone | Position actuelle → position initiale | 280 ms, power3.inOut | Immédiat |
| Rotation | Annulation | Rotation actuelle → 0deg | 200 ms, power2.out | Avec le retour |
| Placeholder | Annulation | opacity: 1 → 0 | 150 ms, power2.in | Immédiat |
| Cartes voisines | Annulation | Positions provisoires → positions initiales | 250 ms, power3.inOut | Avec le retour |
| Colonnes survolées | Annulation | Fond et bordure actifs → état normal | 180 ms, power2.out | Immédiat |


Alternative prefers-reduced-motion pour chaque ligne : retour immédiat à la position initiale, sans déplacement animé ; les indicateurs de zone de dépôt sont supprimés immédiatement.

# 11. Zone 10 — Ajout rapide avec le bouton « + » d'une colonne

L'ajout rapide permet de créer une tâche directement dans une colonne. Il ne doit pas imposer l'ouverture d'un formulaire complet si seuls les champs essentiels sont nécessaires.

Comportement proposé : clic sur « + », apparition d'une petite carte de saisie intégrée en tête de colonne, puis validation.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône « + » | Clic | rotate: 0 → 90deg | 180 ms, power2.out | Immédiat |
| Carte de saisie | Clic | opacity: 0, y: -8, scale: 0.97 → opacity: 1, y: 0, scale: 1 | 220 ms, power3.out | Après le clic |
| Champ de titre | Apparition | opacity: 0 → opacity: 1 | 180 ms, power2.out | 60 ms après la carte |
| Champ de titre | Focus automatique | Bordure neutre → bordure bleue | 150 ms, power2.out | À l'ouverture |
| Boutons d'action | Apparition | opacity: 0, y: 4 → opacity: 1, y: 0 | 180 ms, power3.out | 80 ms après le champ |
| Validation | Clic / Entrée | scale: 1 → 0.96 → 1 | 150 ms, power2.out | Immédiat |
| Nouvelle carte | Succès API | opacity: 0, y: -12, scale: 0.97 → opacity: 1, y: 0, scale: 1 | 320 ms, power3.out | 50 ms après insertion |
| Compteur de colonne | Succès API | Ancienne valeur → valeur + 1 | 400 ms, power3.out | Simultanément |
| Carte de saisie | Succès API | opacity: 1, height: auto → opacity: 0, height: 0 | 180 ms, power2.in | Après insertion |
| Carte de saisie | Échap / Annuler | opacity: 1, y: 0 → opacity: 0, y: -5 | 160 ms, power2.in | Immédiat |
| Message d'erreur | Échec API | opacity: 0, y: -4 → opacity: 1, y: 0 | 200 ms, power3.out | Après l'échec |


Alternative prefers-reduced-motion pour chaque ligne : ouvrir directement le formulaire intégré, placer immédiatement le focus, afficher la carte créée à sa position finale et remplacer les compteurs sans interpolation.

# 12. Zone 11 — Squelette de chargement

Le squelette doit reproduire les dimensions des vrais composants pour éviter les changements brusques de mise en page.

Il doit être utilisé lors du chargement initial ou lors d'un rechargement de données, sans masquer toute l'interface si seules certaines colonnes sont actualisées.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur de chargement | Requête en attente | opacity: 0 → opacity: 1 | 180 ms, power2.out | Immédiat |
| Squelette des colonnes | Chargement | Fond neutre → fond légèrement contrasté | 200 ms, power2.out | Immédiat |
| Squelette des titres | Chargement | Opacité stable, shimmer léger | Cycle de 1200 ms | Décalage de 100 ms entre lignes |
| Squelette des cartes | Chargement | Formes neutres avec dimensions des cartes réelles | Stable | Stagger de 40 ms |
| Squelette des avatars | Chargement | Cercle gris clair, shimmer discret | Cycle de 1200 ms | Avec les cartes |
| Squelette des badges | Chargement | Capsules grises, shimmer discret | Cycle de 1200 ms | Avec les cartes |
| Données réelles | Réponse API | opacity: 0 → opacity: 1 | 250 ms, power2.out | Après retrait du squelette |
| Squelette | Réponse API | opacity: 1 → opacity: 0 | 150 ms, power2.in | En parallèle du contenu réel |
| Cartes réelles | Réponse API | opacity: 0, y: 6 → opacity: 1, y: 0 | 250 ms, power3.out | Stagger de 25 ms |
| Compteurs réels | Réponse API | Valeur initiale → valeur reçue | 450 ms, power3.out | Avec les cartes |


Alternative prefers-reduced-motion pour chaque ligne : remplacer le shimmer animé par des blocs gris statiques ; afficher les données réelles directement, avec éventuellement un fondu de 100 ms.

# 13. Zone 12 — État vide d'une colonne

Une colonne peut ne contenir aucune tâche après un filtrage, un déplacement ou une suppression.

L'état vide doit rester discret et fonctionnel.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Message d'état vide | Colonne vide | opacity: 0, y: 8 → opacity: 1, y: 0 | 250 ms, power3.out | Après disparition de la dernière carte |
| Icône illustrative | Colonne vide | scale: 0.9 → 1 | 200 ms, back.out(1.2) | 50 ms après le message |
| Texte explicatif | Colonne vide | opacity: 0 → opacity: 1 | 180 ms, power2.out | 80 ms après l'icône |
| Lien « Ajouter une tâche » | Colonne vide | opacity: 0, y: 4 → opacity: 1, y: 0 | 180 ms, power3.out | 100 ms après le texte |
| Message vide | Ajout d'une tâche | opacity: 1 → opacity: 0, y: -4 | 150 ms, power2.in | Avant l'apparition de la carte |
| Conteneur vide | Ajout d'une tâche | Hauteur réservée → hauteur minimale | 200 ms, power2.inOut | Avec l'ajout |


Alternative prefers-reduced-motion pour chaque ligne : afficher immédiatement le message, l'icône et le lien ; supprimer l'état vide dès que la première carte est ajoutée.

# 14. Zone 13 — Réordonnancement et changement de statut

Cette section traite les changements qui ne proviennent pas nécessairement du glisser-déposer : action rapide, menu contextuel, automatisation ou modification depuis une autre vue.

### Exemple : une carte passe de « En cours » à « Bloquée ».

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte source | Changement de statut | opacity: 1 → 0.96 | 150 ms, power2.out | Immédiat |
| Carte | Changement de statut | Position source → position cible par FLIP | 350 ms, power3.inOut | Après réception de la nouvelle donnée |
| Cartes voisines | Réordonnancement | Anciennes positions → nouvelles positions | 300 ms, power3.inOut | Simultanément |
| Badge statut | Changement de statut | Ancien fond → nouveau fond | 200 ms, power2.out | Au début du déplacement |
| Compteur source | Changement de statut | Valeur actuelle → valeur - 1 | 400 ms, power3.out | Simultanément |
| Compteur cible | Changement de statut | Valeur actuelle → valeur + 1 | 400 ms, power3.out | Simultanément |
| Ligne de blocage | Passage en Bloquée | Hauteur 0 → hauteur automatique | 250 ms, power3.out | Après le déplacement |
| Coche de validation | Passage en Validée | scale: 0.7 → 1 | 220 ms, back.out(1.3) | Après le déplacement |
| Auteur de validation | Passage en Validée | opacity: 0, x: 5 → opacity: 1, x: 0 | 200 ms, power3.out | Après la coche |


Alternative prefers-reduced-motion pour chaque ligne : déplacer immédiatement la carte, réordonner les éléments sans transition, appliquer directement les badges et mettre à jour les compteurs.

# 15. Zone 14 — Notifications et retours d'action

Les notifications doivent confirmer les actions sans interrompre le travail.

### 15.1. Succès

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Toast de succès | Action réussie | opacity: 0, y: -8, scale: 0.98 → opacity: 1, y: 0, scale: 1 | 250 ms, power3.out | Immédiat |
| Icône de succès | Toast affiché | scale: 0.7 → 1 | 220 ms, back.out(1.3) | 60 ms après le toast |
| Texte | Toast affiché | opacity: 0 → opacity: 1 | 180 ms, power2.out | 50 ms après l'icône |
| Barre de progression | Toast affiché | scaleX: 1 → 0 | Selon durée d'affichage | Après l'apparition |
| Toast | Fermeture | opacity: 1, y: 0 → opacity: 0, y: -5 | 180 ms, power2.in | À la fermeture |


### 15.2. Erreur

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Toast d'erreur | Erreur API | opacity: 0, y: -8 → opacity: 1, y: 0 | 250 ms, power3.out | Immédiat |
| Icône d'erreur | Toast affiché | scale: 0.7 → 1 | 220 ms, back.out(1.2) | 50 ms après |
| Message | Toast affiché | opacity: 0 → opacity: 1 | 180 ms, power2.out | 50 ms après |
| Carte concernée | Erreur de déplacement | Bordure normale → ambre léger → normale | 300 ms, power2.out | Après retour à l'origine |
| Toast | Fermeture | opacity: 1 → opacity: 0 | 180 ms, power2.in | À la fermeture |


### 15.3. Annulation

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Action annulée | Annulation | Restauration directe des données précédentes | 0 ms pour les données | Immédiat |
| Carte concernée | Annulation | Position provisoire → position initiale | 250 ms, power3.inOut | Immédiat |
| Toast d'annulation | Annulation | opacity: 0, y: -6 → opacity: 1, y: 0 | 220 ms, power3.out | Après restauration |


Alternative prefers-reduced-motion pour chaque ligne : afficher les notifications directement, sans translation ni zoom ; conserver une distinction par couleur et icône.

# 16. Zone 15 — Transitions entre vues Liste et Kanban

La transition doit donner l'impression que les cartes de la vue Kanban proviennent réellement des lignes de la vue Liste.

Il ne faut pas simplement masquer un écran pour afficher l'autre.

Principe : animation FLIP partagée.
1. Identifier les cartes présentes dans la liste et leur position.
2. Identifier les mêmes tâches dans la structure Kanban.
3. Conserver les mêmes identifiants.
4. Mesurer les positions avant le changement.
5. Appliquer la nouvelle disposition.
6. Animer les différences de position et de dimensions.

### 16.1. Liste vers Kanban

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Indicateur de vue | Clic sur Kanban | Position Liste → position Kanban | 250 ms, power3.inOut | Immédiat |
| Tableau Liste | Changement de vue | opacity: 1 → 0 | 180 ms, power2.in | Après capture des positions |
| En-têtes de groupes | Changement de vue | opacity: 1 → 0, y: -4 | 150 ms, power2.in | Simultanément |
| Colonnes Kanban | Changement de vue | opacity: 0, y: 8 → opacity: 1, y: 0 | 300 ms, power3.out | Après l'indicateur |
| Cartes partagées | Changement de vue | Position de la ligne → position de la carte Kanban via FLIP | 400 ms, power3.inOut | Stagger de 25 ms |
| Largeur des cartes | Changement de vue | Largeur de ligne → largeur de carte | 350 ms, power3.inOut | Simultanément |
| Hauteur des cartes | Changement de vue | Hauteur de ligne → hauteur de carte | 350 ms, power3.inOut | Simultanément |
| Contenu de la carte | Changement de vue | Opacité 0.8 → 1 | 200 ms, power2.out | Après le déplacement |
| Compteurs de colonnes | Changement de vue | 0 → valeur réelle | 450 ms, power3.out | Après l'apparition des colonnes |


### 16.2. Kanban vers Liste

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Indicateur de vue | Clic sur Liste | Position Kanban → position Liste | 250 ms, power3.inOut | Immédiat |
| Colonnes | Changement de vue | opacity: 1 → 0 | 180 ms, power2.in | Après capture des positions |
| Cartes | Changement de vue | Position carte → position ligne via FLIP | 400 ms, power3.inOut | Stagger de 20 ms |
| Dimensions | Changement de vue | Dimensions carte → dimensions ligne | 350 ms, power3.inOut | Simultanément |
| Tableau Liste | Changement de vue | opacity: 0 → 1 | 250 ms, power3.out | Après l'indicateur |
| Groupes de lignes | Changement de vue | opacity: 0, y: 5 → opacity: 1, y: 0 | 250 ms, power3.out | Stagger de 30 ms |
| Contenu des lignes | Changement de vue | opacity: 0.8 → 1 | 200 ms, power2.out | Après les lignes |


Alternative prefers-reduced-motion pour chaque ligne : remplacement instantané de la structure Liste/Kanban ; les cartes conservent leurs données et leur ordre, sans animation FLIP.

# 17. Zone 16 — Micro-interactions complémentaires

Ces interactions rendent l'interface vivante sans ajouter de mouvements inutiles.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône de dossier projet | Survol | scale: 1 → 1.08 | 150 ms, power2.out | Immédiat |
| Avatar | Survol | scale: 1 → 1.08 | 150 ms, power2.out | Immédiat |
| Avatar avec tooltip | Survol prolongé | Tooltip opacity: 0, y: 4 → opacity: 1, y: 0 | 180 ms, power3.out | Après délai d'affichage |
| Badge priorité | Survol | scale: 1 → 1.04 | 150 ms, power2.out | Immédiat |
| Badge statut | Changement | opacity: 0.7 → 1 | 180 ms, power2.out | Immédiat |
| Icône trombone | Clic | rotate: 0 → -10deg → 0 | 200 ms, power2.out | Immédiat |
| Icône commentaire | Clic | scale: 1 → 1.12 → 1 | 180 ms, back.out(1.2) | Immédiat |
| Icône calendrier | Clic | scale: 1 → 0.92 → 1 | 180 ms, power2.out | Immédiat |
| Icône trois points | Survol | rotate: 0 → 90deg | 180 ms, power2.out | Immédiat |
| Case à cocher | Clic | scale: 0.85 → 1, coche pathLength: 0 → 1 | 200 ms, back.out(1.3) | Immédiat |
| Badge de compteur | Changement de valeur | scale: 1 → 1.12 → 1 | 220 ms, back.out(1.2) | Avec le compteur |
| Lien de projet | Focus clavier | Bordure ou soulignement progressif | 150 ms, power2.out | Immédiat |
| Carte au focus clavier | Tabulation | Bordure normale → contour bleu | 150 ms, power2.out | Immédiat |
| Bouton secondaire | Survol | Fond blanc → fond gris bleuté | 150 ms, power2.out | Immédiat |
| Bouton primaire | Survol | y: 0 → -1, ombre légère | 160 ms, power2.out | Immédiat |
| Bouton primaire | Clic | scale: 1 → 0.97 → 1 | 140 ms, power2.out | Immédiat |
| Tooltip | Apparition | opacity: 0, y: 4 → opacity: 1, y: 0 | 160 ms, power3.out | Après délai |
| Tooltip | Disparition | opacity: 1 → 0 | 120 ms, power2.in | Immédiat |


Alternative prefers-reduced-motion pour chaque ligne : aucun zoom, rotation, rebond ou tracé animé ; les états de focus, de survol et de sélection restent visibles par les couleurs, bordures et fonds.

# 18. Zone 17 — Navigation clavier et accessibilité

Le Kanban ne doit pas être exclusivement utilisable à la souris.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte focalisée | Tabulation | Bordure normale → contour bleu visible | 150 ms, power2.out | Immédiat |
| Carte sélectionnée au clavier | Entrée / Espace | Fond normal → fond bleu très clair | 150 ms, power2.out | Immédiat |
| Déplacement clavier | Raccourci prévu | Carte actuelle → emplacement suivant | 220 ms, power3.inOut | Immédiat |
| Colonne cible | Navigation clavier | Bordure normale → bordure bleue | 150 ms, power2.out | Immédiat |
| Déplacement validé | Entrée | Carte → position cible | 250 ms, power3.inOut | Après confirmation |
| Déplacement annulé | Échap | Carte → position initiale | 250 ms, power3.inOut | Immédiat |
| Menu contextuel | Échap | Menu ouvert → fermé | 150 ms, power2.in | Immédiat |
| Menu contextuel | Flèches directionnelles | Fond de sélection → nouvel élément | 120 ms, power2.out | Immédiat |


Alternative prefers-reduced-motion pour chaque ligne : appliquer immédiatement les états de focus et de sélection ; aucun mouvement des cartes, mais conserver un contour de focus clairement identifiable.

# 19. Zone 18 — Gestion des données et synchronisation des animations

Les animations doivent refléter la réalité métier et ne pas donner l'impression qu'une opération a réussi avant que le serveur ne l'ait confirmée.

### Règles de synchronisation

| Situation | Comportement attendu | Animation | Durée et easing | Alternative prefers-reduced-motion |
|---|---|---|---|---|
| Données reçues | Remplacer le squelette | Apparition progressive des cartes | 250 ms, power3.out | Remplacement immédiat |
| Mise à jour optimiste | Prévisualiser le changement si autorisé | Animation provisoire de la carte | 250 ms, power3.inOut | Mise à jour instantanée |
| API confirme | Stabiliser le changement | Badge, compteur et position finale | 200–400 ms | Stabilisation immédiate |
| API refuse | Restaurer l'état précédent | Retour de carte et compteurs | 250–350 ms | Restauration immédiate |
| Nouvelle donnée externe | Mettre à jour une tâche | FLIP de l'ancienne à la nouvelle position | 300 ms, power3.inOut | Réorganisation instantanée |
| Tâche supprimée | Retirer la carte | opacity: 1, scale: 1 → opacity: 0, scale: 0.97 | 180 ms, power2.in | Suppression immédiate |
| Tâche ajoutée | Insérer la carte | opacity: 0, y: 8 → opacity: 1, y: 0 | 250 ms, power3.out | Insertion immédiate |
| Tâche modifiée | Actualiser son contenu | Fondu croisé du contenu concerné | 180 ms, power2.out | Actualisation immédiate |
| Tâche déplacée ailleurs | Recalculer sa position | FLIP vers la nouvelle colonne | 350 ms, power3.inOut | Réorganisation immédiate |


# 20. Architecture GSAP / React recommandée

Cette partie constitue la recommandation d'implémentation. Elle n'impose pas une architecture métier particulière, mais vise à rendre les animations maintenables.

## 20.1. Organisation des composants

## 20.2. Timelines recommandées

| Timeline | Responsabilité | Durée cible |
|---|---|---|
| pageIntroTimeline | Entrée initiale de l'écran | 600 ms maximum pour les éléments principaux |
| sidebarIntroTimeline | Entrée de la navigation | 350 ms |
| boardIntroTimeline | Entrée des cinq colonnes | 400 ms |
| cardsIntroTimeline | Apparition des cartes | 350 ms par séquence |
| dragStartTimeline | Prise et soulèvement | 180 ms |
| dragDropTimeline | Dépôt et stabilisation | 300 ms |
| dragCancelTimeline | Retour à la position initiale | 300 ms |
| viewTransitionTimeline | Liste ↔ Kanban | 450 ms |
| columnUpdateTimeline | Réorganisation des cartes | 350 ms |
| quickCreateTimeline | Ajout rapide | 300 ms |
| toastTimeline | Apparition et disparition des notifications | 220 ms |


## 20.3. Hooks personnalisés recommandés

| Hook | Fonction |
|---|---|
| useBoardIntro | Orchestre l'entrée initiale |
| useCardAnimation | Gère les micro-interactions d'une carte |
| useKanbanDrag | Gère le glisser-déposer |
| useFlipLayout | Gère les changements de position |
| useViewTransition | Gère Liste ↔ Kanban |
| useColumnAnimation | Gère les compteurs et changements de colonne |
| useQuickCreateAnimation | Gère l'ajout rapide |
| useReducedMotion | Centralise la préférence d'accessibilité |
| useToastAnimation | Gère les notifications |


## 20.4. Recommandations techniques GSAP
- Utiliser gsap.context() pour encapsuler les animations associées à un composant React.
- Utiliser context.revert() au démontage pour éviter les animations orphelines.
- Utiliser gsap.matchMedia() pour adapter les animations à prefers-reduced-motion.
- Utiliser gsap.quickTo() pour le suivi fluide du pointeur pendant le glisser-déposer.
- Utiliser gsap.utils.toArray() pour les animations en cascade.
- Utiliser gsap.timeline() pour les séquences orchestrées.
- Utiliser Flip.getState() et Flip.from() pour les changements de position et de dimensions.
- Utiliser overwrite: "auto" pour éviter les conflits entre animations successives.
- Éviter de lancer une timeline complète à chaque événement pointermove.
- Utiliser requestAnimationFrame indirectement via GSAP pour synchroniser le suivi du pointeur.
- Ne pas animer les propriétés qui provoquent inutilement un recalcul global de la mise en page.

# 21. Priorisation de l'implémentation

Toutes les animations ne doivent pas nécessairement être développées simultanément. Voici l'ordre recommandé pour conserver une bonne qualité d'implémentation.

| Priorité | Fonctionnalité | Importance | Objectif |
|---|---|---|---|
| P0 | Entrée orchestrée | Essentielle | Donner une identité visuelle à l'écran |
| P0 | Survol des cartes | Essentielle | Rendre l'interface réactive |
| P0 | Drag & Drop complet | Essentielle | Interaction centrale du Kanban |
| P0 | Placeholder et réorganisation FLIP | Essentielle | Compréhension spatiale du déplacement |
| P0 | Succès et échec du dépôt | Essentielle | Retour fiable à l'utilisateur |
| P0 | Compteurs de colonnes | Essentielle | Cohérence des données |
| P0 | Passage en Bloquée / Validée | Essentielle | Compréhension des changements de statut |
| P1 | Transition Liste ↔ Kanban | Importante | Continuité de navigation |
| P1 | Ajout rapide via « + » | Importante | Fluidité de création |
| P1 | Squelette de chargement | Importante | Perception de performance |
| P1 | État vide | Importante | Compréhension des colonnes vides |
| P1 | Filtres et recherche | Importante | Retour visuel des changements |
| P2 | Micro-interactions des avatars | Secondaire | Finition visuelle |
| P2 | Animations des badges | Secondaire | Lisibilité des états |
| P2 | Tooltips | Secondaire | Informations complémentaires |
| P2 | Effets subtils des icônes | Secondaire | Raffinement général |


## 22. Critères de validation finale

La maquette 9 sera considérée comme correctement implémentée lorsque les critères suivants seront respectés :
- L'écran apparaît dans l'ordre prévu, sans apparition désordonnée des éléments.
- Les cinq colonnes apparaissent avec un décalage progressif.
- Les cartes apparaissent avec un stagger léger.
- La transition Liste ↔ Kanban donne une continuité visuelle aux tâches.
- Le drag & drop suit précisément le pointeur.
- La carte soulevée possède une ombre et une inclinaison discrètes.
- Le placeholder indique exactement l'emplacement de dépôt.
- Les cartes voisines se réorganisent sans saut brutal.
- Le dépôt accepté met à jour les compteurs et le statut.
- Le dépôt refusé restaure exactement la position d'origine.
- La touche Échap annule le déplacement.
- Une tâche bloquée affiche son motif de manière claire et non agressive.
- Une tâche validée affiche une confirmation verte discrète.
- Le bouton « + » permet un ajout rapide sans quitter le Kanban.
- Le squelette conserve les dimensions des vraies cartes.
- Les colonnes vides ont un état visuel explicite.
- Les filtres et la recherche actualisent les cartes sans clignotement.
- Les compteurs évoluent correctement après chaque opération.
- Toutes les interactions sont utilisables au clavier.
- prefers-reduced-motion est respecté pour toutes les animations.
- Aucune animation ne bloque une action utilisateur ou une réponse de l'interface.

Orientation finale : SOON LEDGER doit donner l'impression d'un système opérationnel précis et maîtrisé. Le mouvement doit accompagner la logique du travail : une tâche apparaît, progresse, se bloque, est soumise, puis validée. Chaque transition doit raconter clairement ce qui vient de changer, sans distraire l'utilisateur de son travail.