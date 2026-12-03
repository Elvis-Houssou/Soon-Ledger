
#### ChatGPT a dit :

# SOON LEDGER — Spécification Motion Design

SPRINT 1 · MAQUETTE 8 GSAP + React

Cette spécification définit le comportement animé de la vue Liste des tâches. L'objectif est de donner à l'application une sensation de fluidité, de réactivité et de maîtrise, tout en préservant la rapidité d'exécution.

Les animations ne sont pas décoratives : elles doivent aider l'utilisateur à comprendre les changements d'état, les déplacements de tâches, les validations et les interactions.

# SOON LEDGER — SPÉCIFICATION MOTION DESIGN

Module : Tâches — Vue Liste
Sprint : 1
Écran : Maquette 8/7
Technologie : React + GSAP
Format de référence : Desktop 1536 × 1024
Version : 1.0

---

# 1. PRINCIPES GÉNÉRAUX

## 1.1. Philosophie motion

Le système d'animation doit transmettre quatre sensations :
- Fluidité : les transitions ne doivent jamais paraître mécaniques.
- Réactivité : chaque action produit un retour visuel immédiat.
- Lisibilité : les mouvements expliquent les changements de contenu et de structure.
- Maîtrise : les animations restent discrètes et professionnelles.

La priorité absolue est donnée à l'interaction. Une animation ne doit jamais bloquer une action utilisateur, retarder une réponse métier ou empêcher une nouvelle interaction.

## 1.2. Tokens d'animation

| Token | Valeur | Utilisation |
|---|---|---|
| Instant | 150 ms | États simples, focus, petites variations |
| Fast | 180 ms | Hover, icônes, badges |
| Normal | 240 ms | Boutons, champs, cartes |
| Medium | 320 ms | Panneaux, menus, lignes |
| Slow | 420 ms | Transitions de blocs |
| Dramatic | 600 ms | Entrées orchestrées, panneaux importants |
| Counter | 650–900 ms | Évolution des compteurs |


## 1.3. Courbes d'accélération

| Easing | Usage |
|---|---|
| power3.out | Apparitions, déplacements, entrées |
| power2.inOut | Transitions entre deux états |
| power2.out | Hover et feedback |
| power2.in | Disparitions |
| back.out(1.3) | Petites confirmations, sélection |
| none | Progression linéaire, uniquement lorsque nécessaire |


Éviter les rebonds exagérés, les oscillations et les animations de type cartoon.

## 1.4. Règle prefers-reduced-motion

Toutes les animations doivent disposer d'une variante respectant prefers-reduced-motion.

Dans ce mode :
- Supprimer les déplacements et changements d'échelle non essentiels.
- Supprimer les effets de rebond.
- Réduire les transitions à 0–150 ms.
- Conserver les changements d'état, les indicateurs de sélection et les retours indispensables.
- Ne jamais supprimer une information au seul motif que son animation est désactivée.

## 1.5. Convention de lecture des tableaux

Les valeurs de départ et d'arrivée sont exprimées sous la forme :

opacity: 0 → 1

y: 18px → 0

scale: 0.96 → 1

Les valeurs sont indicatives et doivent être adaptées aux dimensions réelles des composants.

---

# 2. SÉQUENCE D'ENTRÉE ORCHESTRÉE DE LA PAGE

L'arrivée sur la page doit présenter progressivement l'interface sans faire attendre l'utilisateur.

Ordre d'apparition obligatoire :
1. Structure générale de la page.
2. Barre supérieure.
3. Titre et compteur global.
4. Sélecteur Liste / Kanban et onglets rapides.
5. Bouton Nouvelle tâche.
6. Barre de filtres et recherche.
7. En-tête du tableau.
8. Groupes de tâches et leurs en-têtes.
9. Lignes de tâches.
10. Barre d'actions flottante si une sélection est déjà présente.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur principal | Chargement | opacity 0 → 1 | 300 ms, power3.out | 0 ms |
| Sidebar | Chargement | opacity 0 → 1 ; x -12 → 0 | 320 ms, power3.out | 0 ms, en parallèle du contenu |
| Logo SOON LEDGER | Chargement | opacity 0 → 1 ; y -5 → 0 | 240 ms, power3.out | 80 ms |
| Navigation sidebar | Chargement | opacity 0 → 1 ; x -8 → 0 | 260 ms, power3.out | Stagger 35 ms |
| Barre supérieure | Chargement | opacity 0 → 1 ; y -8 → 0 | 300 ms, power3.out | 80 ms |
| Recherche globale | Chargement | opacity 0 → 1 ; scale 0.99 → 1 | 240 ms, power3.out | 140 ms |
| Profil Marc Koffi | Chargement | opacity 0 → 1 ; x 8 → 0 | 240 ms, power3.out | 180 ms |
| Titre Tâches | Chargement | opacity 0 → 1 ; y 14 → 0 | 320 ms, power3.out | 120 ms |
| Compteur 12 | Chargement | Valeur initiale 0 → 12 | 700 ms, power2.out | 200 ms |
| Sélecteur Liste / Kanban | Chargement | opacity 0 → 1 ; y 10 → 0 | 260 ms, power3.out | 180 ms |
| Onglets rapides | Chargement | opacity 0 → 1 ; y 8 → 0 | 260 ms, power3.out | Stagger 45 ms |
| Bouton Nouvelle tâche | Chargement | opacity 0 → 1 ; scale 0.97 → 1 | 280 ms, power3.out | 260 ms |
| Barre de filtres | Chargement | opacity 0 → 1 ; y 12 → 0 | 300 ms, power3.out | 240 ms |
| Tableau | Chargement | opacity 0 → 1 | 220 ms, power3.out | 300 ms |
| En-tête des colonnes | Chargement | opacity 0 → 1 ; y 6 → 0 | 220 ms, power3.out | 330 ms |
| Groupes de tâches | Chargement | opacity 0 → 1 ; y 10 → 0 | 300 ms, power3.out | Stagger 70 ms |
| Lignes de chaque groupe | Chargement | opacity 0 → 1 ; y 8 → 0 | 260 ms, power3.out | Stagger 35 ms |
| Barre d'actions flottante | Chargement si sélection existante | opacity 0 → 1 ; y 20 → 0 ; scale 0.98 → 1 | 300 ms, power3.out | Après l'état de sélection |


Important : l'orchestration ne doit pas attendre la fin de toutes les animations pour rendre les contrôles interactifs. Les événements de clic et de clavier doivent fonctionner dès que les éléments sont disponibles.

Reduced motion : affichage immédiat des blocs dans leur ordre structurel, avec au maximum un fondu global de 100 ms. Aucun stagger.

---

# 3. ZONE A — SIDEBAR ET NAVIGATION

