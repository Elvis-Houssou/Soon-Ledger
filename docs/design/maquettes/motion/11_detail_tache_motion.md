
#### ChatGPT a dit :

# SOON LEDGER — SPÉCIFICATION MOTION 11

## Écran : Détail d'une tâche — GSAP / React

Écran concerné : détail de la tâche « Préparer la démo client SOON TRADE ».

Objectif de l'expérience : donner à l'utilisateur une sensation de continuité lorsqu'il ouvre une tâche, rendre immédiatement compréhensible son état d'avancement et donner du poids visuel aux événements importants : dépôt d'une preuve, validation, commentaire, blocage ou changement de statut.

Le mouvement doit toujours transmettre une information. Il ne doit jamais ralentir l'utilisateur, empêcher une interaction ou retarder une réponse fonctionnelle.

## 0. Conventions générales d'implémentation

### Paramètres d'animation

| Paramètre | Valeur recommandée |
|---|---|
| Librairie | GSAP 3 |
| Intégration | React avec useGSAP() ou gsap.context() |
| Easing principal | power3.out |
| Easing de transition | power2.inOut |
| Easing d'entrée | power3.out |
| Easing de confirmation | back.out(1.25) |
| Easing de sortie | power2.in |
| Durée standard | 200 à 450 ms |
| Durée maximale | 600 ms |
| Animation des compteurs | 450 à 600 ms |
| Stagger standard | 40 à 80 ms |
| Mouvement vertical standard | 8 à 18 px |
| Échelle standard | 0.97 à 1 |
| Rotation standard | ±1 à 2° maximum |


### Principes techniques
1. Les animations sont déclenchées par les événements React et les changements d'état métier.
2. Les animations décoratives ne doivent jamais être utilisées comme condition préalable à une action.
3. Une requête API démarre immédiatement, indépendamment de l'animation.
4. Les transitions de layout utilisent de préférence gsap.flip() pour conserver la continuité spatiale.
5. Les animations doivent être interrompues proprement si un nouvel événement survient avant leur fin.
6. Les éléments supprimés ou remplacés doivent rester correctement accessibles au clavier et aux technologies d'assistance.
7. Les états métier ne doivent jamais dépendre de l'état visuel de l'animation.

### Convention prefers-reduced-motion

Pour toutes les lignes des tableaux :
- Réduction activée : supprimer les déplacements, rotations, zooms, rebonds, effets de flou et animations décoratives.
- Privilégier une apparition instantanée ou un fondu très court de 100 à 150 ms.
- Les changements de couleur, les indicateurs de statut et les informations textuelles restent visibles.
- Les retours fonctionnels ne sont jamais supprimés.

# 1. Navigation et transition partagée vers le détail

L'utilisateur peut arriver sur cette page depuis :
- Une ligne de la vue Liste (maquette 8).
- Une carte de la vue Kanban (maquette 9).

La transition doit donner l'impression que la tâche sélectionnée se développe pour devenir une page complète.

### 1.1 Transition partagée depuis la Liste ou le Kanban

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Ligne ou carte sélectionnée | Clic sur une tâche | L'élément sélectionné passe de scale: 1 à scale: 1.015, avec une légère élévation y: 0 → -3px | 180 ms, power2.out | Immédiat au clic |
| Conteneur de la tâche | Navigation vers le détail | Dimensions, position et radius de la carte interpolés vers la zone du titre de la page | 500 ms, power2.inOut | Commence immédiatement après le clic |
| Titre de la tâche | Navigation | Le titre passe de sa position dans la ligne ou carte à sa position dans l'en-tête du détail ; taille et largeur interpolées | 450 ms, power2.inOut | Timeline partagée avec le conteneur |
| Badge de statut | Navigation | Le badge se déplace vers son emplacement dans l'en-tête, sans disparaître ni être recréé visuellement | 400 ms, power2.inOut | En parallèle du titre |
| Pastille de priorité | Navigation | Position et dimensions interpolées vers le nouvel emplacement | 400 ms, power2.inOut | En parallèle du badge |
| Échéance | Navigation | Transition de position et fondu léger opacity: 1 → 0.5 → 1 | 400 ms, power2.inOut | En parallèle du titre |
| Avatar de l'assigné | Navigation | L'avatar conserve son identité visuelle et se déplace vers la zone des détails | 400 ms, power2.inOut | En parallèle des métadonnées |
| Contenu de la page précédente | Navigation | opacity: 1 → 0.35, scale: 1 → 0.99 | 250 ms, power2.out | Au démarrage de la transition |
| Fond de la page de détail | Navigation | Apparition progressive de opacity: 0 → 1 | 300 ms, power2.out | En parallèle de la transition partagée |
| Éléments secondaires du détail | Fin de transition | Apparition avec opacity: 0 → 1, y: 12px → 0 | 300 ms, power3.out | Après la transition du titre |
| Retour vers la Liste ou le Kanban | Clic sur retour / navigation arrière | Le titre et le badge retournent visuellement vers leur position précédente lorsque la source est encore disponible | 450 ms, power2.inOut | Départ immédiat |
| Échec de récupération de la source | Navigation directe ou source indisponible | Affichage normal du détail sans transition partagée | 150 ms, fondu power1.out | Aucun délai |


Implémentation recommandée : utiliser des identifiants de transition stables, par exemple task-title-{taskId}, task-status-{taskId} et task-priority-{taskId}. La transition partagée doit fonctionner même si la liste ou le Kanban n'est plus monté.

Reduced motion : aucune interpolation de position ou de taille. Afficher directement la page de détail, avec un fondu de 120 ms maximum.

# 2. Structure générale de la page et séquence d'entrée

L'entrée doit être orchestrée, mais ne doit pas donner l'impression que l'utilisateur attend le chargement des informations.

### 2.1 Séquence d'entrée exacte

| Ordre | Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|---|
| 1 | Fond principal | Chargement | opacity: 0 → 1 | 200 ms, power2.out | 0 ms |
| 2 | Sidebar | Chargement | x: -12px → 0, opacity: 0 → 1 | 300 ms, power3.out | 20 ms |
| 3 | Barre supérieure | Chargement | y: -8px → 0, opacity: 0 → 1 | 300 ms, power3.out | 50 ms |
| 4 | Fil d'Ariane | Chargement | y: -6px → 0, opacity: 0 → 1 | 250 ms, power3.out | 100 ms |
| 5 | En-tête de la tâche | Chargement | y: 12px → 0, opacity: 0 → 1 | 350 ms, power3.out | 130 ms |
| 6 | Titre et métadonnées | Chargement | y: 8px → 0, opacity: 0 → 1 | 300 ms, power3.out | 180 ms, stagger 40 ms |
| 7 | Boutons d'action | Chargement | y: 8px → 0, opacity: 0 → 1 | 250 ms, power3.out | 260 ms |
| 8 | Colonne principale | Chargement | y: 12px → 0, opacity: 0 → 1 | 350 ms, power3.out | 300 ms |
| 9 | Carte Description | Chargement | y: 10px → 0, opacity: 0 → 1 | 300 ms, power3.out | 350 ms |
| 10 | Carte Critères de réussite | Chargement | y: 10px → 0, opacity: 0 → 1 | 300 ms, power3.out | 410 ms |
| 11 | Carte Preuves attendues | Chargement | y: 12px → 0, opacity: 0 → 1 | 350 ms, power3.out | 470 ms |
| 12 | Barre de progression | Chargement | Apparition du fond puis remplissage scaleX: 0 → valeur réelle | 450 ms, power3.out | 550 ms |
| 13 | Zone Commentaires / Historique | Chargement | y: 12px → 0, opacity: 0 → 1 | 350 ms, power3.out | 570 ms |
| 14 | Colonne latérale droite | Chargement | x: 12px → 0, opacity: 0 → 1 | 350 ms, power3.out | 380 ms, en parallèle de la colonne principale |
| 15 | Carte Détails | Chargement | y: 8px → 0, opacity: 0 → 1 | 250 ms, power3.out | 440 ms |
| 16 | Carte Historique récent | Chargement | y: 8px → 0, opacity: 0 → 1 | 300 ms, power3.out | 510 ms |
| 17 | Avatars et petits indicateurs | Chargement | scale: 0.92 → 1, opacity: 0 → 1 | 220 ms, back.out(1.15) | 600 ms, stagger 35 ms |


