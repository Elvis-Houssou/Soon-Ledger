<!-- Générée par ChatGPT le 7 décembre 2026 à partir de la maquette 33_recapitulatif_reunion.png -->

## SPÉCIFICATION MOTION — ÉCRAN 33 : PUBLIER UN RÉCAPITULATIF

SOON LEDGER — React + GSAP + @gsap/react

Cette spécification définit les animations de l'écran de publication d'un récapitulatif de réunion : ouverture du panneau latéral, apparition des champs, collage du compte rendu, validation, publication, aperçu de lecture, modification et suppression.

L'objectif est de donner une sensation de fluidité et de précision sans ralentir les interactions ni les opérations réseau.

### 1. Principes généraux d'animation

| Paramètre | Valeur recommandée |
|---|---|
| Bibliothèque | GSAP 3 + @gsap/react |
| Hook principal | useGSAP() |
| Durées | 150 à 600 ms |
| Entrées principales | power3.out |
| Sorties | power2.in |
| Micro-interactions | power2.out |
| Confirmations | back.out(1.3) |
| Déplacement standard | 6 à 24 px |
| Scale discret | 0.96 à 1 |
| Opacité | 0 à 1 |
| Stagger des champs | 40 à 60 ms |
| Animations simultanées | Privilégiées |
| Scroll | Natif, sans animation bloquante |

Règles fondamentales :

Aucune animation ne doit retarder une requête HTTP.

Les boutons restent immédiatement interactifs.

Les animations d'entrée ne doivent se jouer qu'à l'ouverture effective du panneau.

Les animations doivent être nettoyées lors du démontage des composants.

Les transitions visuelles ne doivent jamais modifier artificiellement l'état métier.

Les états de chargement doivent être indépendants des animations GSAP.

## 2. Ouverture du panneau latéral

Le panneau « Publier un récapitulatif » occupe 560 px à droite de l'écran.

L'ouverture doit donner l'impression que le panneau arrive depuis le bord droit, tandis que le contenu principal reste visible et stable.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Overlay éventuel | Clic sur Publier un récapitulatif | opacity 0 → 1 | 250 ms, power2.out | Immédiat |
| Panneau latéral | Ouverture | x: 560 → 0, opacity: 0 → 1 | 400 ms, power3.out | 0 ms |
| Ombre du panneau | Ouverture | Ombre légère → ombre visible | 300 ms, power2.out | 50 ms |
| Titre du panneau | Ouverture | y: 12 → 0, opacity: 0 → 1 | 300 ms, power3.out | 100 ms |
| Description | Ouverture | y: 8 → 0, opacity: 0 → 1 | 250 ms, power2.out | 140 ms |
| Bouton fermer | Ouverture | scale: 0.85 → 1, opacity: 0 → 1 | 250 ms, back.out(1.3) | 150 ms |
| Fond de la zone de formulaire | Ouverture | opacity: 0 → 1 | 300 ms, power2.out | 100 ms |

prefers-reduced-motion : supprimer le déplacement horizontal, afficher directement le panneau et son contenu avec une transition d'opacité de 100 ms maximum.

#### Fermeture du panneau

La fermeture doit être plus rapide que l'ouverture.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Panneau latéral | Clic sur X | x: 0 → 560, opacity: 1 → 0 | 300 ms, power2.in | 0 ms |
| Overlay | Fermeture | opacity: 1 → 0 | 200 ms, power2.in | 0 ms |
| Ombre | Fermeture | Ombre visible → transparente | 200 ms, power2.out | Simultané |
| Contenu principal | Fermeture | Aucun déplacement obligatoire | — | Stable |
| État du formulaire | Fermeture | Conservation ou réinitialisation selon décision utilisateur | — | Après fermeture logique |

prefers-reduced-motion : supprimer le déplacement du panneau et utiliser une disparition immédiate ou une opacité de 100 ms maximum.

Important : si le formulaire contient des modifications non publiées, prévoir une confirmation avant de perdre les données. Ne jamais réinitialiser le formulaire simplement parce que l'animation de fermeture commence.

## 3. Apparition des champs du formulaire

L'apparition des champs doit être progressive, sans donner une impression de lenteur.

