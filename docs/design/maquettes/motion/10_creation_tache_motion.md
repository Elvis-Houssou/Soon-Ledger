
#### ChatGPT a dit :

# SOON LEDGER — SPÉCIFICATION MOTION 10/10

## Création rapide de tâche — GSAP / React

Écran concerné : Maquette 10 — panneau latéral droit « Nouvelle tâche » superposé à la vue Kanban.

Objectif de l'expérience : rendre la création d'une tâche fluide, précise et agréable, sans ralentir la saisie. Le mouvement doit aider l'utilisateur à comprendre l'ouverture du formulaire, les relations entre les champs, les modifications de critères et de preuves, ainsi que le résultat de son action.

### 1. Principes généraux d'implémentation

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Ouverture du panneau | Bouton « Nouvelle tâche », raccourci C ou « + » d'une colonne | Panneau : x: 100% → 0, opacity: 0 → 1. | 450 ms — power3.out | Démarrage immédiat. Le panneau est interactif dès le début de sa transition. |
| Fermeture du panneau | Échap, clic sur le fond ou bouton Annuler | Panneau : x: 0 → 100%, opacity: 1 → 0. | 350 ms — power3.in | La fermeture ne doit pas attendre la fin de l'animation pour libérer l'interface. |
| État de mouvement global | Chargement initial de l'écran | Les éléments apparaissent avec de légers déplacements et variations d'opacité. | 300–450 ms — power3.out | Une seule timeline principale pour les éléments structurels. |
| Réduction des animations | prefers-reduced-motion: reduce | Remplacer les translations et effets décoratifs par une apparition/disparition simple. | 150 ms — power1.out | Respecter systématiquement la préférence système. |
| Interruption d'animation | Nouvelle action utilisateur pendant une transition | Arrêt de la transition précédente et passage à l'état demandé. | Immédiat | Utiliser gsap.killTweensOf() ou des contextes GSAP correctement nettoyés. |
| Saisie utilisateur | Frappe dans un champ | Aucune animation sur la valeur saisie. Seuls les indicateurs visuels changent. | Immédiat | Ne jamais mettre les champs en attente d'une timeline. |
| Changement de taille du panneau | Redimensionnement de la fenêtre | Largeur et position adaptées au nouveau viewport. | 250 ms — power2.inOut | Recalculer la géométrie sans réinitialiser les champs. |
| Montage React | Ouverture du composant | Création des animations dans un gsap.context(). | Selon les animations | Nettoyage avec context.revert() au démontage. |


Règle fondamentale : les animations ne doivent jamais bloquer le clavier, le clic, la sélection ou l'envoi du formulaire. Le mouvement accompagne l'action, il ne la conditionne pas.

# 2. Ouverture du panneau et transition de l'arrière-plan

Le panneau apparaît depuis la droite. La vue Kanban reste visible en arrière-plan, mais devient secondaire.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Fond sombre | Ouverture depuis « Nouvelle tâche », C ou « + » | background: rgba(11,18,32,0) → rgba(11,18,32,0.38) | 350 ms — power2.out | Commence simultanément au panneau. |
| Flou du Kanban | Ouverture du panneau | filter: blur(0px) → blur(3px) | 400 ms — power2.out | Commence à T+30 ms. |
| Légère désaturation du Kanban | Ouverture du panneau | filter: saturate(1) → saturate(0.82) | 350 ms — power2.out | Simultané au flou. |
| Panneau latéral | Ouverture | x: 100% → 0, opacity: 0 → 1 | 450 ms — power3.out | Départ immédiat. |
| Ombre du panneau | Ouverture | box-shadow: 0 0 0 rgba(0,0,0,0) → -12px 0 40px rgba(11,18,32,0.12) | 400 ms — power2.out | Avec l'entrée du panneau. |
| Bord gauche du panneau | Ouverture | opacity: 0 → 1 | 300 ms — power2.out | Simultanément au panneau. |
| Icône d'en-tête | Ouverture | scale: 0.85 → 1, opacity: 0 → 1 | 300 ms — back.out(1.4) | T+120 ms. |
| Titre « Nouvelle tâche » | Ouverture | y: 8px → 0, opacity: 0 → 1 | 300 ms — power3.out | T+140 ms. |
| Sous-titre « Assignée par vous — Marc Koffi » | Ouverture | y: 6px → 0, opacity: 0 → 1 | 250 ms — power2.out | T+190 ms. |
| Bouton de fermeture | Ouverture | scale: 0.85 → 1, opacity: 0 → 1 | 250 ms — power2.out | T+200 ms. |
| Contenu du formulaire | Ouverture | y: 12px → 0, opacity: 0 → 1 | 350 ms — power3.out | T+220 ms. |
| Pied fixe du panneau | Ouverture | y: 12px → 0, opacity: 0 → 1 | 300 ms — power3.out | T+300 ms. |
| Focus initial | Ouverture terminée | Le champ Titre reçoit le focus ; contour #E2E8F0 → #2563EB, halo 0 → 3px rgba(37,99,235,0.12). | 200 ms — power2.out | Dès que le champ est monté et disponible, sans attendre la fin de la cascade. |


Ordre exact de la séquence d'entrée :
1. Assombrissement de la vue Kanban.
2. Début du flou de l'arrière-plan.
3. Glissement du panneau depuis la droite.
4. Apparition de l'en-tête.
5. Apparition du titre et du sous-titre.
6. Apparition des champs principaux.
7. Apparition des critères de réussite.
8. Apparition des preuves attendues.
9. Apparition des options avancées.
10. Apparition du pied fixe.

Pour une implémentation GSAP, utiliser une timeline avec des positions relatives ("<", "+=0.05"), sans dépendre de la fin de l'ouverture pour autoriser la saisie.

Alternative reduced-motion : supprimer le glissement, le flou et les déplacements. Faire apparaître le panneau par un fondu de 150 ms. Tous les champs sont immédiatement interactifs.

# 3. En-tête et informations de traçabilité

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône du panneau | Apparition de l'en-tête | scale: 0.85 → 1, opacity: 0 → 1 | 250 ms — back.out(1.3) | Avec le titre. |
| Titre « Nouvelle tâche » | Ouverture | y: 8px → 0, opacity: 0 → 1 | 300 ms — power3.out | Première information textuelle visible. |
| Sous-titre d'assignation | Ouverture | opacity: 0 → 1, y: 5px → 0 | 250 ms — power2.out | 60 ms après le titre. |
| Nom « Marc Koffi » | Ouverture | Apparition progressive du texte, sans déplacement excessif. | 200 ms — power2.out | Avec le sous-titre. |
| Bouton fermer | Survol | background: transparent → #F1F5F9, scale: 1 → 1.04 | 180 ms — power2.out | Immédiat. |
| Bouton fermer | Clic | scale: 1 → 0.92 → 1 | 200 ms — power2.out | La demande de fermeture est déclenchée dès le clic. |
| Indication « Assignée par vous » | Survol éventuel | Couleur secondaire légèrement renforcée. | 180 ms — power2.out | Aucun déplacement. |


