SPÉCIFICATION MOTION — SOON LEDGER
Écran 16 : Responsabilisation — Liste des dossiers
React + GSAP
Motion Design System
Desktop 1536 × 1024
Light Mode
1. Philosophie générale du mouvement

L'écran Responsabilisation doit transmettre trois sensations :

Clarté : les informations apparaissent progressivement, sans surcharge visuelle.

Maîtrise : chaque interaction donne un retour visuel immédiat.

Sérénité : les animations sont fluides, discrètes et professionnelles. Aucun mouvement agressif ou punitif.

Le motion design doit accompagner le travail du décideur, jamais le ralentir.

1.1. Règles fondamentales

Propriété

|  |  |

Spécification




Bibliothèque

|  |  |

GSAP 3




Framework

|  |  |

React




Animation principale

|  |  |

gsap.timeline()




Transitions d'état

|  |  |

gsap.to()




Réorganisation des listes

|  |  |

Flip




Détection des préférences

|  |  |

prefers-reduced-motion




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




Easing confirmation

|  |  |

back.out(1.3)




Easing disparition

|  |  |

power2.in




Propriétés privilégiées

|  |  |

opacity, y, x, scale, height, transform




Interdiction

|  |  |

Bloquer une action ou une requête pour attendre une animation

Règle absolue : les animations sont indépendantes des opérations métier. Un clic déclenche immédiatement l'action, même si l'animation précédente n'est pas terminée.

2. Séquence d'entrée orchestrée de la page

L'arrivée sur Responsabilisation doit être progressive. On ne doit pas afficher tous les éléments simultanément.

L'ordre d'apparition est le suivant :

Structure générale et barre latérale.

Barre supérieure.

En-tête de la page.

Onglets.

Recherche et filtres.

Tableau principal.

Carte Retards à examiner.

Carte Ce mois-ci.

Tableau des animations

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Conteneur principal

|  |  |

Montage de la page

|  |  |

Opacité 0 → 1

|  |  |

300 ms · power2.out

|  |  |

0 ms




Sidebar

|  |  |

Montage

|  |  |

x: -16, opacity: 0 → x: 0, opacity: 1

|  |  |

400 ms · power3.out

|  |  |

0 ms




Logo SOON LEDGER

|  |  |

Apparition sidebar

|  |  |

Opacity 0, scale 0.96 → opacity 1, scale 1

|  |  |

350 ms · power2.out

|  |  |

80 ms




Menu latéral

|  |  |

Apparition sidebar

|  |  |

x: -8, opacity 0 → x: 0, opacity 1

|  |  |

300 ms · power2.out

|  |  |

Cascade de 35 ms




Organisation Émetis

|  |  |

Apparition sidebar

|  |  |

y: 10, opacity 0 → y: 0, opacity 1

|  |  |

300 ms · power2.out

|  |  |

Après le menu




Barre supérieure

|  |  |

Montage

|  |  |

y: -10, opacity 0 → y: 0, opacity 1

|  |  |

350 ms · power3.out

|  |  |

80 ms




En-tête Responsabilisation

|  |  |

Barre supérieure visible

|  |  |

y: 14, opacity 0 → y: 0, opacity 1

|  |  |

400 ms · power3.out

|  |  |

130 ms




Bouton Constater un manquement

|  |  |

En-tête visible

|  |  |

y: 8, scale: 0.98, opacity: 0 → valeurs normales

|  |  |

350 ms · power2.out

|  |  |

180 ms




Onglets

|  |  |

En-tête visible

|  |  |

y: 12, opacity 0 → y: 0, opacity 1

|  |  |

350 ms · power2.out

|  |  |

220 ms




Recherche et filtre

|  |  |

Onglets visibles

|  |  |

y: 12, opacity 0 → y: 0, opacity 1

|  |  |

350 ms · power2.out

|  |  |

270 ms




Tableau

|  |  |

Filtres visibles

|  |  |

y: 14, opacity 0 → y: 0, opacity 1

|  |  |

450 ms · power3.out

|  |  |

320 ms




Carte Retards à examiner

|  |  |

Tableau visible

|  |  |

x: 14, opacity 0 → x: 0, opacity 1

|  |  |

450 ms · power3.out

|  |  |

350 ms




Carte Ce mois-ci

|  |  |

Première carte visible

|  |  |

y: 12, opacity 0 → y: 0, opacity 1

|  |  |

400 ms · power2.out

|  |  |

420 ms

Reduced motion : supprimer les déplacements, changements d'échelle et cascades. Afficher directement les éléments avec une transition d'opacité de 150 ms maximum, ou sans animation si la préférence demande une réduction stricte.

3. Onglets et compteurs

Les onglets sont :

À examiner (3)

En attente de justification (2)

Clos (14)

Tous

L'objectif est de donner une sensation de navigation fluide, sans faire perdre le repère visuel de l'onglet actif.