Les champs apparaissent dans l'ordre naturel de lecture.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Réunion liée | Ouverture du panneau | y: 12 → 0, opacity: 0 → 1 | 300 ms, power3.out | 180 ms |
| Date de réunion | Ouverture du panneau | y: 12 → 0, opacity: 0 → 1 | 300 ms, power3.out | 220 ms |
| Titre | Ouverture du panneau | y: 12 → 0, opacity: 0 → 1 | 300 ms, power3.out | 260 ms |
| Source | Ouverture du panneau | y: 12 → 0, opacity: 0 → 1 | 300 ms, power3.out | 300 ms |
| Lien d'enregistrement | Ouverture du panneau | y: 12 → 0, opacity: 0 → 1 | 300 ms, power3.out | 340 ms |
| Label Compte rendu | Ouverture du panneau | y: 8 → 0, opacity: 0 → 1 | 250 ms, power2.out | 380 ms |
| Zone de texte | Ouverture du panneau | y: 14 → 0, opacity: 0 → 1 | 350 ms, power3.out | 400 ms |
| Message d'aide | Ouverture du panneau | opacity: 0 → 1 | 250 ms, power2.out | 430 ms |
| Compteur de caractères | Ouverture du panneau | opacity: 0 → 1 | 200 ms, power2.out | 450 ms |
| Bouton Annuler | Ouverture du panneau | y: 8 → 0, opacity: 0 → 1 | 250 ms, power2.out | 470 ms |
| Bouton Publier | Ouverture du panneau | y: 8 → 0, scale: 0.97 → 1 | 300 ms, power3.out | 500 ms |

prefers-reduced-motion : tous les champs apparaissent simultanément avec opacity 0 → 1 sur 100 ms maximum. Aucun déplacement vertical.

#### Focus des champs

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bordure du champ | Focus | #E2E8F0 → #2563EB | 180 ms, power2.out | Immédiat |
| Halo de focus | Focus | box-shadow 0 → 0 0 0 3px rgba(37,99,235,.12) | 200 ms, power2.out | Simultané |
| Label | Focus | Couleur secondaire → bleu | 180 ms, power2.out | Simultané |
| Bordure du champ | Blur | Bleu → gris | 180 ms, power2.out | Immédiat |
| Halo | Blur | Visible → transparent | 150 ms, power2.out | Simultané |

prefers-reduced-motion : changements de couleur et de bordure instantanés, sans halo animé.

## 4. Collage d'un long compte rendu

Cette interaction est particulièrement importante.

Le compte rendu peut contenir jusqu'à 50 000 caractères. Il faut éviter de déclencher une animation lourde à chaque caractère saisi ou collé.

#### 4.1 Collage du contenu

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Zone de texte | Collage | Bordure normale → bordure bleue | 180 ms, power2.out | Immédiat |
| Fond de la zone | Collage | Blanc → bleu très léger | 200 ms, power2.out | Simultané |
| Texte collé | Insertion | Aucun mouvement du texte | — | Immédiat |
| Curseur | Insertion | Position initiale → position après collage | Natif | Immédiat |
| Compteur | Mise à jour du contenu | Ancienne valeur → nouvelle valeur | 250 ms, power2.out | Après mise à jour |
| Indicateur de limite | Approche de 50 000 | Couleur normale → ambre | 200 ms, power2.out | Dès le seuil atteint |

prefers-reduced-motion : aucune animation de fond ou de compteur. Mise à jour immédiate de la valeur et du contenu.

#### 4.2 Compteur de caractères

Le compteur doit afficher :

0 / 50 000

Il se met à jour à chaque modification, sans attendre la fin d'une animation.

Exemple : après un collage de 4 285 caractères, le compteur affiche immédiatement 4 285 / 50 000.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Valeur numérique | Saisie ou collage | Ancienne valeur → nouvelle valeur | 200 ms, power2.out | Immédiat |
| Chiffre du compteur | Modification importante | Opacité 0.7 → 1 | 150 ms, power2.out | Simultané |
| Couleur du compteur | 40 000 caractères | Gris → ambre | 200 ms, power2.out | Immédiat |
| Couleur du compteur | 48 000 caractères | Ambre → ambre renforcé | 200 ms, power2.out | Immédiat |
| Indicateur de limite | 50 000 caractères | Apparition de l'état limite | 200 ms, power2.out | Immédiat |

prefers-reduced-motion : compteur actualisé directement, sans transition numérique.

#### 4.3 Dépassement de la limite

