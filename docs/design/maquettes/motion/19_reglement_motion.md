SPÉCIFICATION MOTION — ÉCRAN 19 : RÈGLEMENT

Application : SOON LEDGER
Organisation : Émetis
Vue : Administration
Technologies : React + GSAP + @gsap/react
Format : Desktop 1536 × 1024
Style : Motion UI sobre, professionnel, fluide et fonctionnel.

1. Principes généraux du Motion Design

L'objectif est de donner une impression de fluidité, de précision et de maîtrise. L'interface doit communiquer la stabilité du règlement et la traçabilité des décisions.

1.1. Règles de conception

Propriété

|  |  |

Spécification




Durée minimale

|  |  |

150 ms




Durée maximale

|  |  |

600 ms




Easing principal

|  |  |

power2.out




Easing secondaire

|  |  |

power3.out




Easing de fermeture

|  |  |

power2.in




Easing de confirmation

|  |  |

back.out(1.3), léger




Déplacement standard

|  |  |

8 à 20 px




Échelle standard

|  |  |

0.96 à 1




Opacité

|  |  |

0 à 1




Animation des listes

|  |  |

Stagger de 40 à 70 ms




Animation des cartes

|  |  |

Transform + opacity




Animation des interactions

|  |  |

150 à 250 ms

1.2. Principes techniques

Aucune animation ne doit retarder une requête API.

Les interactions doivent être immédiatement exécutables.

Les animations ne doivent jamais bloquer les clics.

Les transitions doivent utiliser prioritairement transform et opacity.

Les hauteurs dynamiques doivent être animées avec précaution.

Les animations doivent être interrompables et réversibles.

Les données ne doivent jamais dépendre de l'état visuel de l'animation.

Les animations ne doivent pas modifier la logique métier.

Gestion de GSAP :

Utiliser useGSAP() pour gérer les animations et leur nettoyage automatique dans les composants React.

2. Séquence d'entrée orchestrée de la page

L'entrée de la page doit être progressive. La navigation latérale est déjà présente : elle ne doit pas être rejouée intégralement à chaque changement de page.

Tableau de séquence

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Contenu principal

|  |  |

Montage de la page

|  |  |

Opacity 0 → 1

|  |  |

350 ms, power2.out

|  |  |

0 ms




Fil d'Ariane

|  |  |

Montage

|  |  |

Y -8 px, opacity 0 → position normale, opacity 1

|  |  |

250 ms, power2.out

|  |  |

40 ms




Titre « Règlement v1 »

|  |  |

Montage

|  |  |

Y 12 px, opacity 0 → 0, 1

|  |  |

400 ms, power3.out

|  |  |

80 ms




Pastille « En vigueur »

|  |  |

Après le titre

|  |  |

Scale 0.92, opacity 0 → 1

|  |  |

300 ms, back.out(1.2)

|  |  |

150 ms




Bouton Historique

|  |  |

Après le titre

|  |  |

Y 10 px, opacity 0 → 1

|  |  |

300 ms, power2.out

|  |  |

180 ms




Bouton Nouvelle version

|  |  |

Après Historique

|  |  |

Y 10 px, opacity 0 → 1

|  |  |

350 ms, power2.out

|  |  |

230 ms




Bandeau d'information

|  |  |

Après l'en-tête

|  |  |

Y 12 px, opacity 0 → 1

|  |  |

350 ms, power2.out

|  |  |

280 ms




Colonne des catégories

|  |  |

Après le bandeau

|  |  |

Y 14 px, opacity 0 → 1

|  |  |

400 ms, power3.out

|  |  |

350 ms




Carte Brouillon v2

|  |  |

Après le bandeau

|  |  |

X 16 px, opacity 0 → 1

|  |  |

400 ms, power3.out

|  |  |

420 ms




Carte Versions

|  |  |

Après Brouillon

|  |  |

X 16 px, opacity 0 → 1

|  |  |

350 ms, power2.out

|  |  |

490 ms

Résultat attendu : une séquence d'entrée complète d'environ 840 ms, sans impression de lenteur.

Alternative prefers-reduced-motion

Supprimer les déplacements et les changements d'échelle.

Afficher directement les éléments.

Autoriser uniquement une transition d'opacité de 150 ms, si l'utilisateur ne demande pas une suppression complète des animations.

3. Bandeau d'information

Le bandeau :

« Une version publiée est figée ; chaque dossier garde la version en vigueur le jour des faits. »

Il doit être discret, mais suffisamment visible pour communiquer une règle importante.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Conteneur du bandeau

|  |  |

Apparition initiale

|  |  |

Y 10 px, opacity 0 → Y 0, opacity 1