La sidebar est fixe, navy #0B1220. L'élément actif Tâches utilise le bleu #2563EB.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Sidebar | Chargement | opacity 0 → 1 ; x -12 → 0 | 320 ms, power3.out | Initial |
| Logo | Survol | opacity 1 → 0.88 ; scale 1 → 1.02 | 180 ms, power2.out | Immédiat |
| Logo | Clic | scale 1 → 0.97 → 1 | 180 ms, back.out(1.3) | Immédiat |
| Item navigation inactif | Survol | background transparent → rgba(255,255,255,0.08) ; x 0 → 2 | 180 ms, power2.out | Immédiat |
| Icône navigation | Survol | scale 1 → 1.08 | 180 ms, power2.out | Simultané |
| Item Tâches actif | Chargement | background #1E40AF → #2563EB ; opacity 0.85 → 1 | 240 ms, power3.out | Après apparition sidebar |
| Item actif | Clic / navigation | Fond de l'ancien item : bleu → transparent ; nouveau : transparent → bleu | 220 ms, power2.inOut | En parallèle de la navigation |
| Indicateur actif | Changement de section | x / y vers la position du nouvel item ; opacity 0 → 1 | 260 ms, power3.out | Timeline dédiée |
| Icônes | Survol | stroke color vers blanc ; scale 1 → 1.06 | 180 ms, power2.out | Immédiat |
| Séparateur | Chargement | scaleX 0 → 1 ; transformOrigin left | 250 ms, power3.out | Après les items |
| Sélecteur d'organisation | Survol | background #17243A → #22334C | 180 ms, power2.out | Immédiat |
| Sélecteur d'organisation | Clic | scale 1 → 0.98 → 1 | 180 ms, power2.out | Ouverture du menu |
| Menu organisation | Clic | opacity 0 → 1 ; y -6 → 0 ; scale 0.98 → 1 | 200 ms, power3.out | Immédiat |
| Menu organisation | Fermeture | opacity 1 → 0 ; y 0 → -4 | 150 ms, power2.in | Immédiat |


Reduced motion : changement de couleur instantané ou fondu de 100 ms ; aucun déplacement latéral, aucune mise à l'échelle.

---

# 4. ZONE B — BARRE SUPÉRIEURE

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Barre supérieure | Chargement | opacity 0 → 1 ; y -8 → 0 | 300 ms, power3.out | 80 ms |
| Recherche globale | Focus | border #E2E8F0 → #2563EB ; box-shadow 0 → 0 0 0 3px rgba(37,99,235,0.12) | 180 ms, power2.out | Immédiat |
| Recherche globale | Perte de focus | border #2563EB → #E2E8F0 ; shadow → none | 180 ms, power2.out | Immédiat |
| Placeholder | Saisie | opacity 1 → 0 | 120 ms, power2.out | Dès le premier caractère |
| Résultats de recherche | Changement de données | opacity 0 → 1 ; y -6 → 0 | 200 ms, power3.out | Après réception des résultats |
| Icône recherche | Focus | color #64748B → #2563EB ; scale 1 → 1.05 | 150 ms, power2.out | Simultané |
| Cloche notification | Survol | scale 1 → 1.08 | 180 ms, power2.out | Immédiat |
| Indicateur notification | Nouvelle notification | scale 0 → 1 ; opacity 0 → 1 | 220 ms, back.out(1.3) | Immédiat |
| Cloche | Clic | rotation 0 → -8 → 8 → 0 degrés | 300 ms, power2.out | Une fois |
| Profil utilisateur | Survol | background transparent → #F1F5F9 | 180 ms, power2.out | Immédiat |
| Avatar | Survol | scale 1 → 1.04 | 180 ms, power2.out | Simultané |
| Menu profil | Clic | opacity 0 → 1 ; y -8 → 0 ; scale 0.98 → 1 | 220 ms, power3.out | Après clic |


Reduced motion : conserver le changement de couleur et les indicateurs statiques. Supprimer la rotation de cloche et les déplacements.

---

# 5. ZONE C — TITRE ET COMPTEUR

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Titre Tâches | Chargement | opacity 0 → 1 ; y 14 → 0 | 320 ms, power3.out | 120 ms |
| Compteur global | Chargement | 0 → valeur réelle | 750 ms, power2.out | Après apparition du titre |
| Compteur | Changement de données | ancienne valeur → nouvelle valeur | 450 ms, power2.out | Dès réception des données |
| Pastille compteur | Survol | background #DBEAFE → #BFDBFE ; scale 1 → 1.04 | 160 ms, power2.out | Immédiat |
| Titre | Actualisation | opacity 1 → 0.7 → 1 | 180 ms, power2.inOut | Une seule fois, si nécessaire |


Règle compteur : éviter le défilement de chiffres trop rapide. L'utilisateur doit pouvoir lire la valeur finale sans effort.

Reduced motion : remplacer le décompte par un changement direct de valeur, éventuellement avec un fondu de 100 ms.

---

# 6. ZONE D — SÉLECTEUR LISTE / KANBAN

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur sélecteur | Chargement | opacity 0 → 1 ; y 10 → 0 | 260 ms, power3.out | 180 ms |
| Bouton Liste actif | Chargement | background #2563EB ; scale 0.98 → 1 | 220 ms, power3.out | Après conteneur |
| Bouton Kanban inactif | Survol | background transparent → #EFF6FF | 160 ms, power2.out | Immédiat |
| Indicateur de sélection | Clic | x vers le nouvel item ; width vers largeur cible | 240 ms, power2.inOut | Immédiat |
| Icône de vue | Changement de vue | scale 1 → 1.08 → 1 | 180 ms, back.out(1.3) | Simultané |
| Contenu de la vue actuelle | Changement de vue | opacity 1 → 0 ; y 0 → -5 | 150 ms, power2.in | Sans attendre avant de charger la nouvelle vue |
| Contenu de la nouvelle vue | Changement de vue | opacity 0 → 1 ; y 8 → 0 | 240 ms, power3.out | Dès que la nouvelle vue est disponible |


Important : le changement de vue ne doit pas attendre la fin d'une animation sortante pour afficher la nouvelle structure. La transition est interrompable.

Reduced motion : remplacement immédiat de la vue, sans translation.

---

# 7. ZONE E — ONGLETS RAPIDES

Onglets : Mes tâches, Mon équipe, En retard 3, Toutes.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Onglets | Chargement | opacity 0 → 1 ; y 8 → 0 | 260 ms, power3.out | Stagger 45 ms |
| Onglet inactif | Survol | background #F1F5F9 → #E2E8F0 | 160 ms, power2.out | Immédiat |
| Onglet actif | Clic | background #DBEAFE → #2563EB ; color navy → white | 220 ms, power2.inOut | Immédiat |
| Indicateur actif | Clic | déplacement horizontal vers onglet choisi | 240 ms, power2.inOut | En parallèle |
| Badge En retard | Chargement | scale 0.85 → 1 ; opacity 0 → 1 | 220 ms, back.out(1.3) | Avec l'onglet |
| Compteur En retard | Changement de données | ancienne valeur → nouvelle valeur | 500 ms, power2.out | 50 ms après mise à jour |
| Résultats de l'onglet | Clic | opacity 0 → 1 ; y 8 → 0 | 220 ms, power3.out | Après sélection |