Tableau des animations

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Onglet au survol

|  |  |

Mouse enter

|  |  |

Fond transparent → fond bleu très léger

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Texte de l'onglet

|  |  |

Mouse enter

|  |  |

Couleur secondaire → bleu

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Indicateur actif

|  |  |

Changement d'onglet

|  |  |

Position et largeur actuelles → position et largeur de la nouvelle sélection

|  |  |

350 ms · power3.out

|  |  |

Immédiat




Texte actif

|  |  |

Changement d'onglet

|  |  |

Gris → bleu #2563EB

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Ancien compteur

|  |  |

Changement d'onglet

|  |  |

Scale 1 → 0.95 puis 1

|  |  |

200 ms · power2.out

|  |  |

Simultané




Nouveau compteur

|  |  |

Changement d'onglet

|  |  |

Scale 0.92, opacity 0.7 → scale 1, opacity 1

|  |  |

250 ms · back.out(1.2)

|  |  |

50 ms




Compteur modifié

|  |  |

Nouvelle donnée

|  |  |

Valeur précédente → nouvelle valeur

|  |  |

300 ms · power2.out

|  |  |

Dès réception des données




Contenu de l'onglet

|  |  |

Changement d'onglet

|  |  |

Opacity 0.7 → 1

|  |  |

200 ms · power2.out

|  |  |

Sans attendre la fin de l'indicateur

Comportement de l'indicateur glissant

L'indicateur bleu doit être un élément unique partagé entre les onglets.

Il ne doit pas être recréé à chaque changement de sélection.

Implémentation recommandée :

Utiliser useRef pour référencer l'indicateur.

Récupérer les dimensions de l'onglet sélectionné.

Animer x et width.

Utiliser gsap.quickTo() pour les changements rapides.

Recalculer la position lors d'un redimensionnement.

Reduced motion : déplacer instantanément l'indicateur et changer immédiatement les couleurs. Supprimer les effets de rebond des compteurs.

4. Recherche et filtre catégorie

La recherche et le filtre sont des outils de travail. Leur comportement doit être immédiat et prévisible.

Tableau des animations

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Champ de recherche

|  |  |

Focus

|  |  |

Bordure #E2E8F0 → #2563EB

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Focus du champ

|  |  |

Focus

|  |  |

Ombre inexistante → halo bleu discret

|  |  |

180 ms · power2.out

|  |  |

Simultané




Icône recherche

|  |  |

Focus

|  |  |

Gris → bleu

|  |  |

180 ms · power2.out

|  |  |

Simultané




Texte saisi

|  |  |

Saisie

|  |  |

Affichage normal avec curseur natif

|  |  |

Natif

|  |  |

Aucun




Icône effacer

|  |  |

Apparition du texte

|  |  |

Scale 0.8, opacity 0 → scale 1, opacity 1

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Résultats

|  |  |

Recherche validée

|  |  |

Opacity 0.7 → 1

|  |  |

200 ms · power2.out

|  |  |

Après actualisation des résultats




Ouverture du filtre

|  |  |

Clic

|  |  |

Opacity 0, y: -6, scale: 0.98 → opacity 1, y: 0, scale: 1

|  |  |

220 ms · power2.out

|  |  |

Immédiat




Options du filtre

|  |  |

Ouverture

|  |  |

y: -4, opacity 0 → y: 0, opacity 1

|  |  |

180 ms · power2.out

|  |  |

Cascade 25 ms




Option survolée

|  |  |

Mouse enter

|  |  |

Fond transparent → #EFF6FF

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Option sélectionnée

|  |  |

Clic

|  |  |

Fond blanc → bleu très léger

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Fermeture du filtre

|  |  |

Clic extérieur / Escape

|  |  |

Opacity 1, y: 0 → opacity 0, y: -4

|  |  |

150 ms · power2.in

|  |  |

Immédiat

Reduced motion : supprimer les déplacements et les changements d'échelle. Conserver les changements de couleur instantanés et les transitions de visibilité de 150 ms maximum.

Règle de performance

La recherche ne doit jamais attendre une animation.

Le fonctionnement recommandé :

Debounce de recherche indépendant de GSAP.

Annulation des requêtes précédentes si nécessaire.

Actualisation du tableau dès réception des données.

Aucun verrouillage du champ pendant le chargement.

5. Tableau principal et apparition des lignes

Le tableau est la zone de travail principale du décideur.

Les lignes doivent apparaître progressivement, avec un mouvement vertical très léger.

Tableau des animations

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




En-tête du tableau

|  |  |

Apparition du tableau

|  |  |

Opacity 0 → 1

|  |  |

250 ms · power2.out

|  |  |

Immédiat




Première ligne

|  |  |

Données disponibles

|  |  |

y: 10, opacity 0 → y: 0, opacity 1

|  |  |

350 ms · power2.out

|  |  |

50 ms




Deuxième ligne