La timeline est une orchestration visuelle. Les éléments peuvent être affichés immédiatement dès que leurs données sont disponibles.

Reduced motion : afficher immédiatement tous les blocs. Utiliser éventuellement un fondu global de 120 ms sans stagger.

# 3. Fil d'Ariane et en-tête de la tâche

### 3.1 Fil d'Ariane

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône d'accueil | Chargement | opacity: 0 → 1 | 150 ms, power2.out | Premier élément |
| Séparateurs | Chargement | opacity: 0 → 1 | 150 ms, power2.out | Stagger 30 ms |
| Liens Tâches et SOON TRADE | Chargement | y: -4px → 0, opacity: 0 → 1 | 200 ms, power3.out | Stagger 40 ms |
| Dernier élément | Chargement | opacity: 0.5 → 1 | 200 ms, power2.out | Après les liens |
| Lien de navigation | Survol | Couleur secondaire → bleu, soulignement progressif | 180 ms, power2.out | Immédiat |
| Clic sur un niveau | Clic | Fondu léger de la zone de contenu avant navigation | 150 ms, power2.in | Navigation immédiate, sans attendre |


Reduced motion : changement direct de couleur et affichage immédiat.

### 3.2 En-tête

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône de tâche | Chargement | scale: 0.9 → 1, opacity: 0 → 1 | 250 ms, back.out(1.15) | Avant le titre |
| Titre | Chargement | y: 10px → 0, opacity: 0 → 1 | 350 ms, power3.out | 80 ms après l'icône |
| Badge En cours | Chargement | scale: 0.95 → 1, opacity: 0 → 1 | 220 ms, back.out(1.15) | Après le titre |
| Badge de statut | Changement de statut | Fondu sortant de l'ancien libellé, remplacement, fondu entrant du nouveau | 250 ms, power2.inOut | Remplacement immédiat dans l'état React |
| Pastille Normale | Chargement | scale: 0.9 → 1, opacity: 0 → 1 | 220 ms, back.out(1.15) | Après le badge |
| Priorité | Changement | Couleur et fond interpolés vers la nouvelle priorité | 250 ms, power2.inOut | Immédiat |
| Échéance | Chargement | y: 6px → 0, opacity: 0 → 1 | 250 ms, power3.out | Après les badges |
| Échéance modifiée | Changement de données | Ancienne date en fondu sortant, nouvelle date en fondu entrant | 250 ms, power2.inOut | Immédiat |
| Bouton Signaler un blocage | Chargement | y: 6px → 0, opacity: 0 → 1 | 250 ms, power3.out | En parallèle de l'échéance |
| Bouton Soumettre pour validation | Chargement | y: 6px → 0, opacity: 0 → 1 | 250 ms, power3.out | 40 ms après le bouton secondaire |
| Bouton désactivé | État bloqué | Couleur et opacité appliquées sans mouvement | 150 ms, power2.out | Immédiat |
| Infobulle | Survol ou focus clavier | opacity: 0 → 1, y: 4px → 0 | 180 ms, power2.out | Après 150 ms de survol, ou immédiatement au focus |
| Infobulle | Sortie du survol | opacity: 1 → 0, y: 0 → 3px | 150 ms, power2.in | Immédiat |


Reduced motion : aucun déplacement ni zoom. Les changements de statut et d'état restent immédiats.

# 4. Colonne principale — Description

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte Description | Chargement | y: 10px → 0, opacity: 0 → 1 | 300 ms, power3.out | Selon la séquence générale |
| Icône de section | Chargement | scale: 0.9 → 1, opacity: 0 → 1 | 200 ms, back.out(1.1) | 50 ms après la carte |
| Titre Description | Chargement | opacity: 0 → 1, x: -4px → 0 | 220 ms, power3.out | En parallèle de l'icône |
| Texte descriptif | Chargement | opacity: 0 → 1, y: 4px → 0 | 250 ms, power3.out | 80 ms après le titre |
| Texte contenant un lien | Survol | Couleur du lien vers le bleu, soulignement progressif | 180 ms, power2.out | Immédiat |
| Carte | Survol | borderColor normal → légèrement bleuté | 180 ms, power2.out | Immédiat |
| Description modifiée | Changement de données | Fondu sortant du texte remplacé puis fondu entrant | 250 ms, power2.inOut | À réception des nouvelles données |


Reduced motion : pas de déplacement ; transition de couleur simple ou affichage direct.

# 5. Critères de réussite

Les critères sont affichés en lecture seule. Ils ne doivent pas être présentés comme des cases à cocher par le membre : leur validation appartient au reviewer.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte Critères de réussite | Chargement | y: 10px → 0, opacity: 0 → 1 | 300 ms, power3.out | Après Description |
| Numéro du critère 1 | Chargement | scale: 0.85 → 1, opacity: 0 → 1 | 220 ms, back.out(1.15) | Début de la liste |
| Numéros suivants | Chargement | Même animation | 220 ms, back.out(1.15) | Stagger 55 ms |
| Texte des critères | Chargement | x: -5px → 0, opacity: 0 → 1 | 250 ms, power3.out | 35 ms après chaque numéro |
| Ajout d'un critère par un manager | Changement de données | Nouvelle ligne y: 8px → 0, opacity: 0 → 1 | 250 ms, power3.out | À réception de l'événement |
| Modification d'un critère | Changement de données | Ancien texte fondu, nouveau texte affiché | 220 ms, power2.inOut | Sans déplacement de la liste |
| Réorganisation | Changement de données | Les lignes existantes se repositionnent avec FLIP | 350 ms, power2.inOut | Après mise à jour du tableau |
| Suppression | Changement de données | opacity: 1 → 0, x: -5px → 5px puis retrait | 180 ms, power2.in | Les autres lignes se replacent simultanément |
| Survol d'un critère | Survol | Fond neutre → fond légèrement bleuté | 150 ms, power2.out | Immédiat |


Reduced motion : les critères apparaissent directement dans leur ordre final. Les ajouts et suppressions utilisent uniquement un fondu de 100 ms.

# 6. Preuves attendues — structure des groupes

La zone des preuves est la zone la plus importante de cette page. Elle doit rendre immédiatement visible :
- Ce qui est attendu.
- Ce qui a été fourni.
- Ce qui reste à fournir.
- Si le groupe est satisfait.
- Si la tâche peut être soumise à validation.

### 6.1 Entrée et structure des groupes

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte Preuves attendues | Chargement | y: 12px → 0, opacity: 0 → 1 | 350 ms, power3.out | Après les critères |
| En-tête Toutes requises | Chargement | opacity: 0 → 1, x: -5px → 0 | 250 ms, power3.out | 80 ms après la carte |
| Fond du groupe | Chargement | opacity: 0 → 1 | 200 ms, power2.out | En parallèle du titre |
| Ligne Lien de la démo enregistrée | Chargement | y: 6px → 0, opacity: 0 → 1 | 250 ms, power3.out | 100 ms après l'en-tête |
| Ligne Support PDF | Chargement | y: 6px → 0, opacity: 0 → 1 | 250 ms, power3.out | Stagger 60 ms |
| En-tête Au moins une | Chargement | opacity: 0 → 1, x: -5px → 0 | 250 ms, power3.out | Après le premier groupe |
| Ligne Capture d'écran | Chargement | y: 6px → 0, opacity: 0 → 1 | 250 ms, power3.out | 80 ms après le groupe |
| Ligne Compte rendu écrit | Chargement | opacity: 0 → 1 | 220 ms, power3.out | 50 ms après la capture |
| Badge Groupe satisfait | Chargement | scale: 0.95 → 1, opacity: 0 → 1 | 220 ms, back.out(1.1) | Après l'affichage du groupe |


Reduced motion : affichage direct des groupes et de leurs éléments, sans déplacement.