Reduced motion : aucun déplacement d'indicateur ; changement de fond et de texte en 100 ms maximum.

---

# 8. ZONE F — FILTRES ET RECHERCHE

Composants : Projet, Assigné, Statut, Échéance et recherche locale.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Barre filtres | Chargement | opacity 0 → 1 ; y 12 → 0 | 300 ms, power3.out | 240 ms |
| Chaque filtre | Chargement | opacity 0 → 1 ; y 6 → 0 | 220 ms, power3.out | Stagger 40 ms |
| Filtre inactif | Survol | border #E2E8F0 → #CBD5E1 ; background blanc → #F8FAFC | 160 ms, power2.out | Immédiat |
| Filtre actif | Sélection | border #E2E8F0 → #2563EB ; background → #EFF6FF | 180 ms, power2.out | Immédiat |
| Chevron | Clic | rotation 0 → 180 degrés | 180 ms, power2.inOut | Immédiat |
| Menu déroulant | Ouverture | opacity 0 → 1 ; y -8 → 0 ; scale 0.98 → 1 | 200 ms, power3.out | Immédiat |
| Menu déroulant | Fermeture | opacity 1 → 0 ; y 0 → -5 ; scale 1 → 0.99 | 150 ms, power2.in | Immédiat |
| Option de menu | Survol | background transparent → #EFF6FF | 140 ms, power2.out | Immédiat |
| Option sélectionnée | Clic | background → #DBEAFE ; check opacity 0 → 1 | 160 ms, power2.out | Immédiat |
| Tag de filtre actif | Ajout | opacity 0 → 1 ; scale 0.9 → 1 | 180 ms, back.out(1.3) | Après sélection |
| Tag de filtre actif | Suppression | opacity 1 → 0 ; scale 1 → 0.9 | 150 ms, power2.in | Immédiat |
| Recherche locale | Focus | border #E2E8F0 → #2563EB ; shadow 0 → focus ring | 180 ms, power2.out | Immédiat |
| Résultats filtrés | Changement de données | opacity 0.65 → 1 | 180 ms, power2.out | Dès que les résultats arrivent |
| Bouton réinitialiser | Survol | color #64748B → #2563EB | 150 ms, power2.out | Immédiat |


Réactivité : les filtres doivent être appliqués immédiatement côté interface dès que possible. Le chargement distant peut se poursuivre en arrière-plan.

Reduced motion : menus affichés sans translation ni scale ; apparition par fondu de 100 ms.

---

# 9. ZONE G — TABLEAU ET EN-TÊTES

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur tableau | Chargement | opacity 0 → 1 | 220 ms, power3.out | 300 ms |
| En-tête colonnes | Chargement | opacity 0 → 1 ; y 6 → 0 | 220 ms, power3.out | 330 ms |
| En-tête colonne | Survol | background transparent → #F1F5F9 | 150 ms, power2.out | Immédiat |
| Case sélectionner tout | Survol | border #94A3B8 → #2563EB | 150 ms, power2.out | Immédiat |
| Case sélectionner tout | Clic | scale 1 → 1.15 → 1 | 180 ms, back.out(1.3) | Immédiat |
| Colonne triable | Clic | icône de tri rotation / changement de direction | 180 ms, power2.inOut | Immédiat |
| Indicateur de tri | Changement | opacity 0 → 1 ; scale 0.85 → 1 | 160 ms, back.out(1.3) | Immédiat |


Reduced motion : afficher immédiatement les états de tri et de sélection sans scale.

---

# 10. ZONE H — GROUPES D'ÉCHÉANCES

Groupes : En retard, Aujourd'hui, Cette semaine, Plus tard.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Groupe En retard | Chargement | opacity 0 → 1 ; y 10 → 0 | 300 ms, power3.out | 370 ms |
| Groupe Aujourd'hui | Chargement | opacity 0 → 1 ; y 10 → 0 | 300 ms, power3.out | 440 ms |
| Groupe Cette semaine | Chargement | opacity 0 → 1 ; y 10 → 0 | 300 ms, power3.out | 510 ms |
| Groupe Plus tard | Chargement | opacity 0 → 1 ; y 10 → 0 | 300 ms, power3.out | 580 ms |
| En-tête de groupe | Survol | background → teinte légère du groupe | 160 ms, power2.out | Immédiat |
| Chevron de groupe | Clic | rotation 0 → -90 degrés ; retour 0 à l'ouverture | 200 ms, power2.inOut | Immédiat |
| Groupe replié | Clic | hauteur du contenu → 0 ; opacity 1 → 0 | 220 ms, power2.inOut | Après clic |
| Groupe déplié | Clic | hauteur 0 → hauteur réelle ; opacity 0 → 1 | 280 ms, power3.out | Immédiat |
| Compteur du groupe | Changement de données | ancienne valeur → nouvelle valeur | 450 ms, power2.out | Après actualisation |
| Groupe vide | Dernière ligne supprimée | contenu → état vide ; hauteur ajustée | 220 ms, power2.inOut | Après disparition ligne |


Attention : animer la hauteur du contenu interne, pas celle du groupe entier lorsque cela pourrait déplacer brutalement les groupes suivants.

Reduced motion : repli et dépli sans interpolation de hauteur ; afficher ou masquer immédiatement le contenu.

---

# 11. ZONE I — LIGNES DE TÂCHES

Chaque ligne doit être vivante sans devenir visuellement bruyante.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Ligne de tâche | Chargement | opacity 0 → 1 ; y 8 → 0 | 260 ms, power3.out | Stagger 35 ms |
| Ligne | Survol | background blanc → #F8FAFC | 150 ms, power2.out | Immédiat |
| Ligne survolée | Survol | actions rapides opacity 0 → 1 ; x 6 → 0 | 180 ms, power2.out | 30 ms après hover |
| Ligne survolée | Sortie du pointeur | actions rapides opacity 1 → 0 ; x 0 → 4 | 140 ms, power2.in | Immédiat |
| Ligne sélectionnée | Sélection | background → #EFF6FF ; border-color → #BFDBFE | 180 ms, power2.out | Immédiat |
| Ligne désélectionnée | Sélection | background #EFF6FF → blanc ; border-color → normal | 180 ms, power2.out | Immédiat |
| Ligne | Focus clavier | outline opacity 0 → 1 ; border-color → #2563EB | 150 ms, power2.out | Immédiat |
| Titre de tâche | Survol | color #0F172A → #2563EB | 150 ms, power2.out | Immédiat |
| Projet sous le titre | Survol ligne | opacity 1 → 0.85 | 150 ms, power2.out | Simultané |
| Avatar assigné | Survol | scale 1 → 1.07 | 160 ms, power2.out | Immédiat |
| Avatar assigné | Changement de personne | opacity 0 → 1 ; scale 0.9 → 1 | 220 ms, power3.out | Après confirmation |
| Assignée par | Changement de données | opacity 0.6 → 1 | 180 ms, power2.out | Immédiat |
| Ligne complète | Ouverture | background temporaire #EFF6FF → blanc | 220 ms, power2.out | Après navigation ou fermeture du détail |