|  |  |

Données disponibles

|  |  |

y: 10, opacity 0 → y: 0, opacity 1

|  |  |

350 ms · power2.out

|  |  |

90 ms




Troisième ligne

|  |  |

Données disponibles

|  |  |

y: 10, opacity 0 → y: 0, opacity 1

|  |  |

350 ms · power2.out

|  |  |

130 ms




Lignes suivantes

|  |  |

Données disponibles

|  |  |

Même animation

|  |  |

350 ms · power2.out

|  |  |

Cascade de 40 ms, plafonnée




Ligne au survol

|  |  |

Mouse enter

|  |  |

Fond blanc → #F8FAFC

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Ligne quittée

|  |  |

Mouse leave

|  |  |

Fond #F8FAFC → blanc

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Lien tâche

|  |  |

Mouse enter

|  |  |

Couleur bleue → bleu plus soutenu

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Menu contextuel

|  |  |

Clic sur trois points

|  |  |

Opacity 0, scale 0.96, y: 4 → valeurs normales

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Pagination

|  |  |

Changement de page

|  |  |

Opacity 0.7 → 1

|  |  |

200 ms · power2.out

|  |  |

Après réception des données

Pour éviter les animations trop longues sur de grands tableaux, limiter la cascade à 5 lignes visibles simultanément.

Réorganisation du tableau

Lorsqu'une ligne change de statut ou disparaît à la suite d'un traitement :

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Ligne traitée

|  |  |

Confirmation de l'action

|  |  |

Opacity 1, scale 1 → opacity 0, scale 0.98

|  |  |

200 ms · power2.in

|  |  |

Immédiat




Lignes restantes

|  |  |

Suppression de la ligne

|  |  |

Anciennes positions → nouvelles positions

|  |  |

350 ms · power2.out

|  |  |

Flip après retrait




Pagination

|  |  |

Actualisation des résultats

|  |  |

Opacity 0.8 → 1

|  |  |

200 ms · power2.out

|  |  |

Après actualisation

Reduced motion : afficher les lignes sans déplacement. Au survol, utiliser uniquement un changement de fond. Pour les suppressions, faire disparaître la ligne avec une transition d'opacité de 150 ms maximum et réorganiser immédiatement les autres lignes.

6. Pastilles de statut et échéances de justification

Cette partie est particulièrement importante : les informations temporelles doivent être compréhensibles immédiatement.

Les statuts sont :

En attente de justification.

À examiner.

Décidé.

Classé.

Les échéances utilisent une couleur ambre lorsque le délai restant est inférieur à 24 heures.

Tableau des animations

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Pastille de statut

|  |  |

Affichage initial

|  |  |

Opacity 0, scale 0.94 → opacity 1, scale 1

|  |  |

250 ms · power2.out

|  |  |

Avec la ligne




Statut modifié

|  |  |

Nouvelle décision

|  |  |

Ancienne couleur → nouvelle couleur

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Nouvelle pastille

|  |  |

Changement de statut

|  |  |

Scale 0.92, opacity 0 → scale 1, opacity 1

|  |  |

250 ms · back.out(1.2)

|  |  |

Simultané




Échéance normale

|  |  |

Affichage

|  |  |

Opacity 0 → 1

|  |  |

200 ms · power2.out

|  |  |

Avec la ligne




Échéance sous 24 h

|  |  |

Temps restant inférieur à 24 h

|  |  |

Fond neutre → #FFFBEB ; texte → #B45309

|  |  |

250 ms · power2.out

|  |  |

Dès détection de la condition




Échéance dépassée

|  |  |

Date limite atteinte

|  |  |

Fond ambre → gris ; texte → gris

|  |  |

250 ms · power2.out

|  |  |

Dès actualisation de l'état




Icône horloge

|  |  |

Affichage échéance ambre

|  |  |

Opacity 0 → 1

|  |  |

180 ms · power2.out

|  |  |

Simultané




Mise à jour du délai

|  |  |

Nouvelle valeur reçue

|  |  |

Ancienne valeur → nouvelle valeur

|  |  |

200 ms · power2.out

|  |  |

Dès réception

Règles de couleur

Situation

|  |  |

Fond

|  |  |

Texte




Délai normal

|  |  |

#F1F5F9

|  |  |

#475569




Moins de 24 h

|  |  |

#FFFBEB

|  |  |

#B45309




Délai passé

|  |  |

#E2E8F0

|  |  |

#475569




En attente de justification

|  |  |

#DBEAFE

|  |  |

#1D4ED8




À examiner

|  |  |

#FEF3C7

|  |  |

#92400E




Décidé

|  |  |

#D1FAE5

|  |  |

#065F46




Classé

|  |  |

#E2E8F0

|  |  |

#475569

Important : aucune animation de clignotement, aucune pulsation permanente et aucune alerte rouge.