Il est préférable de bloquer les caractères excédentaires au niveau du contrôle de saisie.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Zone de texte | Tentative de dépassement | Bordure normale → ambre | 180 ms, power2.out | Immédiat |
| Compteur | Limite atteinte | Couleur normale → ambre | 180 ms, power2.out | Simultané |
| Message informatif | Limite atteinte | y: 5 → 0, opacity: 0 → 1 | 200 ms, power2.out | 50 ms |

Message :

« Limite de 50 000 caractères atteinte. »

prefers-reduced-motion : afficher directement le message et appliquer immédiatement les couleurs correspondantes.

## 5. Choix de la source

Sources disponibles :

Google Meet

Zoom

Teams

Fireflies

Otter

Autre

Le sélecteur doit être réactif et conserver le choix effectué.

#### Ouverture du sélecteur

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur du menu | Clic sur Source | opacity: 0 → 1, y: -6 → 0, scale: 0.98 → 1 | 200 ms, power3.out | Immédiat |
| Options | Ouverture | opacity: 0 → 1, y: -3 → 0 | 180 ms, power2.out | Stagger 25 ms |
| Option survolée | Hover | Fond blanc → bleu très léger | 150 ms, power2.out | Immédiat |
| Option sélectionnée | Sélection | Fond neutre → bleu léger | 180 ms, power2.out | Immédiat |
| Coche de sélection | Sélection | scale: 0.7 → 1, opacity: 0 → 1 | 180 ms, back.out(1.3) | Immédiat |
| Chevron | Ouverture | rotation: 0° → 180° | 180 ms, power2.out | Immédiat |

#### Fermeture et sélection

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Menu | Sélection | opacity: 1 → 0, y: 0 → -4 | 150 ms, power2.in | Immédiat |
| Chevron | Fermeture | rotation: 180° → 0° | 180 ms, power2.out | Simultané |
| Valeur sélectionnée | Sélection | Ancien libellé → nouveau libellé | 180 ms, power2.out | Immédiat |
| Icône de source | Sélection | opacity: 0 → 1 | 180 ms, power2.out | Simultané |

prefers-reduced-motion : affichage et fermeture instantanés du menu. Les états sélectionnés sont appliqués sans transition.

## 6. Erreurs de validation

Deux erreurs principales doivent être traitées :

Lien d'enregistrement invalide.

Compte rendu vide.

Les erreurs doivent apparaître sous le champ concerné. Elles ne doivent jamais provoquer un déplacement brutal de toute l'interface.

#### 6.1 Lien invalide

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bordure du lien | Validation invalide | Gris → couleur d'erreur | 180 ms, power2.out | Immédiat |
| Icône d'erreur | Validation invalide | scale: 0.7 → 1, opacity: 0 → 1 | 200 ms, back.out(1.2) | 30 ms |
| Message d'erreur | Validation invalide | y: -5 → 0, opacity: 0 → 1 | 220 ms, power2.out | 50 ms |
| Champ | Focus automatique | Halo de focus adapté à l'erreur | 180 ms, power2.out | Après validation |

Message :

« Veuillez saisir une URL valide. »

La validation du lien ne doit s'appliquer que si le champ facultatif est renseigné.

#### 6.2 Compte rendu vide

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Zone de texte | Publication invalide | Bordure normale → couleur d'erreur | 180 ms, power2.out | Immédiat |
| Icône d'erreur | Validation | scale: 0.7 → 1, opacity: 0 → 1 | 200 ms, back.out(1.2) | 20 ms |
| Message d'erreur | Validation | y: -5 → 0, opacity: 0 → 1 | 220 ms, power2.out | 40 ms |
| Zone de texte | Focus | Halo visible | 180 ms, power2.out | Immédiat |

Message :

« Le compte rendu est obligatoire. »

#### 6.3 Disparition des erreurs

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Message d'erreur | Correction | opacity: 1 → 0, y: 0 → -3 | 150 ms, power2.in | Immédiat |
| Icône d'erreur | Correction | opacity: 1 → 0, scale: 1 → 0.8 | 150 ms, power2.in | Simultané |
| Bordure | Correction | Couleur d'erreur → bleu ou gris | 180 ms, power2.out | Simultané |

prefers-reduced-motion : apparition et disparition instantanées des messages, sans déplacement ni scale.

## 7. Publication du récapitulatif

C'est l'interaction principale de cet écran.

Le bouton « Publier » doit fournir un retour immédiat, même si la requête réseau prend plusieurs secondes.