Alternative reduced-motion : conserver les changements de couleur, supprimer les variations d'échelle et les déplacements.

# 4. Champs principaux du formulaire

Champs concernés :
- Titre
- Assigné
- Échéance
- Priorité
- Projet
- Domaine

### 4.1 Entrée en cascade

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Label Titre | Ouverture | opacity: 0 → 1, y: 6px → 0 | 220 ms — power2.out | Premier champ du formulaire. |
| Champ Titre | Ouverture | opacity: 0 → 1, y: 8px → 0 | 280 ms — power3.out | 40 ms après le label. |
| Label Assigné | Ouverture | opacity: 0 → 1, y: 5px → 0 | 220 ms — power2.out | 70 ms après le champ Titre. |
| Champ Assigné | Ouverture | opacity: 0 → 1, y: 8px → 0 | 280 ms — power3.out | Avec le champ Échéance. |
| Champ Échéance | Ouverture | opacity: 0 → 1, y: 8px → 0 | 280 ms — power3.out | Même ligne que Assigné. |
| Champ Priorité | Ouverture | opacity: 0 → 1, y: 8px → 0 | 280 ms — power3.out | T+80 ms après Assigné. |
| Champ Projet | Ouverture | opacity: 0 → 1, y: 8px → 0 | 280 ms — power3.out | Avec Domaine. |
| Champ Domaine | Ouverture | opacity: 0 → 1, y: 8px → 0 | 280 ms — power3.out | Même ligne que Projet. |


### 4.2 Focus et saisie

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ texte | Focus | Bordure #E2E8F0 → #2563EB, halo 0 → 3px rgba(37,99,235,0.12) | 180 ms — power2.out | Immédiat. |
| Champ texte | Blur | Bordure #2563EB → #E2E8F0, halo 3px → 0 | 180 ms — power2.out | Immédiat. |
| Texte saisi | Frappe clavier | Aucune animation de la valeur. | 0 ms | Ne jamais retarder la saisie. |
| Placeholder | Première saisie | opacity: 1 → 0 | 150 ms — power1.out | Dès la première frappe. |
| Champ valide | Validation réussie | Apparition discrète d'une icône de validation, scale: 0.8 → 1, opacity: 0 → 1. | 200 ms — back.out(1.2) | Après validation, sans remplacer le texte. |
| Champ obligatoire vide | Soumission invalide | Bordure #E2E8F0 → #DC2626, halo léger rouge. | 180 ms — power2.out | Au moment de la validation. |
| Message d'erreur | Soumission invalide | height: 0 → auto, opacity: 0 → 1, y: -4px → 0 | 220 ms — power2.out | Sous le champ concerné. |
| Champ invalide | Nouvelle saisie correcte | Bordure rouge → bleu de focus ou gris si non focalisé. | 180 ms — power2.out | Effacer l'erreur dès que le champ redevient valide. |
| Champ invalide | Erreur persistante | x: 0 → -4px → 4px → -3px → 3px → 0 | 300 ms — power1.inOut | Une seule secousse à la validation, jamais à chaque frappe. |
| Erreur supprimée | Validation corrigée | opacity: 1 → 0, height: auto → 0 | 180 ms — power2.in | La zone se replie sans saut de mise en page. |


Alternative reduced-motion : conserver les changements de bordure et l'apparition des erreurs par fondu. Supprimer les secousses et déplacements.

# 5. Sélecteur d'assigné

Le sélecteur affiche initialement Awa Koné avec son avatar.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ Assigné | Clic | Bordure #E2E8F0 → #2563EB, halo léger. | 180 ms — power2.out | Immédiat. |
| Liste déroulante | Clic | opacity: 0 → 1, y: -6px → 0, scale: 0.98 → 1 | 220 ms — power3.out | Après le clic, ancrée sous le champ. |
| Fond de la liste | Ouverture | Ombre 0 → 0 8px 24px rgba(15,23,42,0.12) | 200 ms — power2.out | Avec la liste. |
| Options de la liste | Ouverture | opacity: 0 → 1, y: 4px → 0 | 180 ms — power2.out | Stagger de 25 ms. |
| Option survolée | Survol | background: #FFFFFF → #F1F5F9 | 150 ms — power2.out | Immédiat. |
| Option sélectionnée | Clic | Fond bleu très pâle, apparition de la coche. | 180 ms — power2.out | La valeur est mise à jour immédiatement. |
| Avatar sélectionné | Changement d'assigné | scale: 0.75 → 1, opacity: 0 → 1, léger déplacement x: -4px → 0 | 250 ms — back.out(1.3) | Après sélection, sans retarder la fermeture de la liste. |
| Nom sélectionné | Changement d'assigné | Fondu de l'ancien nom puis apparition du nouveau. | 180 ms — power2.inOut | En parallèle de l'avatar. |
| Liste déroulante | Clic extérieur ou Échap | opacity: 1 → 0, y: 0 → -4px, scale: 1 → 0.98 | 150 ms — power2.in | Immédiat. |
| Liste déroulante | Sélection | Même fermeture que ci-dessus. | 150 ms — power2.in | Après la mise à jour de l'assigné. |


Alternative reduced-motion : ouverture par fondu simple de 150 ms, avatar affiché directement à sa taille normale.

# 6. Sélecteur de date

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ Échéance | Focus ou clic | Bordure grise → bleue, halo léger. | 180 ms — power2.out | Immédiat. |
| Calendrier | Clic | opacity: 0 → 1, y: -6px → 0, scale: 0.98 → 1 | 220 ms — power3.out | Sous le champ. |
| Mois précédent/suivant | Clic | Chiffres du calendrier : fondu et léger déplacement horizontal. | 200 ms — power2.inOut | Le nouveau mois remplace l'ancien sans décalage. |
| Jour survolé | Survol | Fond transparent → #EFF6FF | 150 ms — power2.out | Immédiat. |
| Jour sélectionné | Clic | Fond #FFFFFF → #2563EB, texte blanc, scale: 1 → 1.05 → 1 | 220 ms — back.out(1.2) | Mettre à jour le champ immédiatement. |
| Valeur de date | Sélection | Ancienne valeur → nouvelle valeur par fondu. | 180 ms — power2.inOut | Après clic sur le jour. |
| Calendrier | Sélection ou clic extérieur | opacity: 1 → 0, y: 0 → -4px | 150 ms — power2.in | Immédiat. |
| Date invalide | Validation | Bordure rouge et message sous le champ. | 180–220 ms — power2.out | Même système que les erreurs générales. |