Règle : le hover ne doit pas provoquer de déplacement de la ligne, afin d'éviter les oscillations du pointeur.

Reduced motion : changement de couleur immédiat ; actions rapides affichées sans translation.

---

# 12. ZONE J — ÉCHÉANCES

Les retards sont toujours signalés en ambre #F59E0B, jamais en rouge.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Échéance normale | Chargement | opacity 0 → 1 | 180 ms, power2.out | Avec la ligne |
| Échéance dépassée | Chargement | background transparent → #FEF3C7 ; color → #92400E | 220 ms, power2.out | Avec la ligne |
| Badge En retard | Changement de données | scale 0.9 → 1 ; opacity 0 → 1 | 220 ms, back.out(1.3) | Immédiat |
| Échéance modifiée | Changement de données | ancienne date opacity 1 → 0 ; nouvelle date opacity 0 → 1 | 240 ms, power2.inOut | Transition séquentielle courte |
| Échéance prolongée | Changement de données | teinte ambre → neutre si le retard est résolu | 220 ms, power2.out | Après confirmation métier |
| Passage en retard | Changement de données | neutre → ambre ; compteur du groupe actualisé | 300 ms, power3.out | En parallèle du déplacement de groupe |


Reduced motion : changement immédiat de la couleur et de la valeur.

---

# 13. ZONE K — PRIORITÉS

Priorités : Haute, Normale, Basse.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Badge priorité | Chargement | opacity 0 → 1 ; scale 0.95 → 1 | 180 ms, power3.out | Avec la ligne |
| Badge Haute | Survol | background → teinte plus soutenue | 150 ms, power2.out | Immédiat |
| Badge Normale | Survol | background → teinte plus soutenue | 150 ms, power2.out | Immédiat |
| Badge Basse | Survol | background → teinte plus soutenue | 150 ms, power2.out | Immédiat |
| Changement de priorité | Clic / changement de données | ancien badge opacity 1 → 0 ; nouveau badge opacity 0 → 1 ; scale 0.95 → 1 | 220 ms, power2.inOut | Séquentiel |
| Menu de priorité | Clic | opacity 0 → 1 ; y -5 → 0 | 180 ms, power3.out | Immédiat |


Reduced motion : simple changement de couleur et de libellé.

---

# 14. ZONE L — STATUTS

Correspondance visuelle :
- À faire : gris.
- En cours : bleu.
- Bloquée : ambre.
- Soumise : violet.
- Validée : vert.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Badge statut | Chargement | opacity 0 → 1 ; scale 0.96 → 1 | 180 ms, power3.out | Avec la ligne |
| Badge statut | Survol | background légèrement plus soutenu | 150 ms, power2.out | Immédiat |
| Menu de statut | Clic | opacity 0 → 1 ; y -6 → 0 ; scale 0.98 → 1 | 200 ms, power3.out | Immédiat |
| Option de statut | Survol | background transparent → teinte de l'état | 140 ms, power2.out | Immédiat |
| Changement de statut | Sélection | ancienne couleur → nouvelle couleur ; scale 0.96 → 1 | 220 ms, power2.inOut | Immédiat |
| Statut Validée | Changement de données | badge vert opacity 0 → 1 ; scale 0.9 → 1 | 250 ms, back.out(1.3) | Après confirmation |
| Statut Bloquée | Changement de données | badge ambre opacity 0 → 1 ; icône d'information opacity 0 → 1 | 220 ms, power3.out | Après confirmation |
| Statut Soumise | Changement de données | badge violet opacity 0 → 1 | 200 ms, power3.out | Après confirmation |


Important : ne pas animer le statut avant la confirmation métier si le changement peut être refusé par le serveur. En cas d'optimistic UI, prévoir un retour arrière fluide.

Reduced motion : changement direct de badge, sans scale.

---

# 15. ZONE M — PREUVES ET COMMENTAIRES

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône trombone | Survol | color #64748B → #2563EB ; rotation 0 → -8 → 0 degrés | 180 ms, power2.out | Immédiat |
| Compteur preuves | Chargement | opacity 0 → 1 | 180 ms, power2.out | Avec la ligne |
| Compteur preuves | Changement de données | ancienne valeur → nouvelle valeur | 400 ms, power2.out | Après mise à jour |
| Compteur preuves | Preuve ajoutée | scale 1 → 1.12 → 1 | 220 ms, back.out(1.3) | Après confirmation |
| Compteur preuves | Preuve supprimée | valeur précédente → nouvelle valeur | 250 ms, power2.out | Immédiat après confirmation |
| Icône commentaire | Survol | color #64748B → #2563EB ; scale 1 → 1.08 | 160 ms, power2.out | Immédiat |
| Compteur commentaires | Nouveau commentaire | ancienne valeur → nouvelle valeur | 450 ms, power2.out | Après réception |
| Compteur commentaires | Nouveau commentaire | scale 1 → 1.12 → 1 | 200 ms, back.out(1.3) | Après actualisation |
| Indicateur commentaire non lu | Nouvelle donnée | scale 0 → 1 ; opacity 0 → 1 | 180 ms, back.out(1.3) | Immédiat |


Reduced motion : mise à jour directe des nombres ; indicateurs statiques.

---

# 16. ZONE N — ACTIONS RAPIDES AU SURVOL

Actions visibles sur la ligne survolée :
- Changer le statut.
- Ouvrir.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur actions | Survol ligne | opacity 0 → 1 ; x 6 → 0 | 180 ms, power2.out | 30 ms |
| Bouton Changer le statut | Survol | background blanc → #EFF6FF | 150 ms, power2.out | Immédiat |
| Bouton Ouvrir | Survol | background blanc → #EFF6FF ; color → #2563EB | 150 ms, power2.out | Immédiat |
| Bouton | Clic | scale 1 → 0.97 → 1 | 160 ms, power2.out | Immédiat |
| Actions | Sortie du pointeur | opacity 1 → 0 ; x 0 → 4 | 140 ms, power2.in | Immédiat |
| Actions | Focus clavier | opacity 0 → 1 | 120 ms, power2.out | Immédiat |


Important : les actions doivent également être accessibles au clavier et au tactile. Elles ne peuvent pas dépendre exclusivement du hover.

Reduced motion : affichage sans déplacement ; disparition par fondu court.