#### 7.1 Clic sur Publier

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton Publier | Mousedown | scale: 1 → 0.97 | 120 ms, power2.out | Immédiat |
| Bouton Publier | Mouseup | scale: 0.97 → 1 | 180 ms, back.out(1.2) | Immédiat |
| Icône d'envoi | Clic validé | Légère translation vers le haut et la droite | 200 ms, power2.out | Immédiat |
| Libellé | Début de requête | Publier → Publication… | 150 ms, power2.out | Immédiat |
| Spinner | Début de requête | opacity: 0 → 1, rotation continue | 180 ms, power2.out | Immédiat |
| Bouton | Requête en cours | Bleu normal → bleu légèrement atténué | 180 ms, power2.out | Simultané |

prefers-reduced-motion : bouton sans scale, libellé actualisé immédiatement, spinner remplacé par un indicateur statique de chargement.

Important : le clic déclenche immédiatement la fonction de publication. GSAP ne doit jamais être utilisé pour attendre la fin de l'animation avant d'envoyer la requête.

#### 7.2 Publication réussie

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton Publier | Réponse HTTP réussie | État chargement → état succès | 200 ms, power2.out | Immédiat |
| Icône de confirmation | Succès | scale: 0.5 → 1 | 250 ms, back.out(1.4) | 0 ms |
| Libellé du bouton | Succès | Publication… → Publié | 150 ms, power2.out | 0 ms |
| Toast | Succès | y: 16 → 0, opacity: 0 → 1, scale: 0.96 → 1 | 350 ms, power3.out | 50 ms |
| Panneau latéral | Succès | x: 0 → 560, opacity: 1 → 0 | 300 ms, power2.in | Après confirmation logique |
| Liste des récapitulatifs | Succès | Nouveau récapitulatif inséré en tête | 400 ms, power3.out | Immédiatement après mise à jour |

Toast :

Succès Récapitulatif publié avec succès.

prefers-reduced-motion : état du bouton et toast affichés sans déplacement ni scale. Le panneau se ferme avec une transition d'opacité de 100 ms maximum.

#### 7.3 Échec de publication

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Spinner | Échec HTTP | opacity: 1 → 0 | 150 ms, power2.out | Immédiat |
| Libellé | Échec HTTP | Publication… → Réessayer | 150 ms, power2.out | Simultané |
| Bouton | Échec HTTP | Couleur de chargement → bleu normal | 180 ms, power2.out | Simultané |
| Toast d'erreur | Échec HTTP | y: 12 → 0, opacity: 0 → 1 | 300 ms, power3.out | 50 ms |
| Formulaire | Échec HTTP | Contenu conservé | — | Immédiat |

Message :

« La publication a échoué. Vérifiez votre connexion et réessayez. »

prefers-reduced-motion : tous les états sont mis à jour sans déplacement ni scale.

## 8. Arrivée du nouveau récapitulatif dans la liste

Après publication, le nouveau récapitulatif doit apparaître en première position dans la liste.

L'insertion doit être visuellement identifiable sans être excessive.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Nouvelle carte | Insertion | y: 18 → 0, opacity: 0 → 1 | 350 ms, power3.out | 0 ms |
| Nouvelle carte | Apparition | scale: 0.98 → 1 | 350 ms, power3.out | Simultané |
| Badge Nouveau | Insertion | scale: 0.8 → 1, opacity: 0 → 1 | 250 ms, back.out(1.3) | 120 ms |
| Anciennes cartes | Réorganisation | Position précédente → nouvelle position | 400 ms, power2.out | Simultané |
| Titre | Insertion | Opacité 0 → 1 | 200 ms, power2.out | 100 ms |
| Métadonnées | Insertion | y: 5 → 0, opacity: 0 → 1 | 220 ms, power2.out | 130 ms |

prefers-reduced-motion : apparition directe de la nouvelle carte, sans déplacement ni changement d'échelle. Les anciennes cartes changent instantanément de position.

## 9. Aperçu de lecture d'un récapitulatif

L'aperçu doit être agréable à consulter et permettre de distinguer les participants, les décisions et les actions.