Alternative reduced-motion : calendrier affiché par fondu, sans déplacement des jours ni zoom de sélection.

# 7. Segment de priorité

Le segment comprend Basse, Normale et Haute. Normale est actif par défaut.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Fond actif | Ouverture | Le fond bleu apparaît sous « Normale ». | 250 ms — power2.out | Pendant l'entrée du formulaire. |
| Pastille de sélection | Clic sur Basse, Normale ou Haute | x: position actuelle → position cible, largeur adaptée à la cellule. | 280 ms — power3.out | Utiliser une interpolation GSAP, pas trois animations indépendantes. |
| Texte de l'option active | Changement de priorité | Couleur #64748B → #FFFFFF, poids de police renforcé. | 180 ms — power2.out | En parallèle du déplacement. |
| Texte de l'option inactive | Changement de priorité | Couleur #FFFFFF → #334155. | 180 ms — power2.out | Simultanément. |
| Survol d'une option | Survol | Légère variation de fond de la zone inactive. | 150 ms — power2.out | Ne doit pas déplacer la pastille active. |
| Sélection répétée | Clic sur la priorité déjà active | Légère confirmation scale: 1 → 1.02 → 1. | 180 ms — back.out(1.2) | Facultatif, une seule fois. |


Alternative reduced-motion : remplacer le déplacement de la pastille par un changement instantané de position et un fondu de couleur de 150 ms.

# 8. Projet et domaine

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Sélecteur Projet | Clic | Liste opacity: 0 → 1, y: -6px → 0, scale: 0.98 → 1 | 220 ms — power3.out | Même comportement que le sélecteur d'assigné. |
| Option Projet | Survol | Fond blanc → gris très clair. | 150 ms — power2.out | Immédiat. |
| Projet sélectionné | Clic | Icône dossier et nom apparaissent par fondu. | 200 ms — power2.out | Mettre à jour le champ immédiatement. |
| Suppression du Projet | Effacement de la valeur | Texte et icône disparaissent par fondu. | 150 ms — power2.in | Le champ redevient vide. |
| Sélecteur Domaine | Clic | Liste déroulante opacity: 0 → 1, y: -6px → 0 | 220 ms — power3.out | Même comportement. |
| Domaine sélectionné | Clic | Icône et libellé apparaissent. | 180 ms — power2.out | Immédiatement après sélection. |
| Clic extérieur | Fermeture des listes | opacity: 1 → 0, y: 0 → -4px | 150 ms — power2.in | Une seule liste ouverte à la fois, sauf besoin fonctionnel contraire. |


Alternative reduced-motion : affichage et fermeture par fondu simple.

# 9. Section « Critères de réussite »

La section contient des lignes éditables, numérotées, avec poignée de déplacement et icône de suppression. Aucun critère n'est présenté comme validé à la création.

### 9.1 Apparition initiale

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Titre de section | Ouverture du panneau | opacity: 0 → 1, y: 8px → 0 | 250 ms — power3.out | Après les champs principaux. |
| Première ligne | Ouverture | opacity: 0 → 1, y: 8px → 0 | 250 ms — power3.out | T+40 ms après le titre. |
| Deuxième ligne | Ouverture | Même animation. | 250 ms — power3.out | Stagger de 45 ms. |
| Troisième ligne | Ouverture | Même animation. | 250 ms — power3.out | Stagger de 45 ms. |
| Numéro du critère | Apparition de la ligne | scale: 0.85 → 1, opacity: 0 → 1 | 200 ms — back.out(1.2) | En parallèle de la ligne. |
| Champ de critère | Apparition | opacity: 0 → 1, x: 6px → 0 | 220 ms — power2.out | En parallèle du numéro. |
| Poignée de déplacement | Survol de la ligne | opacity: 0.5 → 1, scale: 1 → 1.08 | 150 ms — power2.out | La poignée est discrète au repos. |
| Icône de suppression | Survol de la ligne | opacity: 0.5 → 1, couleur neutre légèrement renforcée. | 150 ms — power2.out | Ne pas attirer l'attention en permanence. |


### 9.2 Ajout d'un critère

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Lien « Ajouter un critère » | Clic | Couleur bleue légèrement renforcée, scale: 1 → 0.98 → 1. | 180 ms — power2.out | Le nouvel élément est créé immédiatement dans l'état React. |
| Nouvelle ligne | Ajout | opacity: 0 → 1, y: 10px → 0, height: 0 → auto | 300 ms — power3.out | Après le clic. |
| Numéro du nouveau critère | Ajout | Apparition du numéro recalculé. | 200 ms — back.out(1.2) | Avec la nouvelle ligne. |
| Champ du nouveau critère | Ajout | Bordure bleue, halo léger, focus automatique. | 180 ms — power2.out | Le focus arrive dès que le champ existe. |
| Contenu des lignes suivantes | Ajout | Déplacement vertical vers le bas selon la nouvelle hauteur. | 300 ms — power2.out | GSAP Flip recommandé pour préserver les positions visuelles. |


### 9.3 Suppression d'un critère

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône supprimer | Clic | scale: 1 → 0.88 → 1 | 160 ms — power2.out | Immédiat. |
| Ligne supprimée | Confirmation de suppression | opacity: 1 → 0, x: 0 → 12px, height: auto → 0, marginBottom: valeur → 0 | 250 ms — power2.in | La ligne disparaît avant le réordonnancement. |
| Lignes restantes | Suppression | Transition vers leurs nouvelles positions. | 300 ms — power3.out | Utiliser GSAP Flip après mise à jour du DOM. |
| Numéros restants | Suppression | Transition de l'ancien numéro vers le nouveau. | 200 ms — power2.inOut | Simultanément au réordonnancement. |
| Dernier critère supprimé | Suppression du dernier élément | Affichage d'un état vide léger ou conservation d'une ligne vide selon les règles métier. | 250 ms — power2.out | Ne pas laisser une zone visuellement cassée. |