Le passage sous 24 heures est une règle métier calculée à partir de l'heure réelle. Il ne doit pas dépendre d'une animation ou d'un compteur visuel.

Reduced motion : changement instantané des couleurs et du texte, sans rebond ni transition de position.

7. Carte « Retards à examiner »

Cette carte présente les suggestions automatiques de retards.

Chaque suggestion contient :

La tâche concernée.

La personne concernée.

Le retard constaté.

La règle proposée.

Le bouton Ouvrir un dossier.

La carte doit donner une impression de liste dynamique et intelligente, mais rester sobre.

7.1. Apparition de la carte

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Conteneur de la carte

|  |  |

Chargement de la page

|  |  |

x: 14, opacity 0 → x: 0, opacity 1

|  |  |

450 ms · power3.out

|  |  |

Séquence principale




Titre Retards à examiner

|  |  |

Carte visible

|  |  |

y: 6, opacity 0 → y: 0, opacity 1

|  |  |

300 ms · power2.out

|  |  |

60 ms




Sous-titre

|  |  |

Titre visible

|  |  |

y: 4, opacity 0 → y: 0, opacity 1

|  |  |

250 ms · power2.out

|  |  |

90 ms




Séparateur

|  |  |

Sous-titre visible

|  |  |

ScaleX 0 → ScaleX 1

|  |  |

250 ms · power2.out

|  |  |

120 ms

7.2. Apparition des suggestions

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Première suggestion

|  |  |

Données disponibles

|  |  |

y: 8, opacity 0 → y: 0, opacity 1

|  |  |

300 ms · power2.out

|  |  |

150 ms




Icône de tâche

|  |  |

Apparition suggestion

|  |  |

Scale 0.9, opacity 0 → scale 1, opacity 1

|  |  |

250 ms · power2.out

|  |  |

30 ms




Nom de la tâche

|  |  |

Apparition suggestion

|  |  |

y: 4, opacity 0 → y: 0, opacity 1

|  |  |

250 ms · power2.out

|  |  |

50 ms




Personne concernée

|  |  |

Nom visible

|  |  |

Opacity 0 → 1

|  |  |

200 ms · power2.out

|  |  |

80 ms




Badge retard

|  |  |

Personne visible

|  |  |

Scale 0.94 → 1

|  |  |

250 ms · power2.out

|  |  |

100 ms




Règle proposée

|  |  |

Badge visible

|  |  |

Opacity 0 → 1

|  |  |

250 ms · power2.out

|  |  |

120 ms




Deuxième suggestion

|  |  |

Première suggestion

|  |  |

y: 8, opacity 0 → y: 0, opacity 1

|  |  |

300 ms · power2.out

|  |  |

190 ms




Troisième suggestion

|  |  |

Deuxième suggestion

|  |  |

y: 8, opacity 0 → y: 0, opacity 1

|  |  |

300 ms · power2.out

|  |  |

230 ms

7.3. Bouton « Ouvrir un dossier »

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Bouton

|  |  |

Mouse enter

|  |  |

Fond blanc → #EFF6FF

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Bordure

|  |  |

Mouse enter

|  |  |

#CBD5E1 → #93C5FD

|  |  |

180 ms · power2.out

|  |  |

Simultané




Texte

|  |  |

Mouse enter

|  |  |

Couleur navy → #1D4ED8

|  |  |

180 ms · power2.out

|  |  |

Simultané




Bouton

|  |  |

Mouse leave

|  |  |

Fond bleu léger → blanc

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Bouton

|  |  |

Mouse down

|  |  |

Scale 1 → 0.97

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Bouton

|  |  |

Mouse up

|  |  |

Scale 0.97 → 1

|  |  |

200 ms · back.out(1.2)

|  |  |

Immédiat




Navigation vers création

|  |  |

Clic

|  |  |

État visuel normal → feedback de clic

|  |  |

150 ms · power2.out

|  |  |

Action immédiate

Le clic doit ouvrir le formulaire de création du dossier avec les informations de la suggestion préremplies.

Il ne doit pas créer automatiquement un dossier. Le décideur doit toujours effectuer son propre constat.

7.4. Disparition d'une suggestion traitée et réorganisation Flip

C'est une interaction importante de cet écran.

Lorsqu'une suggestion est traitée, elle disparaît de la liste et les suggestions restantes remontent naturellement.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Suggestion traitée

|  |  |

Action confirmée

|  |  |

Opacity 1, scale 1 → opacity 0, scale 0.97

|  |  |

200 ms · power2.in

|  |  |

Immédiat




Contenu interne

|  |  |

Action confirmée

|  |  |

Opacity 1 → 0

|  |  |

180 ms · power2.in

|  |  |

Simultané




Conteneur de suggestion

|  |  |

Fin disparition

|  |  |

Hauteur actuelle → 0

|  |  |

250 ms · power2.inOut

|  |  |

Après disparition




Suggestions restantes

|  |  |