### 6.2 État d'une preuve soumise

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Badge Soumis | Chargement | scale: 0.9 → 1, opacity: 0 → 1 | 200 ms, back.out(1.1) | Après la ligne |
| Coche verte | Chargement | scale: 0.5 → 1, opacity: 0 → 1 | 220 ms, back.out(1.3) | 50 ms après le badge |
| Lien de preuve | Survol | Couleur navy → bleu, soulignement de gauche à droite | 180 ms, power2.out | Immédiat |
| Miniature | Chargement | scale: 0.96 → 1, opacity: 0 → 1 | 250 ms, power3.out | 60 ms après la ligne |
| Miniature | Clic | Agrandissement dans une visionneuse avec fond assombri | 300 ms, power3.out | Immédiat |
| Visionneuse | Fermeture | scale: 1 → 0.97, opacity: 1 → 0 | 180 ms, power2.in | Immédiat |
| Menu d'une preuve | Clic sur trois points | Menu y: -4px → 0, opacity: 0 → 1, scale: 0.98 → 1 | 180 ms, power3.out | Immédiat |


Reduced motion : pas de zoom de miniature ni d'agrandissement animé. Le menu apparaît directement ou avec un fondu court.

# 7. Dépôt d'une preuve — parcours complet

Le dépôt d'une preuve doit être un processus très lisible. Le membre doit savoir si son fichier est en cours d'envoi, s'il a été accepté ou si une erreur s'est produite.

## 7.1 Zone de dépôt — survol et interaction

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Zone de dépôt | Survol | Bordure #E2E8F0 → #2563EB, fond blanc → bleu très pâle | 180 ms, power2.out | Immédiat |
| Zone de dépôt | Survol | scale: 1 → 1.005 | 180 ms, power2.out | En parallèle |
| Icône de dépôt | Survol | y: 0 → -3px | 180 ms, power2.out | En parallèle |
| Texte Déposer le PDF | Survol | Couleur secondaire → bleu | 150 ms, power2.out | Immédiat |
| Zone de dépôt | Glisser-déposer entrant | Bordure pointillée bleue, fond bleuté, légère élévation | 200 ms, power3.out | Dès dragenter |
| Zone de dépôt | Glisser-déposer sortant | Retour aux styles initiaux | 180 ms, power2.out | Dès dragleave |
| Fichier déposé | Événement drop | Icône de fichier et nom du fichier apparaissent ; y: 8px → 0, opacity: 0 → 1 | 250 ms, power3.out | Dès validation locale du fichier |
| Fichier non accepté | Événement drop | Bordure ambre, message explicatif qui apparaît | 220 ms, power3.out | Immédiat |


## 7.2 Envoi du fichier

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Zone de dépôt | Début de l'envoi | Fond neutre → bleu très pâle, bordure bleue | 180 ms, power2.out | Dès le début de l'API |
| Nom du fichier | Début de l'envoi | Opacité 1 → 0.7 | 150 ms, power2.out | Immédiat |
| Icône de chargement | Début de l'envoi | Apparition et rotation continue de l'indicateur | 180 ms d'entrée, puis rotation | En parallèle |
| Barre de progression | Progression API | scaleX: 0 → progression réelle | Mise à jour fluide sur 150 à 250 ms | À chaque progression |
| Pourcentage | Progression API | Ancienne valeur → nouvelle valeur par interpolation | 200 ms, power2.out | Synchronisé avec la barre |
| Bouton ou zone de dépôt | Envoi en cours | Désactivation fonctionnelle, sans réduction excessive de l'opacité | 150 ms, power2.out | Immédiat |
| Message d'envoi | Envoi en cours | opacity: 0 → 1, y: 4px → 0 | 180 ms, power3.out | 50 ms après l'indicateur |


La barre de progression doit refléter la progression réelle du transfert si l'API la fournit. Ne pas simuler un pourcentage arbitraire à 100 % pendant l'attente du serveur.

## 7.3 Succès du dépôt

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Indicateur de chargement | Réponse API positive | Rotation arrêtée, fondu sortant | 150 ms, power2.in | À la réception de la réponse |
| Icône de succès | Réponse API positive | scale: 0.5 → 1, opacity: 0 → 1 | 250 ms, back.out(1.3) | Immédiatement après |
| Nom du fichier | Succès | opacity: 0.7 → 1, y: 3px → 0 | 200 ms, power3.out | En parallèle de la coche |
| Ligne de preuve | Succès | Élévation légère, fond bleu très pâle → fond normal | 300 ms, power2.inOut | Après confirmation |
| Badge Soumis | Succès | scale: 0.9 → 1, opacity: 0 → 1 | 220 ms, back.out(1.15) | 50 ms après la coche |
| Métadonnées de la preuve | Succès | Apparition de « Soumis par Awa Koné » avec y: 4px → 0 | 220 ms, power3.out | Après le badge |
| Groupe Toutes requises | Tous les éléments requis fournis | Fond et bordure évoluent vers l'état satisfait | 300 ms, power2.inOut | Après confirmation de la preuve |
| Badge Groupe satisfait | Groupe satisfait | scale: 0.85 → 1, opacity: 0 → 1 | 250 ms, back.out(1.2) | 100 ms après la mise à jour du groupe |
| Compteur d'exigences | Changement de données | Ancien compteur → nouveau compteur par interpolation | 400 ms, power3.out | Après mise à jour métier |
| Barre de progression | Changement de données | scaleX: ancienneValeur → nouvelleValeur | 450 ms, power3.out | En parallèle du compteur |
| Pourcentage | Changement de données | Valeur précédente → valeur actuelle | 350 ms, power3.out | Synchronisé avec la barre |
| Bouton Soumettre pour validation | Toutes les exigences satisfaites | État désactivé → état actif ; couleur, bordure et opacité interpolées | 250 ms, power2.out | Après recalcul des exigences |
| Indicateur d'activation | Bouton activé | Très légère confirmation scale: 0.98 → 1 | 180 ms, back.out(1.15) | Après l'activation |


Important : le groupe « Au moins une » devient satisfait dès qu'au moins une preuve valide est fournie. Le groupe « Toutes requises » ne devient satisfait que lorsque toutes ses preuves obligatoires sont présentes.

## 7.4 Échec du dépôt

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Indicateur de chargement | Réponse API négative | Fondu sortant et arrêt de rotation | 150 ms, power2.in | Dès la réponse |
| Zone de dépôt | Erreur | Bordure neutre → ambre, fond légèrement teinté | 180 ms, power2.out | Immédiat |
| Icône d'erreur | Erreur | scale: 0.7 → 1, opacity: 0 → 1 | 220 ms, back.out(1.1) | Après le chargement |
| Message d'erreur | Erreur | y: -4px → 0, opacity: 0 → 1 | 220 ms, power3.out | En parallèle de l'icône |
| Zone de dépôt | Nouvelle tentative | Retour au style initial | 180 ms, power2.out | Dès que l'utilisateur relance |
| Barre de progression | Erreur | Reste à la valeur réelle ou disparaît avec fondu | 180 ms, power2.out | Après la réponse |
| Fichier sélectionné | Erreur temporaire | Reste affiché pour permettre une nouvelle tentative | Aucune disparition animée | Immédiat |


L'échec ne doit jamais faire disparaître le fichier sélectionné ni modifier artificiellement le compteur des exigences.

Reduced motion : aucun déplacement ou rebond. Afficher directement l'erreur, son texte et son état.

# 8. Barre de progression des exigences