### 9.4 Réordonnancement par glisser-déposer

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Poignée | Prise en main | scale: 1 → 1.12, couleur neutre → bleu. | 150 ms — power2.out | Au pointer down. |
| Ligne active | Glisser | scale: 1 → 1.02, box-shadow: 0 → 0 8px 20px rgba(15,23,42,0.12), zIndex: 1 → 10 | 180 ms — power2.out | Au début du drag. |
| Ligne active | Suivi du pointeur | Position contrôlée par le système de drag ; légère translation selon le pointeur. | Temps réel | Ne pas utiliser une interpolation lente qui donne une sensation de retard. |
| Emplacement fantôme | Déplacement | Apparition d'une zone pointillée à la position cible. | 180 ms — power2.out | Mise à jour à chaque changement de cible. |
| Autres lignes | Changement de position cible | Déplacement vers les nouvelles positions. | 250 ms — power2.inOut | Utiliser Flip. |
| Ligne déposée | Fin du drag | scale: 1.02 → 1, ombre forte → ombre normale. | 220 ms — power3.out | Après validation du nouvel ordre local. |
| Ligne déposée | Confirmation | Petit retour y: -2px → 0 | 180 ms — back.out(1.1) | Facultatif. |


### 9.5 Modification d'un critère

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ | Focus | Bordure grise → bleue, halo léger. | 180 ms — power2.out | Immédiat. |
| Champ | Modification du texte | Aucun mouvement de la ligne ou du texte. | 0 ms | Saisie libre. |
| Champ | Perte de focus | Bordure bleue → grise. | 180 ms — power2.out | Immédiat. |
| Texte trop long | Retour à la ligne | Hauteur du champ et de la ligne : height: actuelle → nouvelle hauteur. | 200 ms — power2.out | Éviter les sauts visuels. |


Alternative reduced-motion pour toutes les lignes de cette section : apparition par fondu, réordonnancement instantané ou déplacement très court de 150 ms, sans zoom ni rebond. Les opérations d'ajout et de suppression restent immédiates côté données.

# 10. Section « Preuves attendues »

Les preuves sont regroupées dans des cartes légèrement teintées. Chaque groupe possède un mode de validation, des preuves et un lien d'ajout.

### 10.1 Apparition initiale

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Titre « Preuves attendues » | Ouverture | opacity: 0 → 1, y: 8px → 0 | 250 ms — power3.out | Après les critères de réussite. |
| Icône de preuve | Ouverture | scale: 0.85 → 1, opacity: 0 → 1 | 220 ms — back.out(1.2) | Avec le titre. |
| Carte du groupe 1 | Ouverture | opacity: 0 → 1, y: 10px → 0, scale: 0.99 → 1 | 300 ms — power3.out | 50 ms après le titre. |
| En-tête « Toutes requises » | Ouverture | opacity: 0 → 1, y: 4px → 0 | 220 ms — power2.out | Avec la carte. |
| Première preuve | Ouverture | opacity: 0 → 1, x: -4px → 0 | 220 ms — power2.out | Stagger de 40 ms. |
| Deuxième preuve | Ouverture | Même animation. | 220 ms — power2.out | Stagger de 40 ms. |
| Carte du groupe 2 | Ouverture | opacity: 0 → 1, y: 10px → 0, scale: 0.99 → 1 | 300 ms — power3.out | Après la première carte. |
| Lien « Ajouter une preuve » | Ouverture | opacity: 0 → 1, y: 4px → 0 | 200 ms — power2.out | Après les preuves du groupe. |
| Bouton « Ajouter un groupe » | Ouverture | opacity: 0 → 1, y: 6px → 0 | 250 ms — power2.out | Après les cartes. |


### 10.2 Ajouter une preuve

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Lien « Ajouter une preuve » | Clic | scale: 1 → 0.98 → 1, couleur bleue renforcée. | 180 ms — power2.out | L'ajout local est immédiat. |
| Nouvelle ligne de preuve | Ajout | height: 0 → auto, opacity: 0 → 1, y: 8px → 0 | 280 ms — power3.out | Dans le groupe concerné. |
| Icône de preuve | Apparition | scale: 0.8 → 1, opacity: 0 → 1 | 180 ms — back.out(1.2) | Avec la ligne. |
| Champ de libellé | Ajout | Bordure bleue et focus automatique. | 180 ms — power2.out | Focus dès le montage. |
| Lignes suivantes | Ajout | Repositionnement vertical. | 250 ms — power2.out | Flip recommandé. |


### 10.3 Suppression d'une preuve

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône supprimer | Survol | Couleur neutre → couleur d'alerte discrète. | 150 ms — power2.out | Au survol de la ligne. |
| Icône supprimer | Clic | scale: 1 → 0.88 → 1 | 160 ms — power2.out | Suppression locale immédiate. |
| Ligne de preuve | Suppression | opacity: 1 → 0, x: 0 → 8px, height: auto → 0 | 220 ms — power2.in | Après mise à jour de la liste. |
| Lignes restantes | Suppression | Réorganisation verticale par Flip. | 250 ms — power3.out | Après la disparition. |
| Groupe sans preuve | Dernière preuve supprimée | Conserver la carte et afficher un état vide : « Aucune preuve ajoutée ». | 220 ms — power2.out | Ne pas supprimer automatiquement le groupe. |


### 10.4 Ajouter un groupe

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton « Ajouter un groupe » | Clic | Léger retour scale: 1 → 0.98 → 1 | 180 ms — power2.out | Création immédiate du groupe. |
| Nouvelle carte de groupe | Ajout | opacity: 0 → 1, y: 12px → 0, height: 0 → auto | 350 ms — power3.out | Après le clic. |
| En-tête | Ajout | opacity: 0 → 1, y: 4px → 0 | 220 ms — power2.out | 50 ms après la carte. |
| Sélecteur de règle | Ajout | Apparition par fondu. | 200 ms — power2.out | Avec l'en-tête. |
| Zone des preuves vide | Ajout | Apparition d'un texte d'aide et du lien « Ajouter une preuve ». | 220 ms — power2.out | Après l'en-tête. |
| Cartes suivantes | Ajout | Décalage vertical avec Flip. | 300 ms — power2.out | Après insertion. |


### 10.5 Supprimer un groupe

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Groupe | Clic sur supprimer | opacity: 1 → 0, x: 0 → 12px, height: auto → 0 | 260 ms — power2.in | Si suppression sensible, demander confirmation avant l'animation. |
| Groupes restants | Suppression | Déplacement vers les nouvelles positions. | 300 ms — power3.out | Flip après retrait du groupe. |
| Dernier groupe | Suppression | Afficher un état vide avec invitation à ajouter un groupe. | 250 ms — power2.out | Ne pas laisser la section disparaître sans explication. |


### 10.6 Changer « Toutes requises » / « Au moins une »

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Sélecteur de règle | Clic | Ouverture du menu : opacity: 0 → 1, y: -5px → 0 | 200 ms — power3.out | Immédiat. |
| Options du menu | Ouverture | opacity: 0 → 1, y: 4px → 0 | 180 ms — power2.out | Stagger de 25 ms. |
| Option sélectionnée | Clic | Fond bleu pâle, coche visible. | 180 ms — power2.out | Mise à jour métier immédiate. |
| Libellé du sélecteur | Changement | Fondu de l'ancien libellé vers le nouveau. | 180 ms — power2.inOut | Après sélection. |
| Carte du groupe | Changement de règle | Légère transition de teinte selon le type de règle. | 220 ms — power2.out | Sans changer la structure ni déplacer les preuves. |
| Menu | Sélection ou clic extérieur | opacity: 1 → 0, y: 0 → -4px | 150 ms — power2.in | Immédiat. |