Suppression

|  |  |

Anciennes positions → nouvelles positions

|  |  |

350 ms · power3.out

|  |  |

Flip




Séparateurs

|  |  |

Réorganisation

|  |  |

Anciennes positions → nouvelles positions

|  |  |

300 ms · power2.out

|  |  |

Simultané




État sans suggestion

|  |  |

Liste vide

|  |  |

Opacity 0, y: 6 → opacity 1, y: 0

|  |  |

300 ms · power2.out

|  |  |

Après réorganisation

Implémentation : GSAP Flip

Utiliser Flip.getState() avant la modification de la liste, puis Flip.from() après le rendu React.

L'ordre technique :

Capturer l'état visuel des suggestions.

Mettre à jour immédiatement l'état React.

React retire la suggestion.

Récupérer les nouvelles positions.

Lancer Flip sur les éléments restants.

La mise à jour métier ne doit pas attendre Flip.

Reduced motion : retirer immédiatement la suggestion, sans animation de hauteur ni Flip. Les suggestions restantes reprennent immédiatement leur place.

8. Carte « Ce mois-ci » et compteurs animés

Cette carte présente trois indicateurs :

Dossiers ouverts : 5.

Avertissements : 2.

Aucune suite : 3.

Les compteurs doivent donner une sensation de tableau de bord vivant, sans devenir une distraction.

Tableau des animations

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Carte globale

|  |  |

Chargement

|  |  |

y: 12, opacity 0 → y: 0, opacity 1

|  |  |

400 ms · power2.out

|  |  |

420 ms




Titre Ce mois-ci

|  |  |

Carte visible

|  |  |

y: 6, opacity 0 → y: 0, opacity 1

|  |  |

250 ms · power2.out

|  |  |

50 ms




Première tuile

|  |  |

Carte visible

|  |  |

y: 8, opacity 0 → y: 0, opacity 1

|  |  |

300 ms · power2.out

|  |  |

100 ms




Deuxième tuile

|  |  |

Première tuile

|  |  |

y: 8, opacity 0 → y: 0, opacity 1

|  |  |

300 ms · power2.out

|  |  |

140 ms




Troisième tuile

|  |  |

Deuxième tuile

|  |  |

y: 8, opacity 0 → y: 0, opacity 1

|  |  |

300 ms · power2.out

|  |  |

180 ms




Icône de tuile

|  |  |

Apparition tuile

|  |  |

Scale 0.9 → 1

|  |  |

250 ms · power2.out

|  |  |

30 ms




Compteur

|  |  |

Tuile visible

|  |  |

0 → valeur réelle

|  |  |

500 ms · power2.out

|  |  |

80 ms




Libellé

|  |  |

Compteur visible

|  |  |

Opacity 0 → 1

|  |  |

250 ms · power2.out

|  |  |

120 ms




Compteur actualisé

|  |  |

Nouvelle donnée

|  |  |

Ancienne valeur → nouvelle valeur

|  |  |

350 ms · power2.out

|  |  |

Immédiat

Animation numérique

Utiliser gsap.utils.interpolate() ou un compteur animé piloté par gsap.to().

Exemple :

JavaScript
const counter = { value: 0 };

gsap.to(counter, {
  value: 5,
  duration: 0.5,
  ease: "power2.out",
  onUpdate: () => {
    element.textContent = Math.round(counter.value);
  },
});

Pour les nombres entiers, utiliser Math.round().

Important : ne pas remettre systématiquement les compteurs à zéro lors d'un changement d'onglet. Conserver la valeur précédente et animer vers la nouvelle valeur lorsque celle-ci change réellement.

Reduced motion : afficher directement les valeurs réelles, sans interpolation numérique.

9. État vide

L'état vide doit apparaître lorsqu'aucun dossier ne correspond à l'onglet sélectionné ou aux critères de recherche.

Il doit être informatif, jamais culpabilisant.

Exemple de contenu :

Titre : « Aucun dossier à afficher »

Description : « Aucun dossier ne correspond à vos critères actuels. »

Action secondaire : « Réinitialiser les filtres »

Tableau des animations

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Zone vide

|  |  |

Résultat vide

|  |  |

Opacity 0, y: 8 → opacity 1, y: 0

|  |  |

350 ms · power2.out

|  |  |

Dès réception des résultats




Icône

|  |  |

Zone visible

|  |  |

Scale 0.9, opacity 0 → scale 1, opacity 1

|  |  |

250 ms · power2.out

|  |  |

50 ms




Titre

|  |  |

Icône visible

|  |  |

y: 5, opacity 0 → y: 0, opacity 1

|  |  |

250 ms · power2.out

|  |  |

80 ms




Description

|  |  |

Titre visible

|  |  |

Opacity 0 → 1

|  |  |

250 ms · power2.out

|  |  |

120 ms




Bouton réinitialiser

|  |  |

Description visible

|  |  |