---

# 17. ZONE O — SÉLECTION MULTIPLE

La barre d'actions flottante apparaît dès qu'au moins une tâche est sélectionnée.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Case individuelle | Clic | scale 1 → 1.18 → 1 ; check opacity 0 → 1 | 180 ms, back.out(1.3) | Immédiat |
| Fond de ligne sélectionnée | Sélection | background blanc → #EFF6FF | 180 ms, power2.out | Simultané |
| Bordure de ligne | Sélection | #E2E8F0 → #BFDBFE | 180 ms, power2.out | Simultané |
| Barre flottante | Première sélection | opacity 0 → 1 ; y 24 → 0 ; scale 0.97 → 1 | 300 ms, power3.out | Immédiat |
| Compteur sélectionné | Sélection supplémentaire | ancienne valeur → nouvelle valeur | 350 ms, power2.out | 30 ms |
| Compteur sélectionné | Sélection supplémentaire | scale 1 → 1.1 → 1 | 180 ms, back.out(1.3) | Simultané |
| Barre flottante | Sélection supplémentaire | Aucun déplacement ; mise à jour du compteur | 150 ms, power2.out | Immédiat |
| Case sélectionner tout | Clic | toutes les cases cochées en stagger visuel léger | 150 ms par groupe, power2.out | Stagger 12 ms |
| Désélection multiple | Clic Annuler | toutes les cases reviennent à leur état neutre | 150 ms, power2.out | Stagger 10 ms |
| Barre flottante | Dernière désélection | opacity 1 → 0 ; y 0 → 16 ; scale 1 → 0.98 | 220 ms, power2.in | Immédiat |
| Bouton Changer le statut | Survol | background → #334155 ; scale 1 → 1.02 | 150 ms, power2.out | Immédiat |
| Bouton Réassigner | Survol | background → #334155 ; scale 1 → 1.02 | 150 ms, power2.out | Immédiat |
| Bouton Annuler | Survol | background → #334155 | 150 ms, power2.out | Immédiat |
| Barre flottante | Clic action | bouton scale 1 → 0.97 → 1 | 150 ms, power2.out | Immédiat |


Important : la barre flottante ne doit pas recouvrir les dernières lignes du tableau. Son positionnement doit rester cohérent avec la zone visible et le scroll.

Reduced motion : affichage et disparition par changement d'opacité de 100 ms ; sélection immédiate.

---

# 18. ZONE P — GLISSER-DÉPOSER ET RÉORDONNANCEMENT

Même si la maquette 8 est une vue Liste, les interactions de réorganisation doivent être anticipées pour les évolutions du module.

Cas concernés :
- Déplacement d'une tâche vers un autre groupe d'échéance.
- Modification de l'échéance.
- Changement de statut entraînant un déplacement dans une autre colonne en vue Kanban.
- Réorganisation manuelle lorsque celle-ci est autorisée.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Poignée de déplacement | Survol | opacity 0 → 1 ; color → #2563EB | 150 ms, power2.out | Immédiat |
| Ligne pendant le drag | Glisser-déposer | scale 1 → 1.02 ; shadow 0 → légère ; opacity 1 → 0.92 | 180 ms, power2.out | Début du drag |
| Ligne déplacée | Glisser-déposer | x/y suivent le pointeur | Contrôlé par le drag | Continu |
| Zone de dépôt | Survol pendant drag | border #E2E8F0 → #2563EB ; background → #EFF6FF | 160 ms, power2.out | À l'entrée |
| Indicateur de position | Déplacement | opacity 0 → 1 ; scaleX 0 → 1 | 150 ms, power3.out | Immédiat |
| Ligne déplacée | Dépôt valide | position actuelle → nouvelle position | 320 ms, power3.out | Après dépôt |
| Lignes voisines | Réorganisation | y actuel → y recalculé | 280 ms, power3.out | Simultané, FLIP |
| Ligne source | Déplacement de groupe | hauteur de ligne → 0 ; opacity 1 → 0 | 220 ms, power2.in | Après confirmation |
| Ligne destination | Déplacement de groupe | hauteur 0 → hauteur réelle ; opacity 0 → 1 ; y 8 → 0 | 280 ms, power3.out | Après mise à jour du groupe |
| Compteur source | Déplacement de groupe | ancienne valeur → nouvelle valeur | 350 ms, power2.out | Simultané |
| Compteur destination | Déplacement de groupe | ancienne valeur → nouvelle valeur | 350 ms, power2.out | Simultané |
| Dépôt invalide | Glisser-déposer | ligne retourne à sa position initiale | 240 ms, power3.out | Immédiat |
| Dépôt refusé par serveur | Erreur | ligne retourne à sa position précédente | 280 ms, power3.out | Après réponse métier |
| Déplacement validé | Confirmation | bordure bleue temporaire → bordure normale | 350 ms, power2.out | Après déplacement |


Technique recommandée : utiliser une animation FLIP (First, Last, Invert, Play) pour les lignes dont la position change. Cela évite les déplacements artificiels et permet de conserver une continuité spatiale.

Reduced motion : aucun suivi animé du pointeur ; déplacement direct au dépôt et mise à jour instantanée des positions.

---

# 19. ZONE Q — SQUELETTE DE CHARGEMENT ET REMPLACEMENT PAR LES DONNÉES

Le squelette doit reprendre la structure réelle du tableau pour éviter les changements de mise en page.

## 19.1. État skeleton

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| En-tête page | Chargement données | contenu masqué, structure conservée | Immédiat | Initial |
| Placeholder titre | Chargement données | bloc gris largeur 120 px | Statique | Immédiat |
| Placeholder compteur | Chargement données | pastille grise largeur 36 px | Statique | Immédiat |
| Barre de filtres | Chargement données | rectangles gris de dimensions identiques aux filtres | Statique | Immédiat |
| En-tête tableau | Chargement données | titres remplacés par blocs gris | Statique | Immédiat |
| Ligne skeleton | Chargement données | blocs gris avec les mêmes largeurs que les colonnes | Statique | 8 à 12 lignes |
| Avatar skeleton | Chargement données | cercle gris | Statique | Avec ligne |
| Shimmer | Chargement données | background-position -100% → 100% | 1200 ms, linéaire | Boucle douce |
| Ligne skeleton | Chargement prolongé | shimmer continu | 1200 ms, linéaire | Jusqu'à réception |


Le shimmer doit rester très discret, dans les nuances #F1F5F9 et #E2E8F0.