La barre de progression constitue un indicateur central de l'état de la tâche.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Fond de la barre | Chargement | opacity: 0 → 1 | 180 ms, power2.out | À l'entrée de la section |
| Remplissage | Chargement | scaleX: 0 → ratio réel, transform-origin gauche | 450 ms, power3.out | Après le fond |
| Compteur « 2 sur 3 » | Chargement | Valeur affichée avec interpolation numérique | 400 ms, power3.out | En parallèle du remplissage |
| Pourcentage | Chargement | opacity: 0 → 1, valeur interpolée | 350 ms, power3.out | 50 ms après le remplissage |
| Remplissage | Dépôt réussi | Ancien ratio → nouveau ratio | 450 ms, power3.out | À réception de la confirmation |
| Compteur | Dépôt réussi | Ancienne valeur → nouvelle valeur | 400 ms, power3.out | Synchronisé avec la barre |
| Pourcentage | Dépôt réussi | Ancien pourcentage → nouveau pourcentage | 400 ms, power3.out | Synchronisé |
| Remplissage | Suppression d'une preuve | Nouvelle valeur calculée → ancienne valeur recalculée | 350 ms, power2.inOut | Après confirmation de suppression |
| Remplissage | Preuve invalidée | Diminution fluide du ratio | 350 ms, power2.inOut | À réception de l'événement |
| Indicateur de fin | Toutes les exigences satisfaites | Apparition d'une coche discrète à proximité du compteur | 220 ms, back.out(1.1) | Après la fin du remplissage |


Reduced motion : le remplissage peut changer directement de largeur, sans interpolation. Le compteur est mis à jour immédiatement.

# 9. Bouton « Proposer une preuve alternative »

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Lien | Survol | Couleur navy → bleu, soulignement progressif | 180 ms, power2.out | Immédiat |
| Icône | Survol | x: 0 → 3px | 180 ms, power2.out | En parallèle |
| Lien | Clic | Léger changement de couleur et d'opacité | 150 ms, power2.out | Immédiat |
| Panneau de proposition | Ouverture | x: 20px → 0, opacity: 0 → 1 | 300 ms, power3.out | Immédiat |
| Fond du panneau | Ouverture | opacity: 0 → 1 | 250 ms, power2.out | En parallèle |
| Champs de proposition | Ouverture | y: 8px → 0, opacity: 0 → 1 | 250 ms, power3.out | Stagger 45 ms |
| Panneau | Fermeture | x: 0 → 20px, opacity: 1 → 0 | 220 ms, power2.in | Immédiat |


Reduced motion : apparition et fermeture sans déplacement, fondu de 100 à 150 ms.

# 10. Onglets Commentaires / Historique

Le changement d'onglet doit être rapide et conserver la stabilité de la page. Il ne faut pas reconstruire toute la zone si seule la section active change.

### 10.1 Sélecteur d'onglets

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Onglet Commentaires | Chargement | Fond bleu et texte blanc apparaissent directement | 150 ms, power2.out | À l'entrée de la section |
| Onglet Historique | Chargement | Fond neutre et texte navy | 150 ms, power2.out | En parallèle |
| Indicateur actif | Clic | Position et largeur interpolées sous l'onglet sélectionné | 250 ms, power2.inOut | Immédiat |
| Fond de l'onglet actif | Clic | Couleur de fond interpolée vers le bleu | 180 ms, power2.out | En parallèle |
| Compteur de commentaires | Changement de données | Ancienne valeur → nouvelle valeur | 250 ms, power3.out | Après mise à jour |
| Compteur d'historique | Changement de données | Ancienne valeur → nouvelle valeur | 250 ms, power3.out | Après mise à jour |


### 10.2 Transition du contenu

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Contenu actif | Changement d'onglet | opacity: 1 → 0, y: 0 → -4px | 150 ms, power2.in | Immédiat |
| Nouveau contenu | Changement d'onglet | opacity: 0 → 1, y: 6px → 0 | 250 ms, power3.out | Après le fondu sortant |
| Hauteur du conteneur | Changement d'onglet | Interpolation de hauteur vers la hauteur du nouveau contenu | 250 ms, power2.inOut | En parallèle |
| Commentaires | Retour sur l'onglet | Restauration du contenu et de la position de défilement | 200 ms, power2.out | Immédiat |
| Historique | Retour sur l'onglet | Restauration du contenu et de la position de défilement | 200 ms, power2.out | Immédiat |


Le contenu inactif ne doit pas être détruit si cela entraîne une perte de brouillon ou de position de défilement.

Reduced motion : remplacement immédiat du contenu ou fondu de 100 ms, sans translation.

# 11. Fil des commentaires

### 11.1 Apparition des commentaires

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Premier commentaire | Chargement | y: 8px → 0, opacity: 0 → 1 | 250 ms, power3.out | Début de la liste |
| Deuxième commentaire | Chargement | Même animation | 250 ms, power3.out | Stagger 60 ms |
| Troisième commentaire | Chargement | Même animation | 250 ms, power3.out | Stagger 60 ms |
| Avatar | Chargement | scale: 0.9 → 1, opacity: 0 → 1 | 200 ms, back.out(1.1) | 40 ms avant le texte |
| Nom de l'auteur | Chargement | opacity: 0 → 1 | 180 ms, power2.out | En parallèle de l'avatar |
| Heure relative | Chargement | opacity: 0 → 1 | 180 ms, power2.out | 30 ms après le nom |
| Texte du commentaire | Chargement | opacity: 0 → 1, y: 3px → 0 | 220 ms, power3.out | 40 ms après le nom |


### 11.2 Mention @Marc Koffi

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Mention détectée | Saisie de @ | Menu de suggestion y: 6px → 0, opacity: 0 → 1 | 180 ms, power3.out | Immédiat |
| Liste de suggestions | Changement de recherche | Anciennes suggestions fondu sortant, nouvelles fondu entrant | 180 ms, power2.inOut | À chaque mise à jour |
| Sélection d'un utilisateur | Clic | Élément sélectionné devient une pastille de mention dans le champ | 220 ms, back.out(1.1) | Immédiat |
| Mention dans le texte | Affichage du commentaire | Fond bleu très pâle et texte bleu apparaissent | 180 ms, power2.out | À l'affichage |
| Mention | Survol | Fond légèrement plus marqué | 150 ms, power2.out | Immédiat |


Reduced motion : aucune translation ou mise à l'échelle ; menu et mention affichés directement.

# 12. Ajout d'un commentaire — parcours complet

### 12.1 Champ de saisie

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ de saisie | Focus | Bordure #E2E8F0 → #2563EB, halo discret | 180 ms, power2.out | Immédiat |
| Placeholder | Focus | Opacité 1 → 0.7 | 150 ms, power2.out | Immédiat |
| Champ de saisie | Saisie | Hauteur évolue progressivement selon le contenu | 180 ms, power2.out | À chaque changement de hauteur |
| Bouton Commenter | Champ vide → non vide | État désactivé → actif | 180 ms, power2.out | Immédiat |
| Bouton Commenter | Survol | y: 0 → -1px, légère variation de luminosité | 150 ms, power2.out | Immédiat |
| Bouton Commenter | Pression | scale: 1 → 0.97 | 100 ms, power2.in | Au pointer down |
| Bouton Commenter | Relâchement | scale: 0.97 → 1 | 150 ms, back.out(1.2) | Au pointer up |


### 12.2 Envoi optimiste

Le commentaire est ajouté immédiatement dans l'interface. Il n'est pas nécessaire d'attendre le retour de l'API pour l'afficher.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton Commenter | Clic / Entrée | Texte remplacé par un indicateur de chargement | 180 ms, power2.out | Immédiat |
| Nouveau commentaire | Envoi optimiste | y: 12px → 0, opacity: 0 → 1 | 300 ms, power3.out | Dès l'envoi local |
| Avatar du nouvel auteur | Envoi optimiste | scale: 0.85 → 1, opacity: 0 → 1 | 220 ms, back.out(1.15) | En parallèle |
| Indicateur d'envoi | Envoi optimiste | Petite opacité réduite ou indicateur discret « Envoi… » | 150 ms, power2.out | Immédiat |
| Compteur Commentaires | Envoi optimiste | Valeur précédente → valeur précédente + 1 | 250 ms, power3.out | En parallèle de l'ajout |
| Zone de saisie | Envoi optimiste | Texte effacé, hauteur revient à sa hauteur initiale | 200 ms, power2.out | Dès que le commentaire est ajouté localement |
| Défilement | Nouveau commentaire | Défilement vers le nouvel élément si l'utilisateur était déjà en bas de liste | 250 ms, power2.out | Après insertion |