#### 9.1 Ouverture de l'aperçu

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte du récapitulatif | Clic sur une entrée | opacity: 0 → 1, y: 8 → 0 | 300 ms, power3.out | Immédiat |
| Titre | Ouverture | y: 8 → 0, opacity: 0 → 1 | 250 ms, power2.out | 50 ms |
| Date et source | Ouverture | opacity: 0 → 1 | 200 ms, power2.out | 90 ms |
| Auteur | Ouverture | opacity: 0 → 1 | 200 ms, power2.out | 120 ms |
| Participants | Ouverture | y: 8 → 0, opacity: 0 → 1 | 250 ms, power3.out | 140 ms |
| Décisions | Ouverture | y: 8 → 0, opacity: 0 → 1 | 250 ms, power3.out | 180 ms |
| Actions | Ouverture | y: 8 → 0, opacity: 0 → 1 | 250 ms, power3.out | 220 ms |
| Boutons Modifier / Supprimer | Ouverture | scale: 0.96 → 1, opacity: 0 → 1 | 250 ms, power3.out | 250 ms |

Les boutons Modifier et Supprimer ne sont affichés que si l'utilisateur est l'auteur du récapitulatif ou possède le rôle Admin.

prefers-reduced-motion : affichage simultané des éléments avec transition d'opacité de 100 ms maximum.

#### 9.2 Dépliage du compte rendu

Pour les comptes rendus longs, prévoir un bouton « Lire la suite » ou « Réduire ».

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Zone de texte | Clic sur Lire la suite | max-height limitée → hauteur complète | 350 ms, power3.out | Immédiat |
| Texte supplémentaire | Dépliage | opacity: 0 → 1 | 250 ms, power2.out | 100 ms |
| Bouton Lire la suite | Dépliage | Rotation du chevron 0° → 180° | 180 ms, power2.out | Immédiat |
| Bouton Réduire | Dépliage | opacity: 0 → 1 | 180 ms, power2.out | 120 ms |
| Contenu inférieur | Dépliage | Déplacement naturel vers le bas | 350 ms, power2.out | Simultané |

Pour des contenus très longs, préférer une hauteur mesurée ou une technique de découpage du contenu plutôt qu'une animation coûteuse sur plusieurs milliers de nœuds DOM.

prefers-reduced-motion : changement instantané de la hauteur et affichage immédiat du texte supplémentaire.

## 10. Modification d'un récapitulatif

Le bouton Modifier ouvre le panneau latéral avec les données existantes.

Il faut distinguer visuellement la création et la modification.

#### 10.1 Ouverture du mode modification

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Panneau latéral | Clic Modifier | x: 560 → 0, opacity: 0 → 1 | 400 ms, power3.out | Immédiat |
| Titre | Ouverture | Publier un récapitulatif → Modifier le récapitulatif | 180 ms, power2.out | 100 ms |
| Réunion liée | Chargement des données | Valeur vide → valeur existante | 200 ms, power2.out | Dès disponibilité |
| Date | Chargement des données | Valeur vide → date existante | 200 ms, power2.out | Simultané |
| Titre | Chargement des données | Valeur vide → titre existant | 200 ms, power2.out | Simultané |
| Source | Chargement des données | Valeur vide → source existante | 200 ms, power2.out | Simultané |
| Lien | Chargement des données | Valeur vide → lien existant | 200 ms, power2.out | Simultané |
| Compte rendu | Chargement des données | Valeur vide → texte existant | 250 ms, power2.out | Simultané |
| Bouton Publier | Mode modification | Publier → Enregistrer les modifications | 180 ms, power2.out | 200 ms |

prefers-reduced-motion : panneau affiché sans translation, formulaire prérempli directement et bouton actualisé sans animation.

#### 10.2 Enregistrement des modifications

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton Enregistrer | Clic | scale: 1 → 0.97 → 1 | 200 ms, power2.out | Immédiat |
| Spinner | Requête | opacity: 0 → 1 | 180 ms, power2.out | Immédiat |
| Libellé | Requête | Enregistrer → Enregistrement… | 150 ms, power2.out | Simultané |
| Toast de succès | Réponse réussie | y: 12 → 0, opacity: 0 → 1 | 300 ms, power3.out | Immédiat |
| Carte de lecture | Mise à jour | Ancien contenu → nouveau contenu | 250 ms, power2.out | Après réponse |
| Métadonnées | Mise à jour | Actualisation avec fondu léger | 200 ms, power2.out | Simultané |

Toast :

« Récapitulatif mis à jour avec succès. »

prefers-reduced-motion : aucune translation ou scale. Actualisation directe de la carte et affichage du toast sans mouvement.

## 11. Suppression d'un récapitulatif avec confirmation

La suppression est une action sensible. Elle nécessite une confirmation explicite.

Ne pas supprimer directement après le clic sur le bouton Supprimer.