|  |  |

350 ms, power2.out

|  |  |

Après l'en-tête




Icône information

|  |  |

Apparition

|  |  |

Scale 0.85 → 1, opacity 0 → 1

|  |  |

250 ms, back.out(1.2)

|  |  |

50 ms




Texte

|  |  |

Apparition

|  |  |

X 8 px, opacity 0 → X 0, opacity 1

|  |  |

300 ms, power2.out

|  |  |

80 ms




Survol du bandeau

|  |  |

Mouseenter

|  |  |

Background normal → légère variation bleutée

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Sortie du survol

|  |  |

Mouseleave

|  |  |

Background survolé → background normal

|  |  |

180 ms, power2.out

|  |  |

Immédiat

Reduced motion : apparition immédiate sans translation ni scale ; changement de fond instantané.

4. Dépliage et repliage des catégories

Les catégories sont :

Retard : 3 règles.

Tâche : 3 règles.

Livrable : 2 règles.

Réunion : 2 règles.

Suivi : 4 règles.

Chaque catégorie doit être indépendante.

L'utilisateur doit pouvoir ouvrir plusieurs catégories simultanément, sans fermeture automatique des autres.

4.1. Dépliage d'une catégorie

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Conteneur des règles

|  |  |

Clic sur l'en-tête

|  |  |

Height 0 → hauteur calculée, opacity 0 → 1

|  |  |

350 ms, power2.out

|  |  |

Immédiat




Tableau des règles

|  |  |

Pendant le dépliage

|  |  |

Y -6 px → Y 0, opacity 0 → 1

|  |  |

300 ms, power2.out

|  |  |

40 ms




En-tête du tableau

|  |  |

Apparition

|  |  |

Opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

60 ms




Première règle

|  |  |

Apparition

|  |  |

Y 8 px, opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

80 ms




Deuxième règle

|  |  |

Apparition

|  |  |

Y 8 px, opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

130 ms




Troisième règle

|  |  |

Apparition

|  |  |

Y 8 px, opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

180 ms




Pastilles de gravité

|  |  |

Apparition des lignes

|  |  |

Scale 0.92 → 1

|  |  |

200 ms, power2.out

|  |  |

Avec chaque ligne




Chevron

|  |  |

Clic

|  |  |

Rotation 0° → 180°

|  |  |

250 ms, power2.out

|  |  |

Immédiat

4.2. Repliage d'une catégorie

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Lignes de règles

|  |  |

Clic sur l'en-tête

|  |  |

Opacity 1 → 0, Y 0 → -4 px

|  |  |

180 ms, power2.in

|  |  |

0 ms




Tableau

|  |  |

Après disparition des lignes

|  |  |

Height actuelle → 0, opacity 1 → 0

|  |  |

250 ms, power2.in

|  |  |

0 ms




Conteneur

|  |  |

Fin de l'animation

|  |  |

Height actuelle → 0

|  |  |

250 ms, power2.in

|  |  |

0 ms




Chevron

|  |  |

Clic

|  |  |

Rotation 180° → 0°

|  |  |

250 ms, power2.out

|  |  |

Immédiat

Point technique important :

Utiliser overflow: hidden sur le conteneur animé.

Éviter de fixer une hauteur arbitraire. La hauteur doit correspondre au contenu réel.

Reduced motion : affichage ou masquage immédiat, avec éventuellement une transition d'opacité de 150 ms.

5. Apparition des règles et pastilles de gravité

Les règles utilisent trois niveaux de gravité :

Gravité

|  |  |

Style




Mineure

|  |  |

Gris




Modérée

|  |  |

Ambre clair




Majeure

|  |  |

Ambre foncé

Aucune gravité ne doit utiliser le rouge.

5.1. Apparition des lignes

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Ligne de règle

|  |  |

Dépliage

|  |  |

Opacity 0 → 1, Y 8 px → 0

|  |  |

250 ms, power2.out

|  |  |

Stagger 50 ms




Nom de la règle

|  |  |

Apparition de la ligne

|  |  |

Opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

20 ms




Description

|  |  |

Apparition de la ligne

|  |  |

X 5 px → 0, opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

30 ms




Conséquence

|  |  |

Apparition de la ligne

|  |  |

Scale 0.96 → 1, opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

40 ms




Tranche de retard

|  |  |

Apparition de la ligne

|  |  |

Opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

30 ms




Pastille de gravité

|  |  |

Apparition de la ligne

|  |  |

Scale 0.90 → 1

|  |  |

220 ms, back.out(1.2)

|  |  |

50 ms

5.2. Survol d'une règle

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Ligne entière

|  |  |