y: 4, opacity 0 → y: 0, opacity 1

|  |  |

250 ms · power2.out

|  |  |

150 ms




Bouton survolé

|  |  |

Mouse enter

|  |  |

Fond neutre → bleu léger

|  |  |

180 ms · power2.out

|  |  |

Immédiat

Reduced motion : apparition instantanée ou simple transition d'opacité de 150 ms. Aucun déplacement.

10. Squelettes de chargement

Les squelettes sont utilisés pendant le chargement initial ou l'actualisation des données.

Ils doivent conserver les dimensions réelles des éléments afin d'éviter les déplacements de mise en page (layout shift).

Tableau des animations

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Squelette tableau

|  |  |

Chargement initial

|  |  |

Opacity 0 → 1

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Cellules

|  |  |

Chargement

|  |  |

Fond #F1F5F9 → fond #E2E8F0 → fond #F1F5F9

|  |  |

600 ms · power2.inOut

|  |  |

Cycle continu




Avatar

|  |  |

Chargement

|  |  |

Cercle gris fixe → avatar réel

|  |  |

200 ms · power2.out

|  |  |

À réception




Squelette suggestions

|  |  |

Chargement

|  |  |

Opacity 0 → 1

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Squelette compteur

|  |  |

Chargement

|  |  |

Bloc neutre → valeur réelle

|  |  |

250 ms · power2.out

|  |  |

À réception




Remplacement du squelette

|  |  |

Données disponibles

|  |  |

Opacity 1 → 0

|  |  |

150 ms · power2.in

|  |  |

Immédiat




Contenu réel

|  |  |

Données disponibles

|  |  |

Opacity 0 → 1

|  |  |

250 ms · power2.out

|  |  |

Sans attente supplémentaire

Recommandations

Conserver exactement les dimensions des lignes.

Ne jamais afficher une page blanche pendant une requête.

Utiliser des formes neutres, sans effets lumineux excessifs.

Éviter de faire clignoter les squelettes.

Conserver les anciennes données pendant une actualisation en arrière-plan, lorsque cela est pertinent.

Reduced motion : supprimer le shimmer continu. Afficher un squelette statique avec une couleur de fond uniforme. Remplacer les squelettes par les données dès leur réception.

11. Retours d'action — Toasts

Les notifications doivent confirmer les actions réalisées sans interrompre l'utilisateur.

Exemples :

« Dossier créé avec succès. »

« Justification enregistrée. »

« Décision enregistrée. »

« Dossier classé. »

« Les modifications ont été enregistrées. »

« Une erreur est survenue. Veuillez réessayer. »

Tableau des animations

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

Action réussie

|  |  |

y: -12, opacity 0, scale 0.98 → y: 0, opacity 1, scale 1

|  |  |

300 ms · power3.out

|  |  |

Immédiat après confirmation




Icône de confirmation

|  |  |

Toast visible

|  |  |

Scale 0.8 → 1

|  |  |

250 ms · back.out(1.3)

|  |  |

50 ms




Texte du toast

|  |  |

Toast visible

|  |  |

Opacity 0 → 1

|  |  |

200 ms · power2.out

|  |  |

60 ms




Barre de progression

|  |  |

Toast visible

|  |  |

ScaleX 1 → 0

|  |  |

Durée de vie configurable

|  |  |

En parallèle




Toast

|  |  |

Expiration

|  |  |

y: 0, opacity 1 → y: -8, opacity 0

|  |  |

200 ms · power2.in

|  |  |

Après durée de vie




Toast erreur

|  |  |

Erreur confirmée

|  |  |

y: -8, opacity 0 → y: 0, opacity 1

|  |  |

300 ms · power3.out

|  |  |

Immédiat




Toast empilé

|  |  |

Nouveau toast

|  |  |

Position actuelle → nouvelle position

|  |  |

250 ms · power2.out

|  |  |

Flip ou translation

Durées de vie conseillées

Type

|  |  |

Durée d'affichage




Confirmation simple

|  |  |

3 000 ms




Enregistrement

|  |  |

3 500 ms




Action importante

|  |  |

4 000 ms




Erreur récupérable

|  |  |

5 000 ms

La durée de vie d'un toast est indépendante de la durée de son animation.

Reduced motion : affichage et disparition par simple changement d'opacité de 150 ms maximum. Ne pas supprimer les informations utiles à l'accessibilité.

12. Micro-interactions générales

Cette partie concerne les petits détails qui rendent l'application agréable au quotidien.

Tableau des animations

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

Mouse enter

|  |  |

Bleu #2563EB → #1D4ED8

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Bouton primaire

|  |  |

Mouse down

|  |  |

Scale 1 → 0.98

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Bouton primaire

|  |  |

Mouse up

|  |  |

Scale 0.98 → 1

|  |  |

180 ms · back.out(1.2)

|  |  |

Immédiat




Icône +