## 19.2. Remplacement skeleton → données

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Squelette global | Changement de données | opacity 1 → 0 | 150 ms, power2.in | Réception des données |
| Contenu réel | Changement de données | opacity 0 → 1 | 220 ms, power3.out | Dès que le squelette disparaît |
| Titre | Changement de données | placeholder → texte réel ; opacity 0 → 1 | 180 ms, power3.out | Avec contenu |
| Compteur | Changement de données | valeur réelle 0 → valeur finale | 600 ms, power2.out | Après apparition |
| Avatars | Changement de données | scale 0.9 → 1 ; opacity 0 → 1 | 180 ms, power3.out | Stagger 20 ms |
| Badges | Changement de données | scale 0.95 → 1 ; opacity 0 → 1 | 180 ms, power3.out | Stagger 15 ms |
| Lignes réelles | Changement de données | opacity 0 → 1 ; y 5 → 0 | 220 ms, power3.out | Stagger 20 ms |
| Skeletons restants | Chargement partiel | disparition progressive | 150 ms, power2.in | Après apparition des données correspondantes |


Important : ne pas faire disparaître tout le tableau pour chaque actualisation mineure. Conserver les données existantes et animer uniquement les éléments réellement modifiés.

Reduced motion : suppression du shimmer ; apparition directe des données avec fondu de 100 ms.

---

# 20. ZONE R — ÉTAT VIDE

L'état vide doit être prévu pour :
- Aucune tâche dans l'organisation.
- Aucun résultat après recherche.
- Aucun résultat après application des filtres.
- Groupe d'échéance vide.
- Aucune tâche correspondant à l'onglet sélectionné.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur vide | Changement de données | opacity 0 → 1 ; y 12 → 0 | 280 ms, power3.out | Après disparition des anciennes lignes |
| Icône illustrative | Chargement état vide | opacity 0 → 1 ; scale 0.92 → 1 | 260 ms, power3.out | 50 ms |
| Titre état vide | Chargement état vide | opacity 0 → 1 ; y 8 → 0 | 220 ms, power3.out | 100 ms |
| Description | Chargement état vide | opacity 0 → 1 ; y 6 → 0 | 220 ms, power3.out | 150 ms |
| Bouton action | Chargement état vide | opacity 0 → 1 ; scale 0.97 → 1 | 240 ms, power3.out | 200 ms |
| Bouton principal | Survol | background → bleu plus soutenu ; scale 1 → 1.02 | 160 ms, power2.out | Immédiat |
| Réinitialiser filtres | Clic | filtres → état initial ; résultats → nouvelle liste | 240 ms, power2.inOut | Après action |


Exemples de textes :

Aucune tâche :
« Aucune tâche pour le moment. Créez une tâche pour organiser le travail de votre équipe. »

Recherche sans résultat :
« Aucun résultat trouvé. Essayez une autre recherche. »

Filtres sans résultat :
« Aucune tâche ne correspond à ces filtres. Modifiez vos critères pour afficher davantage de résultats. »

Groupe vide :
« Aucune tâche dans cette période. »

Reduced motion : affichage immédiat de l'état vide, avec fondu de 100 ms maximum.

---

# 21. ZONE S — RETOURS D'ACTION

Les retours d'action doivent distinguer succès, erreur, annulation et attente.

## 21.1. Succès

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Toast succès | Changement de données / succès | opacity 0 → 1 ; y 12 → 0 | 220 ms, power3.out | Immédiat après confirmation |
| Icône check | Succès | scale 0.7 → 1 ; opacity 0 → 1 | 220 ms, back.out(1.3) | 40 ms |
| Texte toast | Succès | opacity 0 → 1 ; x 5 → 0 | 180 ms, power3.out | 70 ms |
| Toast succès | Disparition | opacity 1 → 0 ; y 0 → -6 | 180 ms, power2.in | Après durée d'affichage |
| Ligne modifiée | Succès | background neutre → #ECFDF5 → neutre | 450 ms, power2.inOut | Après confirmation |
| Compteur concerné | Succès | ancienne valeur → nouvelle valeur | 500 ms, power2.out | Simultané |


Exemples :
- « Tâche mise à jour. »
- « Assignation enregistrée. »
- « 2 tâches réassignées. »
- « Statut modifié. »

## 21.2. Erreur

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Toast erreur | Erreur serveur / validation | opacity 0 → 1 ; y 12 → 0 | 220 ms, power3.out | Immédiat |
| Icône erreur | Erreur | opacity 0 → 1 ; scale 0.85 → 1 | 180 ms, power2.out | 30 ms |
| Champ invalide | Erreur de validation | border normal → couleur d'erreur fonctionnelle ; shadow focus ring | 180 ms, power2.out | Immédiat |
| Message validation | Erreur | height 0 → hauteur réelle ; opacity 0 → 1 | 180 ms, power3.out | Après le champ |
| Ligne en échec | Erreur serveur | état optimiste → état précédent | 240 ms, power2.inOut | Dès réception erreur |
| Toast erreur | Disparition | opacity 1 → 0 ; y 0 → -5 | 180 ms, power2.in | Après durée d'affichage |


Exemples :
- « La modification n'a pas pu être enregistrée. »
- « Vous n'avez pas les autorisations nécessaires. »
- « Une erreur est survenue. Réessayez. »

Les erreurs utilisent un indicateur fonctionnel discret, jamais un rouge dominant dans l'interface.

## 21.3. Annulation

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Barre flottante | Annuler | opacity 1 → 0 ; y 0 → 12 | 180 ms, power2.in | Immédiat |
| Cases sélectionnées | Annuler | cochées → décochées | 150 ms, power2.out | Stagger 10 ms |
| Fond lignes | Annuler | #EFF6FF → blanc | 180 ms, power2.out | Simultané |
| Toast annulation | Annulation confirmée | opacity 0 → 1 ; y 12 → 0 | 200 ms, power3.out | Après annulation |
| Action annulée | Restauration | ancien état → état précédent | 240 ms, power2.inOut | Dès restauration |


Exemple : « Sélection annulée. »

## 21.4. Attente / traitement

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton action | Clic action asynchrone | icône normale → spinner | 180 ms, power2.out | Immédiat |
| Spinner | Traitement | rotation 0 → 360 degrés | 700 ms, linéaire | Boucle |
| Texte bouton | Traitement | libellé normal → libellé d'attente | 150 ms, power2.out | Simultané |
| Bouton | Traitement | couleur et dimension conservées | Aucun déplacement | Pendant le traitement |
| Bouton | Succès / erreur | spinner → icône ou libellé final | 180 ms, power2.out | Après réponse |


Le bouton peut afficher « Enregistrement… » ou « Mise à jour… ».

Reduced motion : spinner statique accompagné d'un libellé explicite ; aucun rebond ni déplacement.

---

# 22. ZONE T — TRANSITIONS ENTRE VUES ET PANNEAUX