Mouseenter

|  |  |

Background blanc → #F8FAFC

|  |  |

160 ms, power2.out

|  |  |

Immédiat




Ligne entière

|  |  |

Mouseleave

|  |  |

Background #F8FAFC → blanc

|  |  |

160 ms, power2.out

|  |  |

Immédiat




Pastille

|  |  |

Mouseenter

|  |  |

Opacity 1 → 0.85

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Action contextuelle

|  |  |

Mouseenter

|  |  |

Opacity 0 → 1

|  |  |

180 ms, power2.out

|  |  |

0 ms

Reduced motion : aucune translation ou mise à l'échelle. Conserver les changements de couleur instantanés.

6. Carte Brouillon v2

La carte Brouillon est la zone opérationnelle de l'administration.

Elle doit permettre de comprendre rapidement :

Qui a créé le brouillon.

Combien de modifications ont été réalisées.

Quelle est la date d'effet prévue.

Quelles actions sont disponibles.

6.1. Apparition de la carte

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Conteneur

|  |  |

Montage

|  |  |

X 16 px, opacity 0 → X 0, opacity 1

|  |  |

400 ms, power3.out

|  |  |

420 ms




En-tête Brouillon v2

|  |  |

Apparition

|  |  |

Y 8 px → 0

|  |  |

250 ms, power2.out

|  |  |

50 ms




Pastille Brouillon

|  |  |

Apparition

|  |  |

Scale 0.90 → 1

|  |  |

200 ms, back.out(1.2)

|  |  |

100 ms




Informations créateur

|  |  |

Apparition

|  |  |

Opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

120 ms




Nombre de modifications

|  |  |

Apparition

|  |  |

Opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

160 ms




Date d'effet

|  |  |

Apparition

|  |  |

Opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

200 ms




Bouton Modifier

|  |  |

Apparition

|  |  |

Y 6 px → 0, opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

240 ms




Bouton Publier

|  |  |

Apparition

|  |  |

Y 6 px → 0, opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

280 ms

6.2. Modification d'une règle

Lorsqu'un administrateur clique sur Modifier depuis une règle ou depuis la carte Brouillon, ouvrir un panneau latéral de modification.

COMPORTEMENT DU PANNEAU LATÉRAL

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Overlay

|  |  |

Ouverture

|  |  |

Opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

0 ms




Panneau

|  |  |

Ouverture

|  |  |

X 40 px → 0, opacity 0 → 1

|  |  |

350 ms, power3.out

|  |  |

0 ms




Titre

|  |  |

Ouverture

|  |  |

Y 8 px → 0

|  |  |

200 ms, power2.out

|  |  |

80 ms




Champs du formulaire

|  |  |

Ouverture

|  |  |

Y 8 px → 0, opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

Stagger 40 ms




Boutons d'action

|  |  |

Ouverture

|  |  |

Y 6 px → 0

|  |  |

220 ms, power2.out

|  |  |

Après les champs

Modification des champs

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Bordure d'un champ

|  |  |

Focus

|  |  |

Gris → bleu #2563EB

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Label

|  |  |

Focus ou valeur

|  |  |

Position normale → position flottante

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Validation réussie

|  |  |

Réponse API

|  |  |

Opacity 0 → 1

|  |  |

180 ms, power2.out

|  |  |

Dès réception




Erreur de validation

|  |  |

Réponse API

|  |  |

Opacity 0 → 1, Y -3 px → 0

|  |  |

180 ms, power2.out

|  |  |

Dès réception




Bouton Enregistrer

|  |  |

Clic

|  |  |

Normal → état chargement

|  |  |

150 ms, power2.out

|  |  |

Immédiat

Important : la requête de sauvegarde doit partir dès le clic. L'animation du bouton ne doit jamais retarder l'envoi.

6.3. Ajout d'une règle

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Nouvelle ligne

|  |  |

Confirmation de l'ajout

|  |  |

Height 0 → hauteur réelle, opacity 0 → 1

|  |  |

350 ms, power2.out

|  |  |

Après insertion optimiste




Contenu de la ligne

|  |  |

Apparition

|  |  |

Y 8 px → 0

|  |  |

250 ms, power2.out

|  |  |

40 ms




Pastille de gravité

|  |  |

Apparition

|  |  |

Scale 0.85 → 1

|  |  |

220 ms, back.out(1.2)

|  |  |

80 ms




Compteur de règles

|  |  |

Ajout

|  |  |

Ancienne valeur → nouvelle valeur

|  |  |

300 ms, power2.out

|  |  |

Immédiat




Compteur de modifications

|  |  |

Ajout

|  |  |