Alternative reduced-motion pour cette section : fondu de 150 ms pour l'apparition et la suppression. Réordonnancement immédiat. Aucun zoom ou déplacement décoratif.

# 11. Options avancées

La section est repliée par défaut. Elle contient notamment la description et le reviewer.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Ligne « Options avancées » | Survol | Fond blanc → #F1F5F9 | 150 ms — power2.out | Immédiat. |
| Chevron | Clic | rotation: 0° → 180° | 250 ms — power2.inOut | Simultanément à l'ouverture. |
| Contenu avancé | Clic ouverture | height: 0 → auto, opacity: 0 → 1, y: -6px → 0 | 350 ms — power3.out | Déroulement sous l'en-tête. |
| Label Description | Ouverture | opacity: 0 → 1, y: 4px → 0 | 200 ms — power2.out | 60 ms après le début de l'ouverture. |
| Champ Description | Ouverture | opacity: 0 → 1, y: 6px → 0 | 250 ms — power2.out | Après le label. |
| Champ Reviewer | Ouverture | opacity: 0 → 1, y: 6px → 0 | 250 ms — power2.out | Stagger de 60 ms. |
| Contenu avancé | Clic fermeture | height: auto → 0, opacity: 1 → 0, y: 0 → -4px | 250 ms — power2.in | Après le clic. |
| Chevron | Fermeture | rotation: 180° → 0° | 220 ms — power2.inOut | En parallèle. |
| Champ Reviewer | Clic | Ouverture du sélecteur comme le champ Assigné. | 220 ms — power3.out | Réutiliser le composant de sélection. |


Alternative reduced-motion : hauteur animée uniquement si nécessaire pour éviter un saut, avec un fondu simple. Chevron sans rotation animée.

# 12. Pied fixe du panneau

Le pied comprend « Annuler » et « Créer la tâche — Ctrl + Entrée ».

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Pied du panneau | Ouverture | y: 12px → 0, opacity: 0 → 1 | 300 ms — power3.out | Après les sections principales. |
| Séparateur supérieur | Ouverture | opacity: 0 → 1 | 250 ms — power2.out | Avec le pied. |
| Bouton Annuler | Survol | Fond blanc → gris clair, bordure légèrement renforcée. | 160 ms — power2.out | Immédiat. |
| Bouton Annuler | Clic | scale: 1 → 0.98 → 1 | 160 ms — power2.out | La logique de fermeture démarre immédiatement. |
| Bouton Créer la tâche | Survol | Fond bleu #2563EB → #1D4ED8, légère élévation. | 180 ms — power2.out | Immédiat. |
| Bouton Créer la tâche | Clic | scale: 1 → 0.98 → 1 | 160 ms — power2.out | Le traitement commence sans attendre. |
| Raccourci clavier | Survol | Fond légèrement renforcé. | 150 ms — power2.out | Aucun déplacement. |
| Bouton désactivé | Validation en cours | opacity: 1 → 0.65, curseur désactivé. | 180 ms — power2.out | Uniquement si la protection contre les doubles soumissions est nécessaire. |


Alternative reduced-motion : changements de couleur uniquement, aucun déplacement ou changement d'échelle.

# 13. Fermeture du panneau et garde des modifications non enregistrées

La fermeture est possible par trois moyens : bouton Annuler, bouton fermer ou clic sur l'arrière-plan. Le raccourci Échap ferme également le panneau, sauf lorsqu'un menu ou sélecteur interne doit être fermé en priorité.

### 13.1 Gestion de la garde

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Détection des modifications | Saisie, sélection, ajout, suppression ou changement d'ordre | Aucun mouvement visuel obligatoire ; mise à jour de l'état isDirty. | Immédiat | Calculer la différence par rapport aux valeurs initiales. |
| Demande de fermeture | Échap, Annuler, clic sur le fond | Si isDirty = false, fermeture directe. Si isDirty = true, afficher une confirmation. | Immédiat | Toujours vérifier l'état avant de fermer. |
| Fond de confirmation | Affichage de la garde | opacity: 0 → 1, fond légèrement plus sombre. | 200 ms — power2.out | Au-dessus du panneau, sans perdre les données. |
| Dialogue de confirmation | Affichage | opacity: 0 → 1, y: 8px → 0, scale: 0.98 → 1 | 250 ms — power3.out | Après le fond. |
| Titre du dialogue | Affichage | opacity: 0 → 1, y: 4px → 0 | 200 ms — power2.out | Avec le dialogue. |
| Bouton « Continuer l'édition » | Clic | Dialogue : opacity: 1 → 0, scale: 1 → 0.98 | 180 ms — power2.in | Fermer la confirmation, conserver les données et le focus logique. |
| Bouton « Abandonner » | Clic | Dialogue disparaît, puis panneau et fond se ferment. | 200 ms + 350 ms | Vider les données uniquement après confirmation de l'abandon. |
| Clic extérieur au dialogue | Clic | Fermer uniquement la confirmation. | 180 ms — power2.in | Ne pas fermer le panneau. |
| Échap dans le dialogue | Échap | Fermer la confirmation et revenir au formulaire. | 180 ms — power2.in | Ne pas abandonner les modifications. |


Texte recommandé pour la garde :
- Titre : « Abandonner les modifications ? »
- Message : « Les informations saisies ne seront pas enregistrées. »
- Action secondaire : « Continuer l'édition »
- Action destructive : « Abandonner »

### 13.2 Fermeture effective

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Contenu du panneau | Fermeture confirmée | opacity: 1 → 0, x: 0 → 12px | 180 ms — power2.in | Commence avant le déplacement global du panneau. |
| Panneau | Fermeture | x: 0 → 100%, opacity: 1 → 0 | 350 ms — power3.in | Après 30 ms de disparition du contenu. |
| Fond sombre | Fermeture | background: rgba(11,18,32,0.38) → rgba(11,18,32,0) | 300 ms — power2.in | Simultanément au panneau. |
| Flou arrière-plan | Fermeture | blur(3px) → blur(0px) | 300 ms — power2.inOut | Simultanément. |
| Kanban | Fermeture | saturate(0.82) → saturate(1) | 250 ms — power2.out | En parallèle du retrait du flou. |
| Dialogue de confirmation | Fermeture | opacity: 1 → 0, scale: 1 → 0.98 | 180 ms — power2.in | Si ouvert, le dialogue disparaît avant le panneau. |
| Retour du focus | Fermeture | Focus rendu au bouton qui a déclenché l'ouverture. | Immédiat après fermeture | Respecter la navigation clavier et l'accessibilité. |