### 12.3 Confirmation API

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Nouveau commentaire | Réponse positive | Opacité 0.75 → 1 | 200 ms, power2.out | À la confirmation |
| Indicateur Envoi… | Réponse positive | Fondu sortant | 150 ms, power2.in | En parallèle |
| Heure relative | Réponse positive | Apparition de l'heure réelle | 180 ms, power3.out | Après la confirmation |
| Bouton Commenter | Réponse positive | Retour à l'état normal | 180 ms, power2.out | Immédiat |


### 12.4 Échec API — commentaire non envoyé

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Nouveau commentaire | Réponse négative | Fond ambre très pâle, bordure discrète | 180 ms, power2.out | À la réponse |
| Message d'erreur | Réponse négative | y: -4px → 0, opacity: 0 → 1 | 220 ms, power3.out | Immédiat |
| Indicateur d'envoi | Réponse négative | Remplacé par icône d'erreur | 180 ms, power2.out | Immédiat |
| Bouton Réessayer | Réponse négative | Apparition opacity: 0 → 1 | 180 ms, power2.out | Après le message |
| Compteur Commentaires | Réponse négative | Retour à la valeur précédente | 220 ms, power2.inOut | Après l'échec |
| Commentaire optimiste | Réponse négative définitive | Retrait avec opacity: 1 → 0, x: 0 → 5px | 180 ms, power2.in | Seulement si l'envoi est abandonné ou annulé |
| Commentaire optimiste | Réponse négative temporaire | Conservation du texte et de la possibilité de réessayer | Aucune suppression | Immédiat |


Important : ne jamais effacer silencieusement un commentaire en échec. Le contenu doit pouvoir être récupéré ou renvoyé.

Reduced motion : ajout et retrait immédiats, avec un simple changement de couleur pour différencier les états.

# 13. Colonne latérale — Carte Détails

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte Détails | Chargement | x: 10px → 0, opacity: 0 → 1 | 300 ms, power3.out | Selon la séquence générale |
| Titre Détails | Chargement | opacity: 0 → 1, y: 4px → 0 | 200 ms, power3.out | 50 ms après la carte |
| Ligne Assignée à | Chargement | opacity: 0 → 1, x: 5px → 0 | 220 ms, power3.out | Première ligne |
| Ligne Assignée par | Chargement | Même animation | 220 ms, power3.out | Stagger 45 ms |
| Ligne Reviewer | Chargement | Même animation | 220 ms, power3.out | Stagger 45 ms |
| Ligne Projet | Chargement | Même animation | 220 ms, power3.out | Stagger 45 ms |
| Ligne Domaine | Chargement | Même animation | 220 ms, power3.out | Stagger 45 ms |
| Ligne Créée le | Chargement | Même animation | 220 ms, power3.out | Stagger 45 ms |
| Ligne Dernière modification | Chargement | Même animation | 220 ms, power3.out | Stagger 45 ms |
| Avatar de l'assigné | Chargement | scale: 0.85 → 1, opacity: 0 → 1 | 220 ms, back.out(1.15) | 40 ms avant le nom |
| Nom d'une personne | Survol | Couleur navy → bleu | 150 ms, power2.out | Immédiat |
| Avatar | Survol | scale: 1 → 1.04 | 150 ms, power2.out | Immédiat |
| Projet SOON TRADE | Survol | Couleur navy → bleu et soulignement léger | 180 ms, power2.out | Immédiat |
| Modification d'un champ | Changement de données | Ancienne valeur en fondu sortant, nouvelle valeur en fondu entrant | 250 ms, power2.inOut | À réception de la nouvelle valeur |
| Date de dernière modification | Changement de données | Ancienne date → nouvelle date par remplacement doux | 200 ms, power2.inOut | Après confirmation |


Reduced motion : affichage direct ; seules les couleurs peuvent évoluer.

# 14. Historique récent — frise verticale

Cette zone représente les événements de la tâche dans l'ordre chronologique. Un événement nouveau doit s'insérer en haut sans provoquer un déplacement brutal des autres éléments.

### 14.1 Entrée initiale

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte Historique récent | Chargement | x: 10px → 0, opacity: 0 → 1 | 300 ms, power3.out | Après la carte Détails |
| Titre | Chargement | opacity: 0 → 1, y: 4px → 0 | 200 ms, power3.out | 50 ms après |
| Ligne verticale | Chargement | scaleY: 0 → 1, transform-origin top | 350 ms, power3.out | Après le titre |
| Premier point | Chargement | scale: 0.7 → 1, opacity: 0 → 1 | 200 ms, back.out(1.1) | Début de la frise |
| Deuxième point | Chargement | Même animation | 200 ms, back.out(1.1) | Stagger 80 ms |
| Troisième point | Chargement | Même animation | 200 ms, back.out(1.1) | Stagger 80 ms |
| Icône d'événement | Chargement | scale: 0.9 → 1, opacity: 0 → 1 | 220 ms, back.out(1.1) | En parallèle du point |
| Texte d'événement | Chargement | x: 6px → 0, opacity: 0 → 1 | 250 ms, power3.out | 50 ms après l'icône |
| Date de l'événement | Chargement | opacity: 0 → 1 | 180 ms, power2.out | Après le texte |


### 14.2 Nouvel événement inséré en haut

Exemples : nouvelle preuve ajoutée, échéance modifiée, commentaire publié, tâche soumise ou blocage signalé.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Nouvel événement | Changement de données | y: -10px → 0, opacity: 0 → 1, scale: 0.98 → 1 | 300 ms, power3.out | Immédiat à l'insertion |
| Point de la frise | Nouvel événement | scale: 0.5 → 1, opacity: 0 → 1 | 220 ms, back.out(1.2) | 50 ms après |
| Icône | Nouvel événement | scale: 0.8 → 1, opacity: 0 → 1 | 220 ms, back.out(1.15) | En parallèle |
| Texte | Nouvel événement | x: -5px → 0, opacity: 0 → 1 | 250 ms, power3.out | 40 ms après l'icône |
| Événements existants | Nouvel événement | Repositionnement vertical par FLIP | 350 ms, power2.inOut | Simultanément |
| Ligne verticale | Nouvel événement | Extension progressive pour relier le nouveau point | 250 ms, power2.out | Après insertion |
| Badge de catégorie | Nouvel événement | Couleur et fond interpolés selon le type d'événement | 180 ms, power2.out | En parallèle |
| Événement mis en avant | Clic | Fond temporairement bleuté | 200 ms, power2.out | Immédiat |
| Historique long | Nouvel événement | Conservation de la position de lecture si l'utilisateur consulte un ancien événement | Aucune animation forcée | Immédiat |


Important : si l'utilisateur a fait défiler la frise et consulte un ancien événement, l'insertion d'un nouvel événement ne doit pas le ramener automatiquement en haut.

Reduced motion : nouvel événement affiché directement en première position ; les autres événements changent de position sans transition.

# 15. Soumission de la tâche pour validation

Cette action est disponible uniquement lorsque toutes les exigences obligatoires sont satisfaites.

### 15.1 État désactivé

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton Soumettre | Chargement incomplet | Affichage direct de l'état désactivé | 150 ms, power2.out | À l'entrée |
| Infobulle | Survol / focus | opacity: 0 → 1, y: 4px → 0 | 180 ms, power2.out | Après 150 ms de survol |
| Icône d'information | Survol | Légère variation de luminosité | 150 ms, power2.out | Immédiat |
| Bouton | Clic alors que désactivé | Aucun déclenchement métier ; conservation de l'infobulle explicative | Aucune | Immédiat |


### 15.2 Activation du bouton

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton | Dernière preuve requise validée | Fond et bordure passent de l'état désactivé au bleu primaire | 250 ms, power2.inOut | Après recalcul métier |
| Texte du bouton | Activation | Opacité 0.6 → 1 | 180 ms, power2.out | En parallèle |
| Infobulle | Activation | Fondu sortant | 150 ms, power2.in | Après activation |
| Icône d'information | Activation | Fondu sortant | 150 ms, power2.in | En parallèle |
| Bouton | Survol | y: 0 → -1px, légère élévation | 150 ms, power2.out | Immédiat |
| Bouton | Pression | scale: 1 → 0.98 | 100 ms, power2.in | Au pointer down |
| Bouton | Relâchement | scale: 0.98 → 1 | 150 ms, back.out(1.15) | Au pointer up |