|  |  |

Mouse enter

|  |  |

Rotation 0° → 90°

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Icône +

|  |  |

Mouse leave

|  |  |

Rotation 90° → 0°

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Menu latéral

|  |  |

Mouse enter

|  |  |

Fond transparent → fond navy légèrement plus clair

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Menu actif

|  |  |

Changement de page

|  |  |

Fond navy → bleu #1D4ED8

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Icône latérale

|  |  |

Mouse enter

|  |  |

Scale 1 → 1.08

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Avatar

|  |  |

Mouse enter

|  |  |

Scale 1 → 1.04

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Icône notification

|  |  |

Clic

|  |  |

Rotation 0° → -12° → 0°

|  |  |

300 ms · power2.out

|  |  |

Immédiat




Menu trois points

|  |  |

Clic

|  |  |

Scale 0.96, opacity 0 → scale 1, opacity 1

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Pagination

|  |  |

Mouse enter

|  |  |

Fond transparent → #EFF6FF

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Pagination active

|  |  |

Changement de page

|  |  |

Scale 0.95 → 1

|  |  |

200 ms · back.out(1.2)

|  |  |

Immédiat




Checkbox

|  |  |

Clic

|  |  |

Scale 0.85 → 1

|  |  |

200 ms · back.out(1.3)

|  |  |

Immédiat




Tooltip

|  |  |

Apparition

|  |  |

y: 4, opacity 0 → y: 0, opacity 1

|  |  |

180 ms · power2.out

|  |  |

Après 300 ms de survol




Tooltip

|  |  |

Disparition

|  |  |

Opacity 1 → 0

|  |  |

150 ms · power2.in

|  |  |

Immédiat




Focus clavier

|  |  |

Focus

|  |  |

Contour transparent → contour bleu visible

|  |  |

150 ms · power2.out

|  |  |

Immédiat

Reduced motion : supprimer les rotations, déplacements et changements d'échelle. Conserver les changements de couleur et les indicateurs de focus. Les tooltips doivent apparaître sans délai excessif.

13. Architecture technique React + GSAP

Je recommande de séparer clairement les animations de présentation, les données métier et les interactions.

13.1. Organisation des composants
Texte brut
ResponsabilisationPage/
│
├── ResponsabilisationPage.jsx
│
├── components/
│   ├── ResponsibilityHeader.jsx
│   ├── ResponsibilityTabs.jsx
│   ├── ResponsibilityFilters.jsx
│   ├── ResponsibilityTable.jsx
│   ├── ResponsibilityRow.jsx
│   ├── StatusBadge.jsx
│   ├── JustificationDeadline.jsx
│   ├── DelaySuggestionsCard.jsx
│   ├── DelaySuggestionItem.jsx
│   ├── MonthlySummaryCard.jsx
│   ├── AnimatedCounter.jsx
│   ├── EmptyState.jsx
│   ├── TableSkeleton.jsx
│   └── ToastContainer.jsx
│
├── hooks/
│   ├── usePageEntrance.js
│   ├── useReducedMotion.js
│   ├── useAnimatedCounter.js
│   ├── useGsapFlip.js
│   └── useAnimatedIndicator.js
│
└── animations/
    ├── motion.config.js
    ├── entrance.animations.js
    ├── interaction.animations.js
    ├── list.animations.js
    └── toast.animations.js
13.2. Configuration centrale

Tous les paramètres doivent être centralisés.

JavaScript
// animations/motion.config.js

export const MOTION = {
  duration: {
    fast: 0.15,
    normal: 0.25,
    medium: 0.35,
    slow: 0.45,
    emphasis: 0.6,
  },

  ease: {
    standard: "power2.out",
    entrance: "power3.out",
    exit: "power2.in",
    confirmation: "back.out(1.2)",
    smooth: "power2.inOut",
  },

  stagger: {
    menu: 0.035,
    table: 0.04,
    suggestions: 0.04,
  },

  reducedMotion: {
    duration: 0.15,
    stagger: 0,
    translate: false,
    scale: false,
    flip: false,
    counters: false,
  },
};
13.3. Gestion de prefers-reduced-motion

Utiliser gsap.matchMedia() pour gérer les préférences du système.

JavaScript
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";

export function usePageEntrance(containerRef) {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        reduce: "(prefers-reduced-motion: reduce)",
        normal: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { reduce } = context.conditions;

        if (reduce) {
          gsap.set(containerRef.current, {
            opacity: 1,
            clearProps: "transform",
          });

          return;
        }

        const tl = gsap.timeline();

        tl.from(".page-header", {
          y: 14,
          opacity: 0,
          duration: 0.4,
          ease: "power3.out",
        })
          .from(
            ".page-tabs",
            {
              y: 12,
              opacity: 0,
              duration: 0.35,
              ease: "power2.out",
            },
            "-=0.2"
          )
          .from(
            ".page-filters",
            {
              y: 12,
              opacity: 0,
              duration: 0.35,
              ease: "power2.out",
            },
            "-=0.15"
          )
          .from(
            ".page-content",
            {
              y: 10,
              opacity: 0,
              duration: 0.4,
              ease: "power3.out",
            },
            "-=0.1"
          );
      }
    );

    return () => mm.revert();
  }, { scope: containerRef });
}