#### 11.1 Ouverture de la confirmation

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Overlay | Clic Supprimer | opacity: 0 → 1 | 200 ms, power2.out | Immédiat |
| Modale | Ouverture | scale: 0.96 → 1, y: 10 → 0 | 300 ms, back.out(1.15) | 0 ms |
| Icône de suppression | Ouverture | scale: 0.7 → 1 | 250 ms, back.out(1.3) | 80 ms |
| Titre | Ouverture | opacity: 0 → 1, y: 5 → 0 | 200 ms, power2.out | 100 ms |
| Description | Ouverture | opacity: 0 → 1 | 200 ms, power2.out | 140 ms |
| Bouton Annuler | Ouverture | opacity: 0 → 1 | 200 ms, power2.out | 170 ms |
| Bouton Supprimer définitivement | Ouverture | scale: 0.96 → 1, opacity: 0 → 1 | 250 ms, back.out(1.2) | 190 ms |

Texte de confirmation :

Supprimer ce récapitulatif ?

« Cette action est définitive. Le récapitulatif ne sera plus accessible aux membres de l'organisation. »

#### 11.2 Annulation de la suppression

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Modale | Clic Annuler | scale: 1 → 0.97, opacity: 1 → 0 | 180 ms, power2.in | Immédiat |
| Overlay | Fermeture | opacity: 1 → 0 | 180 ms, power2.in | Simultané |
| Carte de lecture | Annulation | Reste visible | — | Stable |

prefers-reduced-motion : fermeture instantanée de la modale et de l'overlay.

#### 11.3 Confirmation de suppression

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton Supprimer | Confirmation | Libellé → Suppression… | 150 ms, power2.out | Immédiat |
| Spinner | Requête | opacity: 0 → 1 | 180 ms, power2.out | Simultané |
| Modale | Requête | Reste visible, actions désactivées | — | Immédiat |
| Modale | Suppression réussie | scale: 1 → 0.97, opacity: 1 → 0 | 200 ms, power2.in | Après réponse |
| Overlay | Succès | opacity: 1 → 0 | 200 ms, power2.in | Simultané |
| Carte supprimée | Succès | height: actuelle → 0, opacity: 1 → 0 | 350 ms, power2.in | Après confirmation |
| Cartes suivantes | Succès | Position précédente → nouvelle position | 350 ms, power2.out | Simultané |
| Toast | Succès | y: 12 → 0, opacity: 0 → 1 | 300 ms, power3.out | 100 ms |

Toast :

« Récapitulatif supprimé. »

prefers-reduced-motion : fermeture sans scale ni translation, suppression instantanée de la carte et réorganisation immédiate de la liste.

En cas d'échec réseau, la carte doit rester présente et un message d'erreur doit informer l'utilisateur.

## 12. Micro-interactions générales

Ces interactions s'appliquent à tous les éléments interactifs du panneau et de l'aperçu.

#### 12.1 Boutons

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton primaire | Hover | scale: 1 → 1.015 | 180 ms, power2.out | Immédiat |
| Bouton primaire | Mouseleave | scale: 1.015 → 1 | 180 ms, power2.out | Immédiat |
| Bouton secondaire | Hover | Fond blanc → #F1F5F9 | 180 ms, power2.out | Immédiat |
| Bouton secondaire | Mouseleave | Fond #F1F5F9 → blanc | 180 ms, power2.out | Immédiat |
| Bouton | Press | scale: 1 → 0.97 | 120 ms, power2.out | Immédiat |
| Bouton | Release | scale: 0.97 → 1 | 180 ms, back.out(1.2) | Immédiat |
| Bouton désactivé | Désactivation | Opacité 1 → 0.55 | 180 ms, power2.out | Immédiat |

prefers-reduced-motion : aucun scale. Les couleurs et états changent directement.

#### 12.2 Icônes

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône crayon | Hover | scale: 1 → 1.08 | 180 ms, power2.out | Immédiat |
| Icône calendrier | Hover | opacity: 0.7 → 1 | 180 ms, power2.out | Immédiat |
| Icône chevron | Ouverture sélecteur | rotation: 0° → 180° | 180 ms, power2.out | Immédiat |
| Icône fermeture | Hover | rotation: 0° → 90° | 180 ms, power2.out | Immédiat |
| Icône fermeture | Mouseleave | rotation: 90° → 0° | 180 ms, power2.out | Immédiat |

prefers-reduced-motion : icônes statiques, sans scale ni rotation.