### 15.3 Envoi et confirmation

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton | Clic | Texte remplacé par un spinner | 180 ms, power2.out | Immédiat |
| Bouton | Envoi | Désactivation des doubles soumissions | Aucun délai visuel requis | Immédiat |
| En-tête | Réponse API positive | Badge En cours → Soumise pour validation | 250 ms, power2.inOut | À confirmation serveur |
| Badge | Changement | Couleur et fond interpolés vers le violet de soumission | 250 ms, power2.inOut | En parallèle |
| Bouton | Succès | Spinner remplacé par une coche | 220 ms, back.out(1.15) | Après confirmation |
| Bouton | Succès | Texte « Soumise » affiché brièvement | 180 ms, power2.out | En parallèle |
| Bouton | Succès | État final non cliquable ou remplacé selon les droits | 200 ms, power2.out | Après confirmation |
| Historique récent | Succès | Nouvel événement « Tâche soumise pour validation » inséré en haut | 300 ms, power3.out | Après la mise à jour du statut |
| Compteur Revues | Succès | Incrément visuel si la donnée est disponible | 300 ms, power3.out | Après confirmation |
| Notification de succès | Succès | Toast y: -8px → 0, opacity: 0 → 1 | 250 ms, power3.out | Après confirmation |
| Notification de succès | Disparition | y: 0 → -4px, opacity: 1 → 0 | 180 ms, power2.in | Après la durée d'affichage définie par l'application |


### 15.4 Échec de soumission

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Spinner | Réponse négative | Fondu sortant | 150 ms, power2.in | Dès la réponse |
| Bouton | Échec | Retour à l'état actif | 180 ms, power2.out | Immédiat |
| Message d'erreur | Échec | y: -5px → 0, opacity: 0 → 1 | 220 ms, power3.out | Immédiat |
| Bouton | Échec | Secousse horizontale légère x: 0 → -3 → 3 → 0 | 250 ms, power2.inOut | Après le message |
| Badge de statut | Échec | Reste En cours | Aucune modification | Immédiat |
| Historique | Échec | Aucun événement de soumission n'est inséré | Aucune | Immédiat |


Reduced motion : pas de secousse, de spinner animé ou de rebond. Le texte d'erreur apparaît directement et le bouton redevient actif.

# 16. Signalement d'un blocage

Le signalement d'un blocage doit être traité comme un événement métier important, mais sans alarme visuelle agressive.

## 16.1 Ouverture du panneau

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton Signaler un blocage | Clic | État pressé scale: 1 → 0.98 → 1 | 150 ms, power2.out | Immédiat |
| Fond de page | Ouverture | opacity: 0 → 0.35 | 220 ms, power2.out | Immédiat |
| Panneau latéral | Ouverture | x: 100% → 0 | 350 ms, power3.out | Immédiat |
| Titre du panneau | Ouverture | y: 8px → 0, opacity: 0 → 1 | 250 ms, power3.out | 100 ms après |
| Champs | Ouverture | y: 8px → 0, opacity: 0 → 1 | 250 ms, power3.out | Stagger 45 ms |
| Boutons du panneau | Ouverture | y: 6px → 0, opacity: 0 → 1 | 220 ms, power3.out | Après les champs |


## 16.2 Saisie et envoi du blocage

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ motif | Focus | Bordure neutre → bleue, halo léger | 180 ms, power2.out | Immédiat |
| Champ motif | Erreur de validation | Bordure ambre et message sous le champ | 220 ms, power3.out | Après validation |
| Bouton Signaler | Envoi | Texte remplacé par spinner | 180 ms, power2.out | Immédiat |
| Panneau | Réponse positive | Contenu remplacé par confirmation | 250 ms, power2.inOut | À confirmation serveur |
| Badge de blocage | Réponse positive | Apparition d'un badge ambre dans l'en-tête ou à proximité du statut | 250 ms, back.out(1.1) | Après confirmation |
| Historique récent | Réponse positive | Insertion de « Blocage signalé par Awa Koné » | 300 ms, power3.out | Après mise à jour |
| Statut de tâche | Blocage confirmé | Transition vers l'état Bloquée si le workflow le prévoit | 250 ms, power2.inOut | Après réponse serveur |
| Badge En cours | Passage en Bloquée | Fondu sortant puis remplacement par Bloquée | 250 ms, power2.inOut | En parallèle du changement de statut |
| Notification | Succès | Toast neutre : « Blocage signalé » | 250 ms, power3.out | Après confirmation |


Le signalement d'un blocage et le changement de statut ne doivent pas être confondus. Si le système autorise un signalement sans changement automatique de statut, l'interface conserve le statut précédent et affiche uniquement l'indicateur de blocage.

## 16.3 Fermeture du panneau

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Panneau | Clic sur fermer | x: 0 → 100%, opacity: 1 → 0.98 | 250 ms, power2.in | Immédiat |
| Fond | Fermeture | opacity: 0.35 → 0 | 220 ms, power2.in | En parallèle |
| Page | Fermeture | Retour à son état normal | 200 ms, power2.out | Après la fermeture |


Reduced motion : panneau affiché ou masqué directement, avec un fondu de 100 à 150 ms.

# 17. Chargement initial et squelettes

Les squelettes doivent préserver la structure de la page pour éviter les sauts de mise en page lors du remplacement par les vraies données.

### 17.1 Squelette général

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Barre de recherche | Chargement des données | Bloc de squelette aux dimensions de la recherche | 150 ms, power2.out | Immédiat |
| Titre | Chargement des données | Rectangle gris clair avec radius équivalent | 150 ms, power2.out | Immédiat |
| Badge de statut | Chargement des données | Capsule de squelette | 150 ms, power2.out | En parallèle |
| Description | Chargement des données | Deux lignes de largeur différente | 150 ms, power2.out | En parallèle |
| Critères | Chargement des données | Trois lignes avec pastilles numérotées neutres | 150 ms, power2.out | En parallèle |
| Preuves | Chargement des données | Deux groupes et leurs lignes simulées | 150 ms, power2.out | En parallèle |
| Barre de progression | Chargement des données | Fond gris, sans pourcentage inventé | 150 ms, power2.out | En parallèle |
| Commentaires | Chargement des données | Trois lignes de commentaires avec avatars simulés | 150 ms, power2.out | En parallèle |
| Détails | Chargement des données | Lignes de métadonnées simulées | 150 ms, power2.out | En parallèle |
| Historique récent | Chargement des données | Trois points et lignes simulés | 150 ms, power2.out | En parallèle |


### 17.2 Animation du squelette

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Shimmer | Chargement prolongé | Dégradé lumineux qui traverse les blocs de gauche à droite | 600 ms, power1.inOut | Boucle tant que le chargement est actif |
| Avatar simulé | Chargement prolongé | Variation subtile de luminosité | 600 ms, power1.inOut | En parallèle |
| Lignes simulées | Chargement prolongé | Variation subtile de luminosité | 600 ms, power1.inOut | Stagger 40 ms |


### 17.3 Remplacement par les données

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Squelette global | Données disponibles | opacity: 1 → 0 | 150 ms, power2.in | Immédiat |
| Contenu réel | Données disponibles | opacity: 0 → 1 | 220 ms, power3.out | Après disparition du squelette |
| Titre | Données disponibles | Texte réel affiché sans modification de largeur brutale | 220 ms, power3.out | En parallèle |
| Groupes de preuves | Données disponibles | Apparition progressive | 250 ms, power3.out | Stagger 40 ms |
| Commentaires | Données disponibles | Apparition progressive | 250 ms, power3.out | Stagger 45 ms |
| Historique | Données disponibles | Apparition progressive | 250 ms, power3.out | Stagger 45 ms |


Reduced motion : aucun shimmer animé. Le squelette est statique, puis remplacé par le contenu avec un fondu de 100 ms.