Alternative reduced-motion : fermeture par fondu de 150 ms. Aucun glissement horizontal, aucun flou.

# 14. Validation du formulaire

La validation intervient lors de l'envoi ou lorsqu'un champ déjà touché perd le focus, selon la stratégie de validation retenue.

### 14.1 Validation des champs obligatoires

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ Titre vide | Soumission | Bordure neutre → rouge, halo rouge léger. | 180 ms — power2.out | Première erreur à signaler. |
| Message Titre | Soumission | height: 0 → auto, opacity: 0 → 1, y: -4px → 0 | 220 ms — power2.out | Sous le titre. |
| Champ Assigné invalide | Soumission | Bordure rouge et halo. | 180 ms — power2.out | Après vérification des données. |
| Message Assigné | Soumission | Apparition sous le champ. | 220 ms — power2.out | Dans la même séquence que les autres erreurs. |
| Champ Échéance invalide | Soumission | Bordure rouge et halo. | 180 ms — power2.out | Si date absente ou invalide. |
| Message Échéance | Soumission | opacity: 0 → 1, height: 0 → auto | 220 ms — power2.out | Sous le champ. |
| Critère vide | Soumission | Bordure du champ concerné rouge, message d'erreur discret. | 180–220 ms — power2.out | Uniquement si les critères sont obligatoires selon la règle métier. |
| Preuve incomplète | Soumission | Bordure du champ de preuve concerné et message explicatif. | 180–220 ms — power2.out | Seulement si le type de preuve exige un libellé. |
| Section contenant une erreur | Soumission | Léger halo de bordure autour de la section. | 220 ms — power2.out | Aider à localiser l'erreur sans faire clignoter la section. |
| Premier champ invalide | Soumission | Défilement doux jusqu'au premier champ invalide. | 300 ms — power2.out | Le focus est déplacé vers le champ concerné. |
| Bouton Créer | Soumission invalide | x: 0 → -3px → 3px → 0 | 250 ms — power1.inOut | Une seule confirmation discrète. |


### 14.2 Validation réussie

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champs valides | Validation réussie | Bordures d'erreur éventuelles → bordures neutres. | 180 ms — power2.out | Effacer les erreurs précédentes. |
| Indicateurs d'erreur | Validation réussie | opacity: 1 → 0, height: auto → 0 | 180 ms — power2.in | Avant l'envoi. |
| Bouton Créer | Validation réussie | Passage de l'état normal à l'état chargement. | 180 ms — power2.out | Début de la requête API. |


Alternative reduced-motion : conserver les indications de couleur et les messages, supprimer les secousses et les déplacements de défilement animés.

# 15. Envoi de la tâche — état de chargement

L'envoi doit être déclenché immédiatement après validation. Le bouton doit empêcher les doubles soumissions, mais le reste de l'interface ne doit pas être inutilement bloqué.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton Créer | Soumission valide | background: #2563EB → #1D4ED8 | 180 ms — power2.out | Dès le lancement de la requête. |
| Libellé « Créer la tâche » | Chargement | opacity: 1 → 0, léger déplacement y: 0 → -3px | 150 ms — power2.in | Immédiatement. |
| Spinner | Chargement | opacity: 0 → 1, scale: 0.8 → 1, rotation continue. | 180 ms — power2.out | Après disparition du libellé. |
| Texte « Création… » | Chargement | opacity: 0 → 1 | 180 ms — power2.out | Simultanément au spinner. |
| Bouton | Chargement | Largeur conservée, aucune variation de taille brutale. | 150 ms — power2.out | Éviter le déplacement du pied de panneau. |
| Bouton | Chargement | Désactivation des doubles clics. | Immédiat | Désactivation fonctionnelle, pas simplement visuelle. |
| Formulaire | Chargement | Les champs restent visibles et leurs valeurs conservées. | 0 ms | Ne pas masquer le formulaire. |
| Bouton Annuler | Chargement | Peut être désactivé selon la stratégie de soumission. | 150 ms — power2.out | Si l'annulation de requête n'est pas supportée, éviter de donner l'impression que la création est annulable. |


Alternative reduced-motion : remplacer le spinner animé par une icône statique de chargement ou un indicateur de progression simple. Le bouton change d'état sans transition complexe.

# 16. Succès API — création confirmée

Le succès ne doit être joué qu'après confirmation de l'API. Une tâche ne doit pas apparaître comme créée avant cette confirmation.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Spinner | Réponse API réussie | Rotation → disparition par fondu. | 150 ms — power2.in | À réception de la réponse. |
| Icône de succès | Réponse API réussie | scale: 0.6 → 1, opacity: 0 → 1 | 250 ms — back.out(1.4) | Remplace le spinner. |
| Libellé du bouton | Succès | « Création… » → « Tâche créée » | 180 ms — power2.inOut | Après l'icône. |
| Bouton | Succès | Fond bleu → vert discret, puis état normal si nécessaire. | 250 ms — power2.out | Éviter un vert dominant ou une transformation excessive. |
| Notification toast | Succès | opacity: 0 → 1, y: -10px → 0, scale: 0.98 → 1 | 280 ms — power3.out | T+100 ms. Message : « La tâche a été créée. » |
| Panneau | Succès | Fermeture normale du panneau. | 350 ms — power3.in | Après la confirmation visuelle, sans délai prolongé. |
| Fond | Succès | Opacité 0.38 → 0, flou 3px → 0. | 300 ms — power2.inOut | Avec la fermeture. |
| Vue Kanban | Succès | Restauration de la netteté et de la saturation. | 250 ms — power2.out | Simultanément. |
| Nouvelle carte | Succès en vue Kanban | opacity: 0 → 1, y: 14px → 0, scale: 0.97 → 1 | 350 ms — back.out(1.15) | Après la fermeture du panneau ou dès que la vue est de nouveau accessible. |
| Nouvelle ligne | Succès en vue Liste | opacity: 0 → 1, y: 8px → 0, légère mise en évidence bleue. | 300 ms — power3.out | Après insertion dans le groupe d'échéance approprié. |
| Carte nouvellement créée | Succès | Bordure bleue très pâle → bordure normale. | 600 ms — power2.inOut | Mise en évidence temporaire pour aider à la repérer. |
| Compteur de colonne | Succès Kanban | Ancienne valeur → nouvelle valeur avec interpolation numérique. | 400 ms — power2.out | Simultanément à l'apparition de la carte. |
| Compteur de liste | Succès Liste | Ancienne valeur → nouvelle valeur. | 400 ms — power2.out | Après insertion de la ligne. |
| Position de la nouvelle carte | Succès | Insertion dans la colonne correspondant au statut initial de la tâche. | 300 ms — power3.out | Ne pas imposer un emplacement arbitraire si le tri est configuré. |