#### 12.3 Zones de texte et champs

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Input | Hover | Bordure #E2E8F0 → #CBD5E1 | 150 ms, power2.out | Immédiat |
| Input | Focus | Bordure → #2563EB | 180 ms, power2.out | Immédiat |
| Textarea | Focus | Halo bleu léger | 180 ms, power2.out | Immédiat |
| Placeholder | Saisie | Opacité 1 → 0 | Natif | Immédiat |
| Icône de champ | Focus | Couleur secondaire → bleu | 180 ms, power2.out | Immédiat |

prefers-reduced-motion : changement immédiat des bordures et couleurs.

#### 12.4 Toasts

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Toast | Apparition | y: 16 → 0, opacity: 0 → 1 | 300 ms, power3.out | Immédiat |
| Icône | Apparition | scale: 0.7 → 1 | 250 ms, back.out(1.3) | 50 ms |
| Barre de progression éventuelle | Apparition | scaleX: 0 → 1 | 350 ms, power2.out | 100 ms |
| Toast | Disparition | y: 0 → -8, opacity: 1 → 0 | 200 ms, power2.in | Après durée d'affichage |

Durée d'affichage indicative : 3 500 ms.

prefers-reduced-motion : apparition et disparition sans déplacement ni scale, avec transition d'opacité de 100 ms maximum.

## 13. Gestion de prefers-reduced-motion

La préférence système doit être respectée sur l'ensemble de l'écran.

Utiliser une configuration centralisée :

JavaScript
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

Puis centraliser les paramètres :

JavaScript
const motionConfig = prefersReducedMotion
  ? {
      duration: 0,
      stagger: 0,
      y: 0,
      x: 0,
      scale: 1,
    }
  : {
      duration: 0.3,
      stagger: 0.05,
      y: 12,
      x: 0,
      scale: 1,
    };

Pour les transitions où un retour visuel reste utile, utiliser une opacité de 100 ms maximum plutôt qu'une suppression systématique de tout retour visuel.

Il faut également écouter les changements de préférence système si celle-ci est modifiée pendant l'utilisation de l'application.

## 14. Architecture React + GSAP recommandée

Je recommande de séparer les responsabilités en composants indépendants.

Texte brut

MeetingRecapPage/
│
├── MeetingRecapPage.jsx
│
├── components/
│   ├── RecapList.jsx
│   ├── RecapCard.jsx
│   ├── RecapPreview.jsx
│   ├── RecapSection.jsx
│   ├── RecapSourceSelect.jsx
│   ├── RecapForm.jsx
│   ├── RecapSidebar.jsx
│   ├── RecapTextarea.jsx
│   ├── CharacterCounter.jsx
│   ├── DeleteRecapModal.jsx
│   └── ToastContainer.jsx
│
├── hooks/
│   ├── useRecapAnimations.js
│   ├── useSidebarAnimation.js
│   ├── useFormAnimations.js
│   ├── useToastAnimations.js
│   └── useReducedMotion.js
│
└── animations/
    ├── sidebar.animations.js
    ├── form.animations.js
    ├── preview.animations.js
    ├── list.animations.js
    ├── modal.animations.js
    └── toast.animations.js

#### 14.1 Exemple : animation du panneau latéral

JavaScript
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function RecapSidebar({ isOpen, onClose }) {
  const container = useRef(null);

  useGSAP(
    () => {
      if (!isOpen) return;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reducedMotion) {
        gsap.set(container.current, {
          x: 0,
          opacity: 1,
        });
        return;
      }

      gsap.fromTo(
        container.current,
        {
          x: 560,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 0.4,
          ease: "power3.out",
        }
      );
    },
    {
      scope: container,
      dependencies: [isOpen],
      revertOnUpdate: true,
    }
  );

  return (
    <aside
      ref={container}
      className="recap-sidebar"
      aria-hidden={!isOpen}
    >
      {/* Formulaire de publication */}
    </aside>
  );
}

Pour une implémentation réelle, la fermeture doit également être animée avant le démontage du panneau. Il faut donc distinguer l'état d'ouverture logique de l'état de présence dans le DOM.

#### 14.2 Exemple : animation du compteur