# 18. État vide et états particuliers

### 18.1 Aucun commentaire

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Illustration ou icône | État vide | scale: 0.95 → 1, opacity: 0 → 1 | 220 ms, power3.out | À l'entrée |
| Texte « Aucun commentaire » | État vide | y: 6px → 0, opacity: 0 → 1 | 220 ms, power3.out | 50 ms après |
| Champ de saisie | État vide | Apparition normale | 180 ms, power3.out | En parallèle |
| Premier commentaire | Nouvel ajout | L'état vide disparaît, le commentaire apparaît | 250 ms, power2.inOut | Après ajout optimiste |


### 18.2 Aucun événement d'historique

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Message d'état vide | Chargement | opacity: 0 → 1, y: 5px → 0 | 220 ms, power3.out | À l'entrée |
| Frise | Nouvel événement | Le premier point et la première ligne apparaissent | 250 ms, power3.out | Après réception |
| Message vide | Nouvel événement | opacity: 1 → 0 | 150 ms, power2.in | En parallèle |


### 18.3 Aucune preuve requise

Si une tâche ne nécessite aucune preuve, ne pas afficher artificiellement une barre de progression à 100 % comme si des preuves avaient été fournies.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Zone Preuves | Données disponibles | Affichage d'un message « Aucune preuve requise pour cette tâche » | 200 ms, power3.out | À réception |
| Bouton Soumettre | Données disponibles | État actif selon les autres règles métier | 200 ms, power2.out | Après calcul des conditions |


Reduced motion : affichage direct des états vides et des messages.

# 19. Micro-interactions globales

### 19.1 Boutons

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton primaire | Survol | y: 0 → -1px, légère variation du fond bleu | 150 ms, power2.out | Immédiat |
| Bouton secondaire | Survol | Bordure et fond légèrement bleutés | 150 ms, power2.out | Immédiat |
| Bouton tertiaire | Survol | Couleur du texte navy → bleu | 150 ms, power2.out | Immédiat |
| Tous les boutons | Pression | scale: 1 → 0.98 | 100 ms, power2.in | Au pointer down |
| Tous les boutons | Relâchement | scale: 0.98 → 1 | 150 ms, back.out(1.15) | Au pointer up |
| Bouton désactivé | Survol | Aucun déplacement, curseur et infobulle selon le contexte | Aucune | Immédiat |
| Bouton en chargement | Nouvelle interaction | Aucun nouvel effet de pression ni nouvel envoi | Aucune | Immédiat |


### 19.2 Badges et pastilles

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Badge En cours | Chargement | scale: 0.95 → 1, opacity: 0 → 1 | 200 ms, back.out(1.1) | À l'entrée |
| Badge de statut | Changement | Fondu sortant puis entrant | 220 ms, power2.inOut | Immédiat |
| Badge de priorité | Changement | Couleur du fond et du texte interpolées | 200 ms, power2.out | Immédiat |
| Badge ambre de blocage | Apparition | scale: 0.9 → 1, opacity: 0 → 1 | 220 ms, back.out(1.1) | À réception de l'événement |
| Badge Groupe satisfait | Apparition | scale: 0.9 → 1, opacity: 0 → 1 | 220 ms, back.out(1.1) | Après le recalcul |


### 19.3 Avatars

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Avatar | Chargement | scale: 0.9 → 1, opacity: 0 → 1 | 200 ms, back.out(1.1) | Stagger 30 ms |
| Avatar | Survol | scale: 1 → 1.04 | 150 ms, power2.out | Immédiat |
| Avatar | Sortie du survol | scale: 1.04 → 1 | 150 ms, power2.out | Immédiat |
| Avatar | Changement d'assigné | Fondu sortant puis remplacement et fondu entrant | 250 ms, power2.inOut | Après confirmation |


### 19.4 Icônes et liens

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône interactive | Survol | scale: 1 → 1.06 | 150 ms, power2.out | Immédiat |
| Icône interactive | Sortie | scale: 1.06 → 1 | 150 ms, power2.out | Immédiat |
| Icône de lien | Survol | x: 0 → 2px | 150 ms, power2.out | Immédiat |
| Icône de calendrier | Survol | Changement subtil de couleur | 150 ms, power2.out | Immédiat |
| Icône d'information | Focus | Halo discret autour de l'icône | 150 ms, power2.out | Immédiat |


### 19.5 Focus clavier

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton | Focus clavier | Outline bleu visible, sans déplacement | 150 ms, power2.out | Immédiat |
| Lien | Focus clavier | Soulignement et outline | 150 ms, power2.out | Immédiat |
| Champ | Focus clavier | Bordure bleue et halo léger | 180 ms, power2.out | Immédiat |
| Onglet | Focus clavier | Outline visible, indicateur de focus | 150 ms, power2.out | Immédiat |
| Carte interactive | Focus clavier | Bordure bleue, sans zoom | 150 ms, power2.out | Immédiat |


Reduced motion : toutes les micro-interactions conservent leurs changements fonctionnels de couleur et de focus, sans transformation géométrique.

# 20. Notifications et retours d'action

Les notifications doivent être cohérentes sur l'ensemble de SOON LEDGER.

### 20.1 Toast de succès

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Toast | Succès | y: -10px → 0, opacity: 0 → 1 | 250 ms, power3.out | Immédiat après confirmation |
| Icône de succès | Succès | scale: 0.7 → 1 | 220 ms, back.out(1.2) | 40 ms après |
| Texte | Succès | opacity: 0 → 1 | 180 ms, power2.out | En parallèle |
| Toast | Fermeture | y: 0 → -5px, opacity: 1 → 0 | 180 ms, power2.in | Après sa durée d'affichage ou clic |


### 20.2 Toast d'erreur

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Toast | Erreur | y: -8px → 0, opacity: 0 → 1 | 250 ms, power3.out | Immédiat |
| Icône d'erreur | Erreur | scale: 0.8 → 1 | 200 ms, back.out(1.1) | En parallèle |
| Texte | Erreur | Apparition en fondu | 180 ms, power2.out | En parallèle |
| Toast | Fermeture | opacity: 1 → 0 | 180 ms, power2.in | Après durée d'affichage ou clic |


### 20.3 Annulation d'une action

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Notification d'annulation | Annulation | y: -6px → 0, opacity: 0 → 1 | 200 ms, power3.out | Immédiat |
| État précédent | Annulation confirmée | Retour visuel à l'état précédent | 250 ms, power2.inOut | Après confirmation |
| Toast | Disparition | opacity: 1 → 0 | 180 ms, power2.in | Après durée d'affichage |


Reduced motion : toasts affichés et masqués avec un fondu simple de 100 ms.

# 21. Transitions entre panneaux et navigation

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Visionneuse de preuve | Ouverture | Fond opacity: 0 → 1, contenu scale: 0.97 → 1 | 300 ms, power3.out | Immédiat |
| Visionneuse | Fermeture | Fond opacity: 1 → 0, contenu scale: 1 → 0.98 | 200 ms, power2.in | Immédiat |
| Panneau de blocage | Ouverture | x: 100% → 0 | 350 ms, power3.out | Immédiat |
| Panneau de blocage | Fermeture | x: 0 → 100% | 250 ms, power2.in | Immédiat |
| Menu contextuel | Ouverture | y: -4px → 0, opacity: 0 → 1, scale: 0.98 → 1 | 180 ms, power3.out | Immédiat |
| Menu contextuel | Fermeture | y: 0 → -3px, opacity: 1 → 0 | 150 ms, power2.in | Immédiat |
| Navigation vers le projet | Clic | Transition partagée du nom du projet si possible | 350 ms, power2.inOut | Immédiat |
| Navigation vers un profil | Clic sur avatar | Fondu de la page courante puis apparition du profil | 250 ms, power2.inOut | Navigation immédiate |
| Retour au Kanban ou à la Liste | Clic retour | Transition inverse vers l'élément source si disponible | 450 ms, power2.inOut | Immédiat |


Reduced motion : pas de translation ou de zoom. Les panneaux et les pages sont remplacés directement ou avec un fondu très court.