Ancienne valeur → nouvelle valeur

|  |  |

300 ms, power2.out

|  |  |

Immédiat

La nouvelle règle doit apparaître à l'endroit logique correspondant à sa catégorie.

6.4. Suppression d'une règle

La suppression doit rester explicite et non punitive.

Une confirmation peut être demandée si la suppression est définitive dans le brouillon.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Dialogue de confirmation

|  |  |

Clic sur Supprimer

|  |  |

Scale 0.96 → 1, opacity 0 → 1

|  |  |

220 ms, back.out(1.1)

|  |  |

Immédiat




Overlay

|  |  |

Ouverture

|  |  |

Opacity 0 → 1

|  |  |

180 ms, power2.out

|  |  |

0 ms




Ligne supprimée

|  |  |

Confirmation

|  |  |

Height actuelle → 0, opacity 1 → 0

|  |  |

300 ms, power2.in

|  |  |

Dès confirmation




Espacement

|  |  |

Suppression

|  |  |

Réorganisation naturelle des lignes

|  |  |

250 ms, power2.out

|  |  |

Simultané




Compteur

|  |  |

Suppression

|  |  |

Ancienne valeur → nouvelle valeur

|  |  |

250 ms, power2.out

|  |  |

Immédiat

Prévoir une possibilité d'annulation via un toast lorsque les règles métier le permettent.

6.5. Réordonnancement des règles

Le réordonnancement doit utiliser une interaction de type drag-and-drop.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Ligne sélectionnée

|  |  |

Pointer down

|  |  |

Scale 1 → 1.015, légère ombre

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Ligne déplacée

|  |  |

Drag

|  |  |

Suit le pointeur

|  |  |

Temps réel

|  |  |

Immédiat




Lignes voisines

|  |  |

Déplacement au-dessus

|  |  |

Translation vers nouvelle position

|  |  |

200 ms, power2.out

|  |  |

Temps réel




Ligne déposée

|  |  |

Pointer up

|  |  |

Position temporaire → position finale

|  |  |

250 ms, power3.out

|  |  |

Immédiat




Indicateur de dépôt

|  |  |

Drag over

|  |  |

Opacity 0 → 1

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Compteur modifications

|  |  |

Dépôt confirmé

|  |  |

Ancienne valeur → nouvelle valeur

|  |  |

250 ms, power2.out

|  |  |

Après dépôt

Reduced motion : désactiver les transformations décoratives. Conserver le déplacement fonctionnel et une indication visuelle statique de la position de dépôt.

7. Publication d'une nouvelle version

C'est l'interaction métier la plus importante de l'écran.

La publication transforme le brouillon en version officielle. Elle doit être visuellement claire et sans ambiguïté.

Il faut distinguer trois étapes :

Confirmation de publication.

Envoi et traitement de la publication.

Passage à l'état « En vigueur ».

7.1. Confirmation de publication

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Overlay

|  |  |

Clic sur Publier

|  |  |

Opacity 0 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Fenêtre de confirmation

|  |  |

Ouverture

|  |  |

Scale 0.95 → 1, Y 10 px → 0

|  |  |

250 ms, back.out(1.15)

|  |  |

0 ms




Icône de publication

|  |  |

Ouverture

|  |  |

Scale 0.8 → 1

|  |  |

250 ms, back.out(1.2)

|  |  |

70 ms




Titre

|  |  |

Ouverture

|  |  |

Opacity 0 → 1, Y 5 px → 0

|  |  |

200 ms, power2.out

|  |  |

80 ms




Description

|  |  |

Ouverture

|  |  |

Opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

120 ms




Boutons

|  |  |

Ouverture

|  |  |

Y 6 px → 0

|  |  |

200 ms, power2.out

|  |  |

150 ms

Le dialogue doit afficher :

Version à publier.

Date d'effet.

Nombre de modifications.

Rappel qu'une version publiée est figée.

7.2. Confirmation et envoi de la requête

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Bouton Publier

|  |  |

Clic de confirmation

|  |  |

Normal → état chargement

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Libellé

|  |  |

Chargement

|  |  |

« Publier » → « Publication… »

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Indicateur

|  |  |

Chargement

|  |  |

Apparition et rotation

|  |  |

150 ms, linéaire

|  |  |

Immédiat




Dialogue

|  |  |

Réponse positive

|  |  |

Opacity 1 → 0

|  |  |

180 ms, power2.in

|  |  |

À la réponse




Overlay

|  |  |

Fermeture

|  |  |

Opacity 1 → 0

|  |  |

180 ms, power2.in

|  |  |

Simultané

La requête API doit partir immédiatement au clic de confirmation.