Règle importante : si la tâche a un statut initial « À faire », elle doit apparaître dans cette colonne. En vue Liste, elle doit rejoindre le groupe correspondant à son échéance. L'animation accompagne le véritable ordre de tri, elle ne le remplace pas.

Alternative reduced-motion : apparition par fondu de 150 ms, compteur mis à jour sans interpolation, aucune mise en évidence prolongée.

# 17. Échec API — conservation des données

L'échec doit être clairement visible sans faire disparaître les informations saisies. L'utilisateur doit pouvoir corriger ou réessayer.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Spinner | Réponse API en erreur | Disparition du spinner par fondu. | 150 ms — power2.in | À réception de l'erreur. |
| Bouton Créer | Erreur API | Retour à l'état normal : spinner → libellé « Créer la tâche ». | 180 ms — power2.out | Après disparition du spinner. |
| Bouton Créer | Erreur API | Réactivation du bouton. | Immédiat | Autoriser une nouvelle tentative. |
| Bandeau d'erreur | Erreur API | opacity: 0 → 1, y: -6px → 0, height: 0 → auto | 250 ms — power3.out | En haut du formulaire ou juste sous l'en-tête. |
| Icône d'erreur | Erreur API | scale: 0.8 → 1, opacity: 0 → 1 | 200 ms — back.out(1.2) | Avec le bandeau. |
| Message | Erreur API | Apparition par fondu. | 180 ms — power2.out | Exemple : « Impossible de créer la tâche. Vérifiez votre connexion et réessayez. » |
| Panneau | Erreur API | Aucun déplacement ni fermeture. | 0 ms | Le formulaire reste ouvert. |
| Tous les champs | Erreur API | Valeurs conservées, aucun reset. | 0 ms | Aucun champ ne doit perdre son contenu. |
| Critères | Erreur API | Contenu et ordre conservés. | 0 ms | Aucun critère ne doit disparaître. |
| Preuves et groupes | Erreur API | Contenu, règle de validation et ordre conservés. | 0 ms | Aucune perte de données. |
| Notification toast | Erreur API | Apparition en haut à droite ou dans le panneau. | 250 ms — power3.out | Seulement si le message ne double pas le bandeau d'erreur. |
| Nouvelle tentative | Clic sur Créer | Reprise de l'état chargement. | 180 ms — power2.out | Réutiliser exactement le même état du formulaire. |


Alternative reduced-motion : affichage de l'erreur par fondu simple. Pas de secousse du panneau. Les données restent intégralement visibles.

# 18. Transition entre Kanban et Liste pendant la création

Le formulaire doit rester cohérent avec la vue qui l'a ouvert. Si la navigation est autorisée pendant l'ouverture, le panneau conserve son état.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Panneau ouvert | Changement Liste ↔ Kanban | Le panneau reste fixe à droite. | 0 ms | Ne pas fermer le formulaire automatiquement. |
| Fond assombri | Changement de vue | Conserve la même opacité. | 0 ms | Le contexte modal reste actif. |
| Vue en arrière-plan | Changement de vue | Transition du contenu sous le panneau. | 300 ms — power2.inOut | Le panneau ne doit pas être affecté. |
| Données du formulaire | Changement de vue | Aucun changement. | 0 ms | Tous les champs et sélections restent conservés. |
| Succès de création | Vue Kanban active | Apparition de la carte dans la bonne colonne. | 350 ms — power3.out | Utiliser le composant de carte existant. |
| Succès de création | Vue Liste active | Apparition de la ligne dans le groupe correspondant. | 300 ms — power3.out | Utiliser le composant de ligne existant. |


Alternative reduced-motion : changement de vue par fondu de 150 ms, sans translation.

# 19. Raccourcis clavier et navigation

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Ouverture du panneau | Raccourci C | Même ouverture que le bouton principal. | 450 ms — power3.out | Seulement si aucun champ texte ou éditeur ne possède le focus. |
| Création de tâche | Ctrl + Entrée | Même séquence que le clic sur « Créer la tâche ». | Selon l'état | Vérifier la validité avant l'envoi. |
| Fermeture du panneau | Échap | Même séquence que le bouton fermer. | 350 ms — power3.in | Fermer d'abord les menus et sélecteurs ouverts. |
| Navigation entre champs | Tab / Shift + Tab | Focus : contour gris → bleu, halo léger. | 180 ms — power2.out | Respecter l'ordre naturel du formulaire. |
| Activation d'un bouton | Entrée ou Espace | Léger retour visuel scale: 1 → 0.98 → 1. | 160 ms — power2.out | Même résultat que le clic. |
| Navigation dans une liste | Flèches haut/bas | Déplacement de la surbrillance entre les options. | 150 ms — power2.out | Ne pas déplacer le menu lui-même. |
| Sélection dans une liste | Entrée | Mise à jour de la valeur et fermeture du menu. | 180 ms — power2.out | Identique au clic. |


Alternative reduced-motion : focus visible par changement de bordure et de fond, sans variation d'échelle.

# 20. États vides et cas limites

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Aucun critère | Suppression de tous les critères, si autorisée | Apparition d'un texte discret invitant à ajouter un critère. | 220 ms — power2.out | Le lien « Ajouter un critère » reste visible. |
| Aucun groupe de preuves | Suppression de tous les groupes | Apparition d'un état vide « Aucune preuve attendue ». | 250 ms — power2.out | Bouton « Ajouter un groupe » reste visible. |
| Groupe sans preuve | Suppression de toutes les preuves d'un groupe | Texte d'aide et lien d'ajout apparaissent. | 220 ms — power2.out | La carte du groupe reste en place. |
| Liste d'assignés vide | Chargement sans résultat | Message « Aucun membre trouvé ». | 200 ms — power2.out | Dans la liste déroulante. |
| Recherche sans résultat | Saisie dans un sélecteur | Anciennes options disparaissent, message vide apparaît. | 180 ms — power2.inOut | Ne pas fermer la liste. |
| Erreur de chargement des membres | Échec API | Message d'erreur et lien de réessai. | 220 ms — power2.out | Conserver le champ. |
| Échéance indisponible | Chargement ou erreur | Message discret sous le champ. | 200 ms — power2.out | Le reste du formulaire reste utilisable si possible. |
| Groupe très long | Ajout de nombreuses preuves | Défilement interne du panneau et hauteur des cartes adaptée. | 250 ms — power2.out | Ne pas animer toutes les lignes simultanément au-delà de la zone visible. |
| Formulaire très long | Ajout de contenu | Scroll vers le champ nouvellement ajouté si nécessaire. | 250 ms — power2.out | Ne jamais masquer le pied fixe. |