JavaScript
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export function CharacterCounter({ value, max = 50000 }) {
  const numberRef = useRef(null);

  useGSAP(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      numberRef.current.textContent =
        value.toLocaleString("fr-FR");
      return;
    }

    const counter = { current: 0 };

    gsap.to(counter, {
      current: value,
      duration: 0.2,
      ease: "power2.out",
      onUpdate: () => {
        numberRef.current.textContent =
          Math.round(counter.current).toLocaleString("fr-FR");
      },
    });
  }, {
    dependencies: [value],
  });

  return (
    <span>
      <span ref={numberRef}>0</span>
      {" / "}
      {max.toLocaleString("fr-FR")}
    </span>
  );
}

Attention : pour un collage de 50 000 caractères, ne pas déclencher une nouvelle timeline pour chaque frappe. Il faut annuler ou remplacer l'animation précédente, ou actualiser directement le compteur pendant les saisies rapides. La valeur métier doit toujours être immédiatement exacte.

## 15. Orchestration globale de l'écran

Voici l'ordre recommandé des animations lors de l'ouverture du panneau de publication.

Clic sur Publier un récapitulatif
Ouverture du panneau latéral
Apparition du titre et de ladescription
Apparition des champs
Apparition du compte rendu etdu compteur
Apparition des boutons
Saisie ou collage du compterendu
Mise à jour du compteur
Validation du formulaire
Formulaire valide ?
Affichage des erreurs
Clic sur Publier
Requête API immédiate
Publication réussie ?
Toast d'erreur et conservationdes données
Toast de succès
Fermeture du panneau
Insertion du nouveaurécapitulatif
Animation de la nouvelle carte
Non
Oui
Non
Oui

#### Durée globale indicative

| Séquence | Durée |
|---|---|
| Ouverture du panneau | 400 ms |
| Apparition des champs | 500 ms environ |
| Interaction avec le formulaire | Aucune animation bloquante |
| Validation | 180 à 220 ms |
| Retour visuel au clic Publier | 150 à 200 ms |
| Confirmation de publication | 300 à 350 ms |
| Fermeture du panneau | 300 ms |
| Insertion du récapitulatif | 350 à 400 ms |

Ces durées sont indicatives et indépendantes du temps de réponse de l'API.

## 16. Points techniques importants pour le développeur

| Sujet | Recommandation |
|---|---|
| Performance | Animer principalement transform et opacity |
| Hauteur dynamique | Éviter les animations répétées de propriétés coûteuses |
| Formulaire | Utiliser React Hook Form ou une gestion d'état équivalente |
| Validation | Validation immédiate des champs et validation complète à la soumission |
| Texte | Ne jamais animer caractère par caractère le compte rendu |
| Compteur | Utiliser une animation remplaçable et non cumulative |
| API | Déclencher la requête sans attendre GSAP |
| Double clic | Empêcher les soumissions concurrentes |
| Publication | Conserver les données en cas d'échec |
| Suppression | Confirmation obligatoire |
| Autorisations | Vérifier auteur/Admin côté backend, pas uniquement dans React |
| Toast | Centraliser les notifications |
| Nettoyage | Utiliser contextes GSAP et cleanup |
| Accessibilité | Préserver focus, clavier et attributs ARIA |
| Responsive | Adapter le panneau en plein écran sur mobile |

### 17. Critères de validation finale

Checklist de recette motion

0 / 17 vérifications

0 %
Le panneau s'ouvre depuis la droite sans déplacer brutalement la page.
La fermeture fonctionne avec le bouton X et Annuler.
Les champs apparaissent progressivement dans l'ordre de lecture.
Le collage d'un compte rendu long reste fluide.
Le compteur est exact jusqu'à 50 000 caractères.
Le choix de source est fluide et conserve la valeur sélectionnée.
Les erreurs de lien invalide et de compte rendu vide sont visibles.
La publication déclenche immédiatement la requête API.
Le bouton Publier affiche un état de chargement.
Le toast de succès apparaît après confirmation du serveur.
Le nouveau récapitulatif apparaît dans la liste.
L'aperçu se déplie et se replie correctement.
La modification préremplit les champs.
La suppression nécessite une confirmation explicite.
Les autorisations auteur/Admin sont respectées.
Toutes les animations respectent prefers-reduced-motion.
Aucune animation ne bloque une action utilisateur.

Recommandation finale : pour cet écran, je privilégierais une animation d'ouverture assez expressive du panneau, mais des interactions de formulaire presque instantanées. Le compte rendu est le cœur fonctionnel de cet écran : la fluidité du collage, la précision du compteur, la conservation des données et la rapidité de publication sont plus importantes que les effets visuels.