Ne pas attendre la fin d'une animation pour envoyer la requête.

7.3. Passage du brouillon à « En vigueur »

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Pastille Brouillon

|  |  |

Publication réussie

|  |  |

Opacity 1 → 0

|  |  |

180 ms, power2.in

|  |  |

0 ms




Pastille En vigueur

|  |  |

Publication réussie

|  |  |

Scale 0.85 → 1, opacity 0 → 1

|  |  |

300 ms, back.out(1.25)

|  |  |

100 ms




Carte Brouillon

|  |  |

Publication réussie

|  |  |

Contenu de v2 → état publié

|  |  |

250 ms, power2.out

|  |  |

Simultané




Ancien historique

|  |  |

Publication réussie

|  |  |

Position et contenu actualisés

|  |  |

300 ms, power2.out

|  |  |

150 ms




Nouvelle version

|  |  |

Publication réussie

|  |  |

Y 12 px → 0, opacity 0 → 1

|  |  |

350 ms, power3.out

|  |  |

200 ms




Compteur de modifications

|  |  |

Publication réussie

|  |  |

Valeur actuelle → 0 pour le nouveau brouillon

|  |  |

250 ms, power2.out

|  |  |

250 ms

Règle métier fondamentale

Une publication réussie doit entraîner une mise à jour cohérente de toutes les zones concernées.

L'interface ne doit jamais afficher simultanément un brouillon comme publié et comme modifiable.

L'animation accompagne la mise à jour des données. Elle ne constitue pas la source de vérité.

Reduced motion : basculement instantané des statuts et mise à jour des contenus sans déplacement ni scale.

8. Historique des versions

La carte Versions présente les versions publiées.

Exemple :

v1 — Publiée le 30 nov. 2026 par l'Admin.

v2 — Nouvelle version après publication.

L'historique doit permettre de consulter les anciennes versions sans modifier leur contenu.

8.1. Apparition de l'historique

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Carte Versions

|  |  |

Montage

|  |  |

X 12 px → 0, opacity 0 → 1

|  |  |

350 ms, power2.out

|  |  |

490 ms




En-tête

|  |  |

Apparition

|  |  |

Y 6 px → 0

|  |  |

200 ms, power2.out

|  |  |

50 ms




Ligne v1

|  |  |

Apparition

|  |  |

Y 8 px → 0, opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

100 ms




Pastille En vigueur

|  |  |

Apparition

|  |  |

Scale 0.9 → 1

|  |  |

200 ms, back.out(1.2)

|  |  |

150 ms

8.2. Consultation d'une version

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Ligne sélectionnée

|  |  |

Clic

|  |  |

Background normal → bleu très clair

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Détail de version

|  |  |

Ouverture

|  |  |

X 12 px → 0, opacity 0 → 1

|  |  |

300 ms, power2.out

|  |  |

Immédiat




Liste des règles

|  |  |

Chargement

|  |  |

Y 8 px → 0, opacity 0 → 1

|  |  |

300 ms, power2.out

|  |  |

Stagger 40 ms




Indicateur version active

|  |  |

Changement

|  |  |

Opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

Après sélection

La consultation d'une ancienne version ne doit jamais activer les contrôles de modification.

8.3. Ajout d'une nouvelle version dans l'historique

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Nouvelle ligne

|  |  |

Publication réussie

|  |  |

Height 0 → hauteur réelle

|  |  |

300 ms, power2.out

|  |  |

0 ms




Ligne précédente

|  |  |

Mise à jour

|  |  |

Y 0 → position suivante

|  |  |

250 ms, power2.out

|  |  |

50 ms




Numéro de version

|  |  |

Apparition

|  |  |

Scale 0.85 → 1

|  |  |

200 ms, back.out(1.2)

|  |  |

100 ms




Statut

|  |  |

Apparition

|  |  |

Opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

150 ms

Reduced motion : apparition sans translation, mise à jour instantanée des statuts.

9. Squelettes de chargement

Les squelettes doivent conserver la structure réelle de la page afin d'éviter les changements brutaux de mise en page.

Ne pas utiliser de spinner global si seules certaines données sont en cours de chargement.

9.1. Squelettes des catégories

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




En-tête catégorie

|  |  |

Chargement

|  |  |

Opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Ligne squelette

|  |  |

Chargement

|  |  |

Opacity 0.55 → 1 → 0.55

|  |  |

600 ms, power2.inOut

|  |  |

Boucle




Badge squelette

|  |  |

Chargement

|  |  |

Opacity 0.5 → 0.9 → 0.5

|  |  |

600 ms, power2.inOut

|  |  |

Synchronisé




Conteneur