Alternative reduced-motion : états vides affichés par fondu de 150 ms. Pas de déplacement de scroll animé.

# 21. Architecture GSAP recommandée pour React

Pour éviter les conflits d'animation et garantir un comportement prévisible, il est préférable de séparer les animations par responsabilité.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| PanelTimeline | Ouverture / fermeture | Contrôle du panneau, de l'overlay, du flou et de l'en-tête. | 350–450 ms — power3.out / power3.in | Timeline principale. |
| FormEntranceTimeline | Première ouverture | Entrée en cascade des champs et sections. | 220–350 ms — power3.out | Déclenchée après le montage du panneau. |
| FieldMotion | Focus, blur, erreur, validation | Bordure, halo, message d'erreur, secousse. | 150–300 ms | Une instance par champ. |
| DropdownMotion | Ouverture et fermeture des sélecteurs | Opacité, translation et échelle. | 150–220 ms | Un seul menu ouvert à la fois. |
| PriorityMotion | Changement de priorité | Déplacement de la pastille. | 280 ms — power3.out | Une seule cible active. |
| CriteriaMotion | Ajout, suppression, drag | Hauteur, opacité, Flip, réordonnancement. | 180–350 ms | Synchronisé avec l'état React. |
| EvidenceMotion | Ajout, suppression, changement de règle | Apparition des lignes, cartes et menus. | 180–350 ms | Chaque groupe gère sa propre timeline. |
| AdvancedMotion | Ouverture / fermeture | Hauteur et opacité du contenu avancé. | 250–350 ms | Indépendant du reste du formulaire. |
| SubmitMotion | Soumission | Spinner, succès, erreur. | 150–280 ms | Piloté par l'état de la requête API. |
| ToastMotion | Succès / erreur | Entrée et sortie de notification. | 220–300 ms | Réutilisable dans toute l'application. |


### Organisation React conseillée

### Recommandations techniques
1. GSAP Context : chaque composant qui possède des animations doit les encapsuler dans un gsap.context() afin de faciliter le nettoyage lors du démontage.
2. GSAP Flip : l'utiliser pour les critères, les preuves et les groupes qui changent d'ordre ou de position. Cela évite les sauts visuels lors des modifications du DOM.
3. État React comme source de vérité : GSAP anime les éléments, mais ne doit jamais devenir le gestionnaire des valeurs du formulaire. Les champs, critères, preuves et groupes doivent rester pilotés par React.
4. Animation conditionnelle : utiliser prefers-reduced-motion pour adapter les timelines, plutôt que de multiplier les conditions dans chaque callback.
5. Gestion des interactions : les événements doivent mettre à jour l'état immédiatement. L'animation doit ensuite refléter cet état.
6. Pas de double animation : un élément ne doit pas être animé simultanément par deux timelines concurrentes. Lorsqu'une nouvelle action arrive, tuer ou remplacer proprement l'animation précédente.
7. Accessibilité : conserver le focus dans le panneau tant qu'il est ouvert, restaurer le focus à sa fermeture et rendre les erreurs accessibles aux lecteurs d'écran.
8. Scroll : le panneau possède son propre espace de défilement. Le pied reste fixe. Lorsqu'un champ est ajouté ou devient invalide, faire défiler le contenu sans déplacer le pied.

# 22. Synthèse des timings de référence

| Interaction | Durée cible | Easing |
|---|---|---|
| Ouverture du panneau | 450 ms | power3.out |
| Fermeture du panneau | 350 ms | power3.in |
| Overlay | 300–350 ms | power2.out |
| Flou arrière-plan | 300–400 ms | power2.out |
| Apparition d'un champ | 220–280 ms | power3.out |
| Focus / blur | 180 ms | power2.out |
| Apparition d'une erreur | 220 ms | power2.out |
| Ouverture d'un menu | 200–220 ms | power3.out |
| Sélection d'un assigné | 180–250 ms | power2.out / back.out(1.2) |
| Déplacement de priorité | 280 ms | power3.out |
| Ajout d'un critère | 280–300 ms | power3.out |
| Suppression d'un critère | 220–250 ms | power2.in |
| Réordonnancement | 250–300 ms | power3.out |
| Ajout d'une preuve | 250–280 ms | power3.out |
| Suppression d'une preuve | 220 ms | power2.in |
| Ajout d'un groupe | 300–350 ms | power3.out |
| Ouverture des options avancées | 350 ms | power3.out |
| Fermeture des options avancées | 250 ms | power2.in |
| Apparition d'une confirmation | 250 ms | power3.out |
| Chargement du bouton | 150–180 ms | power2.out |
| Apparition d'un toast | 250–280 ms | power3.out |
| Apparition d'une nouvelle carte | 350 ms | back.out(1.15) |
| Mise à jour d'un compteur | 400 ms | power2.out |
| Préférence reduced-motion | 150 ms maximum | power1.out |


# 23. Règles de qualité non négociables
- Aucun mouvement ne doit ralentir la saisie ou la sélection.
- Aucun panneau ne doit s'ouvrir ou se fermer en plusieurs secondes.
- Le panneau doit toujours rester stable pendant la saisie.
- Les champs ne doivent jamais perdre leur contenu lors d'un échec API.
- La suppression d'un critère ou d'une preuve ne doit pas provoquer de déplacement brutal des autres lignes.
- Les menus doivent s'ouvrir rapidement et rester directement utilisables.
- Le segment de priorité doit donner une impression de continuité grâce à sa pastille glissante.
- Les groupes de preuves doivent être visuellement distincts, mais leurs transitions doivent rester sobres.
- Les erreurs doivent être explicites, localisées et compréhensibles.
- Le succès ne doit être annoncé qu'après confirmation réelle de l'API.
- La carte créée doit apparaître dans la bonne colonne ou le bon groupe, selon le statut et les règles de tri.
- L'utilisateur ne doit jamais perdre ses modifications sans confirmation explicite.
- Chaque animation doit posséder une alternative prefers-reduced-motion.
- Les animations décoratives ne doivent jamais prendre le dessus sur la hiérarchie visuelle.

Intention finale : la création d'une tâche dans SOON LEDGER doit donner la sensation de construire un engagement structuré. Le panneau doit être rapide, vivant et précis : les critères s'organisent, les preuves se structurent, les sélections répondent immédiatement et la tâche rejoint naturellement le système de travail une fois créée.