# 22. Gestion des changements de données et du réordonnancement

Les données de la tâche peuvent évoluer pendant que l'utilisateur consulte la page : nouvelle preuve, nouveau commentaire, changement de statut, nouvelle échéance, modification des critères.

Le système doit éviter les sauts visuels et conserver le contexte de lecture.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte modifiée | Changement de données | Fond bleu pâle temporaire → fond normal | 350 ms, power2.inOut | Immédiat |
| Texte modifié | Changement de données | Fondu sortant puis entrant | 220 ms, power2.inOut | Sans déplacement |
| Ligne ajoutée | Changement de données | y: 8px → 0, opacity: 0 → 1 | 250 ms, power3.out | À l'insertion |
| Ligne supprimée | Changement de données | opacity: 1 → 0, height vers 0 | 200 ms, power2.in | Avant retrait du DOM |
| Lignes restantes | Suppression | Réorganisation par FLIP | 300 ms, power2.inOut | Simultanément |
| Compteur | Changement de données | Ancienne valeur → nouvelle valeur | 350 ms, power3.out | Après mise à jour |
| Badge | Changement de données | Couleur et texte évoluent sans saut | 220 ms, power2.inOut | En parallèle |
| Carte d'historique | Nouvel événement | Insertion en tête, autres cartes repositionnées | 350 ms, power2.inOut | Après réception |
| Barre de progression | Changement de données | Nouvelle largeur interpolée | 400 ms, power3.out | Après recalcul |
| Métadonnées | Changement de données | Fondu et remplacement | 220 ms, power2.inOut | À réception |


Règle de priorité : une animation de réordonnancement ne doit jamais déplacer un élément sur lequel l'utilisateur est en train de saisir du texte. Les changements externes doivent être appliqués sans interrompre une édition en cours.

Reduced motion : les éléments prennent directement leur nouvelle position. Les nouveaux éléments peuvent utiliser un fondu de 100 ms.

# 23. Architecture technique GSAP / React recommandée

Pour éviter les conflits entre React et GSAP, organiser les animations autour de fonctions dédiées.

### 23.1 Organisation suggérée

### 23.2 Fonctions d'animation à centraliser

| Fonction | Responsabilité | Éléments concernés |
|---|---|---|
| animatePageEnter() | Orchestrer l'entrée générale | Page, colonnes, cartes |
| animateSharedTransition() | Transition depuis Liste / Kanban | Titre, statut, priorité |
| animateSectionEnter() | Apparition d'une section | Description, critères, preuves |
| animateEvidenceUpload() | États du dépôt de preuves | Fichier, progression, succès, erreur |
| animateProgressUpdate() | Mise à jour de la progression | Barre, compteur, pourcentage |
| animateTabSwitch() | Changement d'onglet | Commentaires, historique |
| animateCommentInsert() | Insertion optimiste d'un commentaire | Commentaire, compteur |
| animateHistoryInsert() | Insertion d'un événement | Frise et événements existants |
| animateStatusChange() | Changement de statut | Badge et métadonnées |
| animatePanelOpen() | Ouverture de panneau | Panneau et overlay |
| animatePanelClose() | Fermeture de panneau | Panneau et overlay |
| animateToast() | Affichage des notifications | Toast |
| animateListMutation() | Ajout, suppression et réorganisation | Critères, preuves, événements |


### 23.3 Exemple de configuration centralisée
```
export const motionConfig = {
  duration: {
    fast: 0.15,
    normal: 0.25,
    medium: 0.35,
    slow: 0.45,
    maximum: 0.6,
  },

  ease: {
    standard: "power3.out",
    transition: "power2.inOut",
    enter: "power3.out",
    exit: "power2.in",
    confirm: "back.out(1.15)",
  },

  stagger: {
    small: 0.035,
    normal: 0.05,
    large: 0.08,
  },

  distance: {
    small: 4,
    normal: 8,
    large: 12,
  },
};
```

### 23.4 Règles d'implémentation importantes
- Utiliser gsap.context() pour isoler les animations de chaque composant.
- Nettoyer les timelines au démontage des composants.
- Ne pas multiplier les timelines indépendantes qui contrôlent le même élément.
- Préférer gsap.set() pour initialiser les états visuels avant une timeline.
- Utiliser gsap.quickTo() pour les valeurs fréquemment mises à jour, lorsque cela est pertinent.
- Utiliser FLIP pour les réorganisations de lignes et d'événements.
- Éviter d'animer directement des propriétés qui provoquent des recalculs de layout à chaque frame, sauf nécessité.
- Privilégier transform et opacity.
- Utiliser autoAlpha lorsque cela facilite la gestion de la visibilité.
- Ne pas appliquer will-change à tous les éléments ; uniquement aux éléments animés de manière récurrente.
- Les composants contrôlés par React doivent garder leur état métier dans React ; GSAP ne gère que la présentation.

### 23.5 Gestion globale de prefers-reduced-motion

Prévoir un hook central :
```
function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const update = () => {
      setReducedMotion(mediaQuery.matches);
    };

    update();

    mediaQuery.addEventListener("change", update);

    return () => {
      mediaQuery.removeEventListener("change", update);
    };
  }, []);

  return reducedMotion;
}
```

Les fonctions d'animation doivent recevoir cette valeur et choisir entre animation complète et transition réduite.

# 24. Priorisation de l'implémentation

Toutes les animations ne présentent pas la même importance. Voici l'ordre recommandé pour le développement.

| Priorité | Fonctionnalité | Importance UX | Justification |
|---|---|---|---|
| P0 | Transition partagée Liste / Kanban → Détail | Très élevée | Continuité de navigation et sensation de qualité |
| P0 | Dépôt de preuve : progression, succès, erreur | Très élevée | Interaction métier centrale |
| P0 | Barre de progression des exigences | Très élevée | Compréhension immédiate de ce qui manque |
| P0 | Activation du bouton Soumettre | Très élevée | Rend visible la possibilité d'agir |
| P0 | Soumission pour validation | Très élevée | Changement majeur de workflow |
| P0 | Signalement d'un blocage | Très élevée | Action essentielle de suivi |
| P0 | Ajout optimiste d'un commentaire | Très élevée | Réactivité de l'application |
| P0 | Gestion des erreurs API | Très élevée | Préservation des données et confiance |
| P1 | Entrée orchestrée de la page | Élevée | Qualité perçue |
| P1 | Transition Commentaires / Historique | Élevée | Fluidité de consultation |
| P1 | Insertion d'événements dans l'historique | Élevée | Compréhension de l'évolution de la tâche |
| P1 | Squelettes de chargement | Élevée | Stabilité visuelle |
| P1 | Changements de statut | Élevée | Lisibilité du workflow |
| P2 | Micro-interactions des badges et avatars | Moyenne | Raffinement de l'interface |
| P2 | Survol des liens et icônes | Moyenne | Qualité de navigation |
| P2 | Animations des états vides | Moyenne | Cohérence globale |
| P2 | Transitions secondaires des panneaux | Moyenne | Confort d'utilisation |


## 25. Résultat attendu

L'écran de détail doit donner l'impression d'un espace de travail vivant, où chaque action laisse une trace compréhensible.

Trois expériences doivent être particulièrement réussies :
1. La continuité : lorsqu'un utilisateur ouvre une tâche depuis la Liste ou le Kanban, il doit reconnaître immédiatement la tâche qu'il vient de sélectionner. Le titre, le statut et les informations principales doivent conserver leur identité visuelle.
2. La progression : lorsqu'un membre dépose une preuve, l'interface doit montrer clairement l'envoi, la confirmation, la satisfaction éventuelle du groupe et l'évolution des exigences restantes. L'utilisateur doit comprendre pourquoi le bouton de soumission devient disponible.
3. La traçabilité : lorsqu'un commentaire est publié, qu'un blocage est signalé ou qu'une tâche est soumise, les changements doivent apparaître naturellement dans l'interface et dans l'historique.

Principe directeur pour SOON LEDGER : le mouvement doit rendre le système compréhensible, pas simplement le rendre animé.