Transitions concernées :
- Liste → Kanban.
- Liste → détail d'une tâche.
- Liste → panneau de création.
- Liste → panneau de modification.
- Fermeture d'un panneau.
- Retour à la liste.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Liste actuelle | Clic ouvrir tâche | opacity 1 → 0.85 ; x 0 → -4 | 160 ms, power2.inOut | Immédiat |
| Détail tâche | Clic ouvrir tâche | opacity 0 → 1 ; x 16 → 0 | 280 ms, power3.out | Immédiat |
| Panneau latéral | Clic nouvelle tâche | opacity 0 → 1 ; x 40 → 0 | 320 ms, power3.out | Immédiat |
| Overlay | Ouverture panneau modal | opacity 0 → 1 | 220 ms, power2.out | Simultané |
| Panneau | Fermeture | opacity 1 → 0 ; x 0 → 30 | 220 ms, power2.in | Immédiat |
| Overlay | Fermeture | opacity 1 → 0 | 180 ms, power2.in | Simultané |
| Liste restaurée | Fermeture panneau | opacity 0.85 → 1 ; x -4 → 0 | 220 ms, power3.out | En parallèle |
| Vue Kanban | Changement de vue | opacity 0 → 1 ; y 8 → 0 | 260 ms, power3.out | Dès disponibilité |
| Vue Liste | Retour Kanban → Liste | opacity 0 → 1 ; y 8 → 0 | 260 ms, power3.out | Dès disponibilité |
| Panneau filtre avancé | Clic | opacity 0 → 1 ; x 10 → 0 | 220 ms, power3.out | Immédiat |
| Panneau filtre avancé | Fermeture | opacity 1 → 0 ; x 0 → 8 | 180 ms, power2.in | Immédiat |


Important : les transitions de navigation doivent préserver les filtres, la position de scroll et les éventuelles sélections lorsque le contexte métier le permet.

Reduced motion : panneau affiché directement, avec fondu de 100 ms ; aucun glissement.

---

# 23. ZONE U — RACCOURCIS CLAVIER

Raccourcis visibles :
- C : Nouvelle tâche.
- Escape : fermer un menu, un panneau ou annuler une sélection selon le contexte.
- Enter : ouvrir une tâche sélectionnée.
- Space : cocher ou décocher une tâche focalisée.
- Flèches : navigation dans les menus et éléments interactifs.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Raccourci C | Chargement | opacity 0 → 1 | 160 ms, power2.out | Avec bouton |
| Bouton Nouvelle tâche | Touche C | scale 1 → 0.97 → 1 ; background → bleu soutenu | 180 ms, back.out(1.3) | Immédiat |
| Panneau création | Touche C | opacity 0 → 1 ; x 40 → 0 | 320 ms, power3.out | Immédiat |
| Panneau/menu | Escape | opacity 1 → 0 ; x/y vers position de fermeture | 180 ms, power2.in | Immédiat |
| Ligne focalisée | Flèches | outline opacity 0 → 1 ; border → bleu | 150 ms, power2.out | Immédiat |
| Case à cocher | Space | check opacity 0 → 1 ; scale 0.8 → 1 | 160 ms, back.out(1.3) | Immédiat |
| Tâche sélectionnée | Enter | transition vers détail | 280 ms, power3.out | Immédiat |


Règle : les raccourcis ne doivent pas se déclencher lorsque l'utilisateur écrit dans un champ texte, sauf si le raccourci est explicitement prévu pour ce champ.

Reduced motion : focus et changements de sélection immédiats, sans scale.

---

# 24. ZONE V — MICRO-INTERACTIONS GLOBALES

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton primaire | Survol | background #2563EB → #1D4ED8 ; scale 1 → 1.015 | 160 ms, power2.out | Immédiat |
| Bouton primaire | Clic | scale 1 → 0.97 → 1 | 150 ms, power2.out | Immédiat |
| Bouton secondaire | Survol | background blanc → #F8FAFC ; border → #CBD5E1 | 150 ms, power2.out | Immédiat |
| Bouton désactivé | Changement état | opacity 1 → 0.55 | 150 ms, power2.out | Immédiat |
| Champ de saisie | Focus | border → #2563EB ; shadow → focus ring | 180 ms, power2.out | Immédiat |
| Champ invalide | Validation | border → état d'erreur ; message apparaît | 180 ms, power2.out | Après validation |
| Checkbox | Clic | scale 1 → 1.16 → 1 ; check opacity 0 → 1 | 180 ms, back.out(1.3) | Immédiat |
| Radio | Clic | inner dot scale 0 → 1 | 160 ms, back.out(1.3) | Immédiat |
| Badge | Changement de valeur | opacity 0 → 1 ; scale 0.95 → 1 | 180 ms, power3.out | Immédiat |
| Icône Lucide | Survol | color → #2563EB ; scale 1 → 1.06 | 150 ms, power2.out | Immédiat |
| Lien | Survol | color #64748B → #2563EB | 150 ms, power2.out | Immédiat |
| Tooltip | Apparition | opacity 0 → 1 ; y 4 → 0 | 160 ms, power3.out | Après 350 ms de hover |
| Tooltip | Disparition | opacity 1 → 0 ; y 0 → -2 | 120 ms, power2.in | Immédiat |
| Icône chargement | Traitement | rotation 0 → 360 degrés | 700 ms, linéaire | Boucle |
| Confirmation | Succès | scale 0.8 → 1 ; opacity 0 → 1 | 220 ms, back.out(1.3) | Immédiat |


Reduced motion : supprimer les variations de scale, les rotations et les rebonds ; conserver les états de couleur, d'opacité et de focus.

---

# 25. ARCHITECTURE TECHNIQUE GSAP / REACT

## 25.1. Organisation recommandée

Séparer les animations par responsabilité :
- PageEntranceMotion : entrée de la page.
- SidebarMotion : navigation et état actif.
- HeaderMotion : recherche et profil.
- FilterMotion : menus et filtres.
- TaskTableMotion : lignes et groupes.
- TaskSelectionMotion : sélection multiple.
- TaskStatusMotion : badges et changements d'état.
- TaskReorderMotion : FLIP et réorganisation.
- FeedbackMotion : toast et retours d'action.
- PanelTransitionMotion : panneaux et détails.
- ReducedMotionController : respect des préférences utilisateur.

## 25.2. Hooks React recommandés

Utiliser useGSAP() pour gérer le cycle de vie des animations dans les composants React.

Principes :
1. Les animations doivent être initialisées dans un contexte lié au composant.
2. Les sélecteurs doivent être limités au conteneur du composant.
3. Les timelines doivent être nettoyées au démontage.
4. Les animations doivent être réinitialisées proprement lorsqu'un état change.
5. Les événements React ne doivent pas créer des timelines concurrentes non contrôlées.
6. Les animations interrompues doivent pouvoir être remplacées par un nouvel état.
7. Les animations ne doivent jamais modifier les données métier.

## 25.3. Plugins GSAP utiles

| Plugin | Utilisation |
|---|---|
| GSAP Core | Animations de base |
| Flip | Réorganisation des lignes et déplacements entre groupes |
| ScrollTrigger | Animations déclenchées par la visibilité si nécessaire |
| Observer | Gestes avancés si nécessaire |
| Draggable | Drag-and-drop lorsque retenu |