Ce hook nécessite @gsap/react et un enregistrement préalable des plugins utilisés.

13.4. Utilisation de GSAP Flip
JavaScript
import { Flip } from "gsap/Flip";
import { gsap } from "gsap";

gsap.registerPlugin(Flip);

function animateListUpdate(container) {
  const items = container.querySelectorAll(
    "[data-suggestion-id]"
  );

  const state = Flip.getState(items);

  // La mise à jour React intervient ici.
  // React retire ou déplace les éléments.

  requestAnimationFrame(() => {
    Flip.from(state, {
      duration: 0.35,
      ease: "power3.out",
      absolute: false,
      nested: true,
    });
  });
}

En production, cette logique doit être intégrée dans un hook utilisant useLayoutEffect ou useGSAP, avec une coordination explicite après le commit React. Il faut éviter de capturer des positions après la modification du DOM.

13.5. Nettoyage des animations

Chaque animation doit avoir un cycle de vie propre :

Utiliser useGSAP() pour les animations liées aux composants.

Nettoyer les timelines lors du démontage.

Utiliser contextSafe() pour les callbacks qui créent des animations.

Éviter les animations dupliquées lors des rendus React.

Ne jamais laisser une animation modifier un composant déjà démonté.

14. Règles de performance et de fluidité

Sujet

|  |  |

Règle d'implémentation




FPS

|  |  |

Viser 60 FPS




Transformations

|  |  |

Privilégier translate, scale et opacity




Layout

|  |  |

Éviter les animations coûteuses de dimensions




Tableaux

|  |  |

Limiter les cascades aux lignes visibles




GSAP

|  |  |

Une timeline par séquence cohérente




Flip

|  |  |

Uniquement lors de véritables réorganisations




Compteurs

|  |  |

Un seul tween par compteur




Événements

|  |  |

Nettoyer les listeners




Requêtes API

|  |  |

Ne jamais dépendre des animations




Recherche

|  |  |

Debounce indépendant du motion




Chargement

|  |  |

Afficher les squelettes immédiatement




Navigation

|  |  |

Ne pas bloquer le changement de page




Accessibilité

|  |  |

Respecter prefers-reduced-motion




Mobile

|  |  |

Réduire les cascades et déplacements

15. Checklist de validation QA

Avant de considérer l'écran comme terminé, les points suivants doivent être validés.

Validation de l'écran

0/22 validés
La page apparaît dans un ordre cohérent.
La sidebar ne provoque aucun déplacement du contenu.
L'indicateur des onglets glisse correctement.
Les compteurs affichent toujours les bonnes valeurs.
La recherche fonctionne sans attendre les animations.
Le filtre catégorie s'ouvre et se ferme correctement.
Les lignes du tableau apparaissent sans décalage.
Les pastilles changent correctement de couleur.
Le passage sous 24 h déclenche le style ambre.
Un délai dépassé devient gris.
Les suggestions apparaissent progressivement.
Ouvrir un dossier ne crée pas automatiquement un dossier.
Une suggestion traitée disparaît correctement.
Flip réorganise les suggestions restantes sans saut visuel.
Les compteurs mensuels s'animent correctement.
L'état vide est correctement présenté.
Les squelettes conservent les dimensions du tableau.
Les toasts apparaissent et disparaissent correctement.
Les animations sont nettoyées au démontage.
Toutes les animations respectent prefers-reduced-motion.
Aucune animation ne bloque une action ou une requête.
Aucune couleur rouge n'est utilisée pour signaler un retard.
Réinitialiser
16. Résultat attendu

L'écran Responsabilisation doit donner l'impression d'un logiciel professionnel, vivant et maîtrisé.

Les mouvements doivent être perceptibles sans attirer inutilement l'attention.

Les priorités sont :

Une entrée de page orchestrée et élégante.

Une navigation par onglets fluide.

Un tableau vivant, lisible et réactif.

Des échéances compréhensibles grâce aux couleurs et aux états.

Des suggestions automatiques qui se réorganisent naturellement.

Des indicateurs financiers et statistiques animés.

Des retours d'action immédiats.

Une accessibilité complète, notamment avec prefers-reduced-motion.

Décision d'architecture : GSAP doit être le moteur des animations complexes et orchestrées. React reste responsable de l'état métier, des données et des interactions. Aucun état métier ne doit être piloté exclusivement par GSAP.

C'est cette séparation qui permettra à SOON LEDGER de conserver une interface fluide, fiable et maintenable à mesure que ses modules évolueront.