|  |  |

Chargement

|  |  |

Hauteur réservée → contenu réel

|  |  |

300 ms, power2.out

|  |  |

Après réception

9.2. Squelette de la carte Brouillon

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




En-tête

|  |  |

Chargement

|  |  |

Opacity 0.5 → 0.9 → 0.5

|  |  |

600 ms, power2.inOut

|  |  |

Boucle




Informations créateur

|  |  |

Chargement

|  |  |

Opacity 0.5 → 0.9 → 0.5

|  |  |

600 ms, power2.inOut

|  |  |

Boucle




Modifications

|  |  |

Chargement

|  |  |

Opacity 0.5 → 0.9 → 0.5

|  |  |

600 ms, power2.inOut

|  |  |

Boucle




Boutons

|  |  |

Chargement

|  |  |

Opacity 0.4 → 0.7 → 0.4

|  |  |

600 ms, power2.inOut

|  |  |

Boucle

Les boutons doivent être désactivés tant que les informations nécessaires à leur fonctionnement ne sont pas disponibles.

9.3. Fin du chargement

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Squelettes

|  |  |

Réception des données

|  |  |

Opacity 1 → 0

|  |  |

180 ms, power2.in

|  |  |

Immédiat




Contenu réel

|  |  |

Réception des données

|  |  |

Opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

50 ms




Carte

|  |  |

Fin du chargement

|  |  |

Hauteur réservée → hauteur réelle

|  |  |

250 ms, power2.out

|  |  |

Simultané

Reduced motion : désactiver le shimmer animé et afficher des squelettes statiques. Remplacer les transitions par un affichage direct.

10. État « Aucune version publiée »

Cet état apparaît lorsqu'aucune version officielle n'existe encore.

Il doit être neutre, informatif et orienté vers l'action.

Exemple de contenu :

Icône de document.

Titre : « Aucune version publiée ».

Description : « Le règlement ne possède pas encore de version en vigueur. »

Action : « Préparer une première version ».

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Conteneur vide

|  |  |

Réponse API

|  |  |

Opacity 0 → 1, Y 8 px → 0

|  |  |

300 ms, power2.out

|  |  |

0 ms




Icône document

|  |  |

Apparition

|  |  |

Scale 0.9 → 1

|  |  |

250 ms, back.out(1.1)

|  |  |

50 ms




Titre

|  |  |

Apparition

|  |  |

Y 6 px → 0, opacity 0 → 1

|  |  |

250 ms, power2.out

|  |  |

100 ms




Description

|  |  |

Apparition

|  |  |

Opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

150 ms




Bouton de création

|  |  |

Apparition

|  |  |

Y 8 px → 0

|  |  |

250 ms, power2.out

|  |  |

200 ms

Reduced motion : apparition immédiate de l'ensemble du bloc.

11. Retours d'action : Toasts

Les toasts doivent informer l'utilisateur sans interrompre son travail.

Ils apparaissent dans l'angle supérieur droit ou inférieur droit, selon le système global de notification de SOON LEDGER.

11.1. Types de notifications

Situation

|  |  |

Message




Modification réussie

|  |  |

« La règle a été modifiée. »




Ajout réussi

|  |  |

« La règle a été ajoutée au brouillon. »




Suppression réussie

|  |  |

« La règle a été supprimée du brouillon. »




Réordonnancement

|  |  |

« L'ordre des règles a été mis à jour. »




Publication réussie

|  |  |

« Le règlement v2 est maintenant en vigueur. »




Échec de publication

|  |  |

« La publication n'a pas abouti. Réessayez. »




Erreur réseau

|  |  |

« Impossible de contacter le serveur. »

11.2. Animation des toasts

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Toast

|  |  |

Notification

|  |  |

X 24 px → 0, opacity 0 → 1

|  |  |

250 ms, power3.out

|  |  |

Immédiat




Icône

|  |  |

Apparition

|  |  |

Scale 0.85 → 1

|  |  |

200 ms, back.out(1.2)

|  |  |

40 ms




Texte

|  |  |

Apparition

|  |  |

Opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

50 ms




Barre de progression

|  |  |

Apparition

|  |  |

Width 100 % → 0 %

|  |  |

Selon durée d'affichage

|  |  |

Simultané




Toast

|  |  |

Expiration

|  |  |

X 0 → 12 px, opacity 1 → 0

|  |  |

200 ms, power2.in

|  |  |

Après durée définie




Toast suivant

|  |  |

Arrivée

|  |  |

Y 8 px → 0

|  |  |

250 ms, power2.out

|  |  |

Après repositionnement

Durée d'affichage recommandée :