Ne pas introduire un plugin si une animation native GSAP suffit.

## 25.4. Exemple de configuration des tokens
```
export const motionTokens = {
  duration: {
    instant: 0.15,
    fast: 0.18,
    normal: 0.24,
    medium: 0.32,
    slow: 0.42,
    dramatic: 0.6,
    counter: 0.75,
  },

  ease: {
    enter: "power3.out",
    standard: "power2.out",
    transition: "power2.inOut",
    exit: "power2.in",
    confirm: "back.out(1.3)",
  },

  stagger: {
    navigation: 0.035,
    filters: 0.04,
    groups: 0.07,
    rows: 0.035,
    avatars: 0.02,
  },
};
```

## 25.5. Exemple : entrée orchestrée
```
const tl = gsap.timeline({
  defaults: {
    ease: "power3.out",
  },
});

tl.fromTo(
  sidebarRef.current,
  { opacity: 0, x: -12 },
  { opacity: 1, x: 0, duration: 0.32 }
)
.fromTo(
  headerRef.current,
  { opacity: 0, y: -8 },
  { opacity: 1, y: 0, duration: 0.3 },
  0.08
)
.fromTo(
  titleRef.current,
  { opacity: 0, y: 14 },
  { opacity: 1, y: 0, duration: 0.32 },
  0.12
)
.fromTo(
  filtersRef.current,
  { opacity: 0, y: 12 },
  { opacity: 1, y: 0, duration: 0.3 },
  0.24
)
.fromTo(
  tableRef.current,
  { opacity: 0 },
  { opacity: 1, duration: 0.22 },
  0.3
);
```

Cet exemple représente l'orchestration générale. Les lignes et groupes sont animés dans leurs propres contextes pour éviter une timeline unique trop lourde.

## 25.6. Exemple : prise en charge reduced motion
```
const mediaQuery = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

const reducedMotion = mediaQuery.matches;

if (reducedMotion) {
  gsap.set(elements, {
    clearProps: "transform",
    opacity: 1,
  });
} else {
  gsap.fromTo(
    elements,
    { opacity: 0, y: 8 },
    {
      opacity: 1,
      y: 0,
      duration: 0.26,
      stagger: 0.035,
      ease: "power3.out",
    }
  );
}
```

La préférence doit également être observée lorsqu'elle change pendant que l'application est ouverte.

---

# 26. RÈGLES DE PERFORMANCE
1. Privilégier transform et opacity.
2. Éviter les animations répétées de width, height, top, left et des propriétés provoquant des recalculs de layout.
3. Pour les réorganisations, utiliser FLIP.
4. Ne pas animer individuellement plusieurs centaines de lignes simultanément.
5. Limiter le stagger aux lignes visibles ou à un petit lot initial.
6. Utiliser la virtualisation du tableau si le volume de tâches devient important.
7. Désactiver les animations décoratives pendant un drag actif.
8. Ne pas laisser plusieurs timelines contrôler simultanément le même élément.
9. Éviter les boucles infinies inutiles.
10. Nettoyer systématiquement les timelines et les listeners.
11. Ne pas déclencher une animation complète de page à chaque changement de filtre.
12. Respecter les préférences reduced motion.

## Priorité de rendu

Priorité 1 : feedback d'interaction, sélection, focus, changement de statut.

Priorité 2 : déplacement des tâches, apparition des résultats, transitions de panneaux.

Priorité 3 : entrée de page, compteurs et animations décoratives.

Une animation de priorité 3 doit toujours pouvoir être interrompue sans affecter une animation de priorité 1.

---

# 27. CRITÈRES D'ACCEPTATION

La spécification est considérée comme correctement implémentée lorsque :
- La page apparaît dans l'ordre défini.
- Tous les éléments visibles possèdent un comportement motion cohérent.
- Les filtres et menus disposent de transitions d'ouverture et de fermeture.
- Les groupes peuvent être repliés et dépliés sans saut de mise en page.
- Les lignes disposent d'un état hover et d'un état focus.
- Les actions rapides apparaissent et disparaissent proprement.
- Les cases à cocher donnent un retour immédiat.
- La barre de sélection multiple apparaît dès la première sélection.
- La barre disparaît après la dernière désélection.
- Les compteurs évoluent sans clignotement.
- Les badges changent de couleur et de valeur de manière fluide.
- Une tâche qui change de groupe est animée sans saut brutal.
- Les skeletons sont remplacés proprement par les données.
- L'état vide est correctement animé.
- Les retours de succès, d'erreur et d'annulation sont différenciés.
- Les transitions Liste / Kanban sont fluides.
- Les panneaux s'ouvrent et se ferment sans bloquer l'interface.
- Les raccourcis clavier fonctionnent sans animation bloquante.
- Les animations sont compatibles avec prefers-reduced-motion.
- Aucun mouvement n'est nécessaire pour comprendre un changement d'état.
- Aucune animation ne bloque une action utilisateur.
- Le rendu reste fluide pendant les interactions répétées.
- Les animations ne provoquent pas de déplacement intempestif du pointeur ou de perte de focus.

---

# 28. DIRECTIVE FINALE POUR L'IMPLÉMENTATION

L'implémentation GSAP doit donner à SOON LEDGER une identité motion reconnaissable : fluide, précise, professionnelle et expressive.

La vue Liste doit être agréable à utiliser pendant plusieurs heures de travail. Les animations doivent améliorer la compréhension des données, jamais détourner l'attention du travail lui-même.

Règle fondamentale : chaque mouvement doit expliquer quelque chose.

Un changement de statut doit être visible. Une tâche déplacée doit conserver une continuité spatiale. Une sélection doit être immédiatement perceptible. Une erreur doit être compréhensible. Une action réussie doit être confirmée.

Le résultat recherché est une interface vivante, sans agitation visuelle, où la sensation de qualité provient autant de la précision des interactions que de l'esthétique générale.

## Recommandation d'implémentation

Je recommande de développer cette spécification en trois couches plutôt que de programmer toutes les animations dans un seul composant :
1. Motion système : tokens, reduced motion, helpers GSAP et nettoyage des timelines.
2. Motion des composants : sidebar, filtres, badges, lignes, compteurs, boutons et panneaux.
3. Motion métier : déplacement d'une tâche, changement de groupe, sélection multiple, validation et actualisation des données.

Le point technique le plus important sera l'utilisation de GSAP Flip pour les déplacements et réorganisations de tâches. Cela permettra de conserver la continuité visuelle lorsque les tâches changent de groupe ou de position, sans créer d'impression de disparition puis de réapparition.

La prochaine étape utile sera de transformer cette spécification en une architecture de composants React et en hooks GSAP réutilisables, directement exploitable par le développeur.