Succès : 3 secondes.

Information : 3 secondes.

Erreur : 5 secondes.

Action nécessitant une correction : jusqu'à fermeture manuelle.

Les erreurs doivent utiliser une couleur adaptée à leur nature, sans confondre erreur système et gravité d'une règle.

Reduced motion : affichage et disparition instantanés ou par simple fondu de 150 ms.

12. Micro-interactions

Les micro-interactions apportent de la précision sans multiplier les animations inutiles.

12.1. Boutons

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Bouton primaire

|  |  |

Mouseenter

|  |  |

Background #2563EB → bleu légèrement plus foncé

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Bouton primaire

|  |  |

Mouseleave

|  |  |

Background survolé → #2563EB

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Bouton primaire

|  |  |

Pointer down

|  |  |

Scale 1 → 0.98

|  |  |

120 ms, power2.out

|  |  |

Immédiat




Bouton primaire

|  |  |

Pointer up

|  |  |

Scale 0.98 → 1

|  |  |

180 ms, back.out(1.2)

|  |  |

Immédiat




Bouton secondaire

|  |  |

Mouseenter

|  |  |

Background blanc → #F1F5F9

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Bouton désactivé

|  |  |

État disabled

|  |  |

Apparence normale → opacity 0.5

|  |  |

150 ms, power2.out

|  |  |

Immédiat

12.2. Pastilles de statut et gravité

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Pastille Mineure

|  |  |

Apparition

|  |  |

Scale 0.95 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Pastille Modérée

|  |  |

Apparition

|  |  |

Scale 0.95 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Pastille Majeure

|  |  |

Apparition

|  |  |

Scale 0.95 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Pastille En vigueur

|  |  |

Changement de statut

|  |  |

Scale 0.9 → 1

|  |  |

250 ms, back.out(1.2)

|  |  |

Immédiat




Pastille Brouillon

|  |  |

Changement de statut

|  |  |

Opacity 1 → 0

|  |  |

180 ms, power2.in

|  |  |

Immédiat

12.3. Icônes et chevrons

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Chevron catégorie

|  |  |

Clic

|  |  |

Rotation 0° → 180°

|  |  |

250 ms, power2.out

|  |  |

Immédiat




Icône Modifier

|  |  |

Mouseenter

|  |  |

Scale 1 → 1.08

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Icône Historique

|  |  |

Mouseenter

|  |  |

Scale 1 → 1.06

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Icône document

|  |  |

Mouseenter

|  |  |

Scale 1 → 1.05

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Icône publication

|  |  |

Clic

|  |  |

Rotation légère de 0° → 8° → 0°

|  |  |

250 ms, power2.out

|  |  |

Immédiat

12.4. Navigation latérale

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Élément actif Règlement

|  |  |

Chargement

|  |  |

Opacity 0.8 → 1

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Fond actif

|  |  |

Navigation

|  |  |

Opacity 0 → 1

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Icône active

|  |  |

Navigation

|  |  |

Scale 0.95 → 1

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Élément survolé

|  |  |

Mouseenter

|  |  |

Background transparent → fond discret

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Élément survolé

|  |  |

Mouseleave

|  |  |

Fond discret → transparent

|  |  |

150 ms, power2.out

|  |  |

Immédiat

Reduced motion : conserver les changements de fond et de couleur sans déplacement ni mise à l'échelle.

13. Architecture technique React + GSAP

Je recommande de séparer les animations par composants plutôt que de construire une timeline GSAP globale qui contrôlerait toute l'application.

13.1. Organisation des composants
Texte brut
ReglementPage
│
├── ReglementHeader
│   ├── Breadcrumb
│   ├── VersionTitle
│   ├── VersionStatus
│   └── HeaderActions
│
├── ReglementInfoBanner
│
├── ReglementContent
│   │
│   ├── RulesCategories
│   │   └── RuleCategory
│   │       ├── CategoryHeader
│   │       └── RulesTable
│   │           └── RuleRow
│   │               ├── SeverityBadge
│   │               └── ConsequenceBadge
│   │
│   └── ReglementSidebar
│       ├── DraftCard
│       └── VersionsCard
│
├── RuleEditorDrawer
├── PublishConfirmationDialog
├── VersionDetailsDrawer
├── ConfirmDeleteDialog
└── ToastContainer
13.2. Organisation des animations
Texte brut
animations/
│
├── reglement/
│   ├── page-entry.js
│   ├── category.js
│   ├── rule-row.js
│   ├── draft-card.js
│   ├── publication.js
│   ├── version-history.js
│   ├── skeleton.js
│   ├── empty-state.js
│   ├── toast.js
│   └── micro-interactions.js
│
└── shared/
    ├── easing.js
    ├── durations.js
    └── reduced-motion.js
13.3. Configuration centralisée
JavaScript
export const motionConfig = {
  duration: {
    fast: 0.15,
    normal: 0.25,
    medium: 0.35,
    slow: 0.45,
    max: 0.6,
  },

  easing: {
    standard: "power2.out",
    emphasized: "power3.out",
    exit: "power2.in",
    confirm: "back.out(1.2)",
  },

  stagger: {
    rules: 0.05,
    fields: 0.04,
    categories: 0.07,
  },
};
13.4. Gestion de prefers-reduced-motion
JavaScript
import { useReducedMotion } from "motion/react";

export function useMotionPreference() {
  const prefersReducedMotion = useReducedMotion();

  return {
    reduced: Boolean(prefersReducedMotion),

    duration(value) {
      return prefersReducedMotion
        ? 0
        : value;
    },
  };
}

Pour les composants animés avec GSAP, vérifier cette préférence avant de construire les timelines. Les interactions fonctionnelles doivent rester identiques.

14. Gestion des performances et des interactions

Sujet

|  |  |

Recommandation




Animations simultanées

|  |  |

Limiter les animations décoratives concurrentes




Grandes listes

|  |  |

Animer uniquement les lignes visibles




Dépliage

|  |  |

Utiliser une hauteur dynamique




Drag-and-drop

|  |  |

Utiliser une bibliothèque dédiée compatible React




Requêtes API

|  |  |

Déclencher immédiatement, indépendamment de GSAP




Publication

|  |  |

Utiliser l'état serveur comme source de vérité




Squelettes

|  |  |

Conserver les dimensions des éléments réels




Toasts

|  |  |

Utiliser un système centralisé




Nettoyage

|  |  |

Utiliser useGSAP() et gsap.context()




Accessibilité

|  |  |

Respecter prefers-reduced-motion




Clics

|  |  |

Ne jamais bloquer une interaction pendant une animation




Annulation

|  |  |

Interrompre proprement les animations précédentes

15. Chronologie globale des interactions

Voici la hiérarchie temporelle recommandée pour les principales interactions.

A. Chargement initial

0–150 ms

Contenu principal, fil d'Ariane et titre.

150–350 ms

Statut, boutons et bandeau.

350–600 ms

Catégories et carte Brouillon.

600–840 ms

Carte Versions et fin de l'orchestration.

B. Dépliage d'une catégorie

0 ms : clic et rotation du chevron.
0–250 ms : ouverture du conteneur.
80–350 ms : apparition progressive des lignes.

C. Modification d'une règle

0 ms : ouverture du panneau.
0–350 ms : apparition du panneau.
350–600 ms : apparition des champs et actions.
Au clic Enregistrer : requête immédiate.
À réception : mise à jour et toast.

D. Publication

0–250 ms : ouverture de confirmation.
Au clic : requête immédiate.
À réception : fermeture du dialogue.
100–350 ms : actualisation visuelle des statuts et de l'historique.
Toast : confirmation de publication.
16. Critères de validation avant livraison
L'entrée de la page est fluide et ne dépasse pas 900 ms.
Les cinq catégories peuvent être ouvertes indépendamment.
Les règles apparaissent progressivement.
Les pastilles de gravité respectent leur couleur.
Les modifications ne provoquent pas de déplacement brutal de la page.
L'ajout d'une règle actualise les compteurs.
La suppression est accompagnée d'une confirmation adaptée.
Le réordonnancement est fluide.
La publication demande une confirmation explicite.
Une publication réussie transforme le statut en « En vigueur ».
Une version publiée ne peut plus être modifiée.
L'historique est actualisé sans rechargement de page.
Les squelettes sont cohérents avec la structure réelle.
L'état « Aucune version publiée » est correctement animé.
Les toasts ne bloquent aucune interaction.
Les requêtes API ne dépendent jamais des animations.
Le mode prefers-reduced-motion est respecté.
Aucune animation ne crée de scroll horizontal.
Les animations fonctionnent avec React Strict Mode.
17. Recommandation finale

Pour SOON LEDGER, je recommande trois niveaux de Motion Design :

Motion structurel : transitions de page, dépliage des catégories, panneaux latéraux et dialogues.

Motion fonctionnel : ajout, modification, suppression, publication et historique.

Micro-motion : boutons, pastilles, icônes, survols et notifications.

La priorité doit toujours rester la compréhension de l'information et la rapidité d'exécution.

La règle fondamentale : l'utilisateur doit ressentir la fluidité de l'application, jamais avoir l'impression d'attendre une animation.