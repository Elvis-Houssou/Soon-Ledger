# Spécification motion — 21 Finance (synthèse du mois)

> Générée par ChatGPT le 4 déc. 2026, à partir de la maquette 21_finance.png.

SPÉCIFICATION MOTION — SOON LEDGER
Écran Finance · Novembre 2026 · Vue Décideur
GSAP
Desktop 1536 × 1024
Light mode
Motion UI
1. Direction artistique et principes d'animation

L'écran Finance doit transmettre trois sensations :

Maîtrise : les montants, les calculs et les répartitions apparaissent avec précision.

Fluidité : les changements de données et de vues sont accompagnés de transitions douces.

Fiabilité : chaque action produit un retour visuel clair, sans animation excessive ni ambiguïté.

Paramètres globaux

Paramètre

	

Valeur recommandée




Bibliothèque

	

GSAP 3




Easing principal

	

power2.out




Easing secondaire

	

power3.out




Easing d'entrée

	

power2.out




Easing de sortie

	

power2.in




Easing ressort

	

back.out(1.4)




Durée minimale

	

150 ms




Durée standard

	

250–350 ms




Durée complexe

	

400–600 ms




Déplacement standard

	

8–20 px




Scale d'apparition

	

0.97 → 1




Opacité d'apparition

	

0 → 1

Règle fondamentale : aucune animation ne doit bloquer une interaction. Les boutons, sélecteurs et commandes restent utilisables même lorsqu'une animation est en cours.

Pour toutes les animations, respecter prefers-reduced-motion: reduce. Dans ce mode, supprimer les déplacements, les rotations, les effets de ressort et les animations de chiffres. Privilégier des changements d'opacité très courts ou des changements immédiats.

2. Séquence d'entrée orchestrée

Au premier affichage de la page Finance, l'ensemble de l'interface doit apparaître progressivement. L'objectif est de guider naturellement le regard : structure, contexte, indicateurs, données, puis calculs.

Tableau — Timeline principale

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Fond principal

	

Montage de la page

	

Opacité 0 → 1

	

300 ms · power2.out

	

0 ms




Sidebar

	

Montage de la page

	

x: -16px, opacity: 0 → x: 0, opacity: 1

	

400 ms · power3.out

	

0 ms




Logo SOON LEDGER

	

Apparition sidebar

	

opacity: 0, scale: 0.96 → 1

	

250 ms · power2.out

	

100 ms




Navigation

	

Apparition sidebar

	

Chaque entrée : y: 8px, opacity: 0 → y: 0, opacity: 1

	

250 ms · power2.out

	

Stagger 35 ms




Barre supérieure

	

Montage de la page

	

y: -12px, opacity: 0 → 0, 1

	

350 ms · power2.out

	

80 ms




Organisation Émetis

	

Apparition barre supérieure

	

opacity: 0, x: -8px → 1, 0

	

250 ms · power2.out

	

150 ms




Profil Kofi Mensah

	

Apparition barre supérieure

	

x: 10px, opacity: 0 → 0, 1

	

300 ms · power2.out

	

180 ms




Fil d'Ariane Finance

	

Montage du contenu

	

y: 8px, opacity: 0 → 0, 1

	

200 ms · power2.out

	

150 ms




Titre Finance

	

Après fil d'Ariane

	

y: 12px, opacity: 0 → 0, 1

	

350 ms · power3.out

	

200 ms




Sous-titre

	

Après titre

	

y: 8px, opacity: 0 → 0, 1

	

250 ms · power2.out

	

250 ms




Sélecteur de mois

	

Apparition en-tête

	

y: 10px, opacity: 0 → 0, 1

	

300 ms · power2.out

	

250 ms




Pastille Mois clôturable

	

Apparition en-tête

	

scale: 0.92, opacity: 0 → 1, 1

	

250 ms · back.out(1.4)

	

300 ms




Bouton Clôturer novembre

	

Apparition en-tête

	

y: 8px, opacity: 0 → 0, 1

	

300 ms · power2.out

	

320 ms




Cartes indicateurs

	

En-tête terminé

	

y: 16px, opacity: 0, scale: 0.98 → 0, 1, 1

	

350 ms · power3.out

	

Stagger 65 ms




Chiffres des indicateurs

	

Carte visible

	

Valeur initiale 0 → valeur finale

	

500 ms · power2.out

	

À l'apparition de chaque carte




Tableau financier

	

Après indicateurs

	

y: 14px, opacity: 0 → 0, 1

	

350 ms · power2.out

	

450 ms




Lignes du tableau

	

Tableau visible

	

y: 8px, opacity: 0 → 0, 1

	

250 ms · power2.out

	

Stagger 45 ms




Carte Répartition

	

Tableau visible

	

x: 12px, opacity: 0 → 0, 1

	

350 ms · power2.out

	

520 ms




Carte Calcul

	

Répartition visible

	

y: 12px, opacity: 0 → 0, 1

	

350 ms · power2.out

	

600 ms




Bandeau inférieur

	

Toutes les cartes visibles

	

y: 8px, opacity: 0 → 0, 1

	

300 ms · power2.out

	

650 ms

Résultat attendu : une entrée orchestrée d'environ 1,3 seconde. Les éléments apparaissent par groupes, sans attendre la fin de toutes les animations pour devenir interactifs.

Alternative prefers-reduced-motion : affichage immédiat de tous les éléments, avec une éventuelle transition d'opacité de 100 ms.

3. Sidebar et navigation

La sidebar est persistante. Elle ne doit pas se réanimer à chaque interaction interne à Finance.

Tableau — Navigation

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Entrée inactive

	

Survol

	

Fond transparent → fond navy légèrement éclairci

	

180 ms · power2.out

	

Immédiat

	

Fond instantané




Texte de navigation

	

Survol

	

Couleur secondaire → blanc

	

180 ms · power2.out

	

Simultané au fond

	

Changement immédiat




Icône

	

Survol

	

Opacité 0.75 → 1

	

180 ms · power2.out

	

Simultané

	

Changement immédiat




Entrée active Finance

	

Navigation vers Finance

	

Fond bleu transparent → bleu #2563EB

	

250 ms · power2.out

	

Immédiat

	

Changement immédiat




Indicateur actif

	

Changement de rubrique

	

Opacité 0 → 1 et scaleY 0 → 1

	

250 ms · power2.out

	

Simultané

	

Affichage immédiat




Clic navigation

	

Clic

	

État pressé scale 1 → 0.98 → 1

	

150 ms · power2.out

	

Immédiat

	

Aucun scale




Changement de rubrique

	

Navigation

	

Contenu sortant en fondu puis nouveau contenu entrant

	

250–350 ms · power2.inOut

	

Sortie et entrée coordonnées

	

Remplacement immédiat

Le déplacement de l'indicateur actif doit suivre la rubrique sélectionnée plutôt que disparaître et réapparaître brutalement.

4. En-tête et sélecteur de mois

L'en-tête contient les informations essentielles : le mois affiché, son statut et l'action de clôture.

Tableau — En-tête

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Titre Finance

	

Apparition de la page

	

y: 12px, opacity 0 → 0, 1

	

350 ms · power2.out

	

Après fil d'Ariane

	

Opacité 100 ms




Sous-titre

	

Apparition du titre

	

y: 6px, opacity 0 → 0, 1

	

250 ms · power2.out

	

+80 ms

	

Affichage immédiat




Sélecteur de mois

	

Survol

	

Bordure #E2E8F0 → bleu clair

	

180 ms · power2.out

	

Immédiat

	

Bordure instantanée




Flèche précédente

	

Survol

	

Couleur secondaire → bleu, scale 1 → 1.08

	

180 ms · power2.out

	

Immédiat

	

Couleur uniquement




Flèche suivante

	

Survol

	

Couleur secondaire → bleu, scale 1 → 1.08

	

180 ms · power2.out

	

Immédiat

	

Couleur uniquement




Bouton de mois

	

Clic

	

scale 1 → 0.98 → 1

	

150 ms · power2.out

	

Immédiat

	

Aucun scale




Pastille Mois clôturable

	

Apparition

	

scale 0.94 → 1, opacity 0 → 1

	

250 ms · back.out(1.2)

	

Avec l'en-tête

	

Affichage immédiat




Pastille Mois clôturable

	

Survol

	

Fond vert légèrement plus prononcé

	

180 ms · power2.out

	

Immédiat

	

Changement instantané

5. Changement de mois — Transition principale

C'est une interaction particulièrement importante.

Lorsqu'un utilisateur passe de novembre à décembre, le contenu financier doit glisser dans le sens de la navigation.

Navigation vers le mois suivant : ancien contenu sort vers la gauche, nouveau contenu entre depuis la droite.

Navigation vers le mois précédent : ancien contenu sort vers la droite, nouveau contenu entre depuis la gauche.

Le changement de mois doit concerner les indicateurs, le tableau, la répartition et les calculs. La sidebar et la barre supérieure restent immobiles.

Tableau — Transition mensuelle

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Ancien contenu

	

Clic mois suivant

	

x: 0 → -24px, opacity 1 → 0

	

180 ms · power2.in

	

Immédiat

	

Fondu 100 ms




Ancien contenu

	

Clic mois précédent

	

x: 0 → 24px, opacity 1 → 0

	

180 ms · power2.in

	

Immédiat

	

Fondu 100 ms




Titre du mois

	

Changement de mois

	

Opacité 1 → 0 puis 0 → 1

	

200 ms · power2.out

	

Synchronisé avec le contenu

	

Remplacement immédiat




Nouveau contenu suivant

	

Chargement terminé

	

x: 24px → 0, opacity 0 → 1

	

350 ms · power3.out

	

Après sortie de l'ancien contenu

	

Fondu 100 ms




Nouveau contenu précédent

	

Chargement terminé

	

x: -24px → 0, opacity 0 → 1

	

350 ms · power3.out

	

Après sortie de l'ancien contenu

	

Fondu 100 ms




Indicateurs

	

Nouvelles données disponibles

	

Valeurs interpolées de 0 vers les nouvelles valeurs

	

450 ms · power2.out

	

Après apparition des cartes

	

Valeurs instantanées




Tableau

	

Nouvelles données disponibles

	

Lignes en cascade, y: 8px → 0

	

250 ms · power2.out

	

Stagger 35 ms

	

Affichage immédiat




Répartition

	

Nouvelles données disponibles

	

Opacité 0 → 1

	

300 ms · power2.out

	

Simultané au tableau

	

Affichage immédiat




Calcul

	

Nouvelles données disponibles

	

y: 8px → 0, opacity 0 → 1

	

250 ms · power2.out

	

+60 ms

	

Affichage immédiat

Important :

Ne jamais afficher les anciennes données sous le nouveau titre.

Empêcher les réponses réseau obsolètes de remplacer les données du mois actuellement sélectionné.

Ne pas bloquer les boutons de navigation pendant le chargement.

Si l'utilisateur navigue rapidement, annuler ou ignorer les transitions devenues obsolètes.

6. Cartes des indicateurs financiers

Les cinq cartes sont les éléments les plus importants de l'écran.

Elles doivent être animées avec discrétion. L'effet principal est le comptage progressif des montants.

Tableau — Cartes KPI

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Carte Nouvelles sanctions

	

Chargement

	

y: 16px, opacity 0 → 0, 1

	

350 ms · power2.out

	

Stagger 65 ms

	

Affichage immédiat




Carte Comptabilisé

	

Chargement

	

y: 16px, opacity 0 → 0, 1

	

350 ms · power2.out

	

+65 ms

	

Affichage immédiat




Carte En attente

	

Chargement

	

y: 16px, opacity 0 → 0, 1

	

350 ms · power2.out

	

+130 ms

	

Affichage immédiat




Carte Récupéré

	

Chargement

	

y: 16px, opacity 0 → 0, 1

	

350 ms · power2.out

	

+195 ms

	

Affichage immédiat




Carte Dette restante

	

Chargement

	

y: 16px, opacity 0 → 0, 1

	

350 ms · power2.out

	

+260 ms

	

Affichage immédiat




Chiffres KPI

	

Carte visible

	

0 → valeur finale avec interpolation numérique

	

500 ms · power2.out

	

À l'apparition de chaque carte

	

Valeur finale immédiate




Symbole FCFA

	

Apparition des chiffres

	

Opacité 0 → 1

	

200 ms · power2.out

	

Simultané

	

Affichage immédiat




Sous-texte plafond

	

Apparition carte Comptabilisé

	

y: 4px, opacity 0 → 0, 1

	

200 ms · power2.out

	

+100 ms

	

Affichage immédiat




Sous-texte report

	

Apparition carte En attente

	

y: 4px, opacity 0 → 0, 1

	

200 ms · power2.out

	

+100 ms

	

Affichage immédiat




Carte survolée

	

Survol

	

y: 0 → -3px, ombre légèrement renforcée

	

200 ms · power2.out

	

Immédiat

	

Aucun déplacement




Bordure carte

	

Survol

	

Bordure standard → bleu très clair

	

180 ms · power2.out

	

Simultané

	

Changement immédiat




Carte pressée

	

Clic éventuel

	

scale 1 → 0.99 → 1

	

150 ms · power2.out

	

Immédiat

	

Aucun scale

Animation des chiffres

Créer une fonction réutilisable animateCurrency().

Elle doit :

Partir de zéro au premier affichage.

Interpoler vers la valeur numérique réelle.

Arrondir les valeurs affichées à l'unité FCFA.

Ajouter les séparateurs de milliers.

Utiliser des chiffres tabulaires (font-variant-numeric: tabular-nums).

Ne jamais faire osciller les chiffres autour de leur valeur finale.

Exemple :

ANIMATION DE DÉMONSTRATION

Nouvelles sanctions

65 000 FCFA

Progression numérique de 0 à 65 000 FCFA.

Lors d'une mise à jour des données, animer depuis l'ancienne valeur vers la nouvelle plutôt que repartir systématiquement de zéro.

7. Tableau financier par personne

Le tableau doit rester lisible même lorsque les données changent. Les animations ne doivent jamais perturber l'alignement des colonnes.

Tableau — Apparition et interactions

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




En-tête du tableau

	

Apparition

	

opacity 0 → 1

	

250 ms · power2.out

	

Avant les lignes

	

Affichage immédiat




Ligne Awa Koné

	

Chargement

	

y: 8px, opacity 0 → 0, 1

	

250 ms · power2.out

	

0 ms

	

Affichage immédiat




Ligne Kofi Mensah

	

Chargement

	

y: 8px, opacity 0 → 0, 1

	

250 ms · power2.out

	

+45 ms

	

Affichage immédiat




Ligne Nadia Diallo

	

Chargement

	

y: 8px, opacity 0 → 0, 1

	

250 ms · power2.out

	

+90 ms

	

Affichage immédiat




Ligne Joël Agbo

	

Chargement

	

y: 8px, opacity 0 → 0, 1

	

250 ms · power2.out

	

+135 ms

	

Affichage immédiat




Avatar

	

Apparition ligne

	

scale: 0.92 → 1, opacity 0 → 1

	

200 ms · power2.out

	

Simultané

	

Affichage immédiat




Nom de personne

	

Apparition ligne

	

opacity 0 → 1

	

200 ms · power2.out

	

Simultané

	

Affichage immédiat




Valeurs numériques

	

Apparition ligne

	

opacity 0 → 1

	

200 ms · power2.out

	

Simultané

	

Affichage immédiat




Ligne survolée

	

Survol

	

Fond blanc → fond #F8FAFC

	

180 ms · power2.out

	

Immédiat

	

Changement instantané




Montant en attente

	

Apparition

	

Fond ambre transparent → ambre clair

	

250 ms · power2.out

	

Avec la valeur

	

Affichage immédiat




Ligne Total

	

Apparition

	

opacity 0 → 1, y: 8px → 0

	

300 ms · power2.out

	

Après les lignes

	

Affichage immédiat




Valeurs Total

	

Apparition

	

Comptage de 0 vers total

	

400 ms · power2.out

	

Après affichage de la ligne

	

Valeur immédiate




Ligne ajoutée

	

Ajout d'une personne

	

height: 0 → hauteur réelle, opacity 0 → 1

	

350 ms · power2.out

	

Immédiat

	

Apparition sans déplacement




Ligne supprimée

	

Suppression

	

opacity 1 → 0, height réelle → 0

	

250 ms · power2.in

	

Puis recalcul de la table

	

Suppression immédiate




Ligne réordonnée

	

Changement d'ordre

	

Animation FLIP, position précédente → nouvelle position

	

350 ms · power2.out

	

Après changement de données

	

Réordonnancement immédiat

Réorganisation avec FLIP

Pour les lignes qui changent de position :

Capturer les positions initiales.

Appliquer le nouvel ordre dans React.

Capturer les nouvelles positions.

Calculer les différences.

Inverser temporairement les transformations.

Animer vers la position finale.

Utiliser gsap.context() et une logique FLIP afin de ne pas recalculer manuellement les animations de chaque ligne.

Les valeurs financières ne doivent pas être modifiées artificiellement pour donner l'impression d'un changement.

8. Carte « Répartition des sommes récupérées »

Cette carte représente une information financière importante : la destination des sommes récupérées.

Elle doit présenter les montants et les proportions sans animation spectaculaire.

Tableau — Répartition

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Carte principale

	

Chargement

	

x: 12px, opacity 0 → 0, 1

	

350 ms · power2.out

	

Après tableau

	

Affichage immédiat




Montant récupéré

	

Apparition

	

0 → 20 000 FCFA

	

450 ms · power2.out

	

Après apparition carte

	

Valeur immédiate




Ligne Caisse

	

Apparition

	

y: 6px, opacity 0 → 0, 1

	

250 ms · power2.out

	

+80 ms

	

Affichage immédiat




Ligne Cofondateurs

	

Apparition

	

y: 6px, opacity 0 → 0, 1

	

250 ms · power2.out

	

+140 ms

	

Affichage immédiat




Montant Caisse

	

Apparition

	

0 → 10 000 FCFA

	

400 ms · power2.out

	

Avec la ligne

	

Valeur immédiate




Montant Cofondateurs

	

Apparition

	

0 → 10 000 FCFA

	

400 ms · power2.out

	

Avec la ligne

	

Valeur immédiate




Pourcentage 50 %

	

Apparition

	

Opacité 0 → 1

	

200 ms · power2.out

	

Avec la ligne

	

Affichage immédiat




Mention 2 éligibles

	

Apparition

	

y: 4px → 0, opacity 0 → 1

	

200 ms · power2.out

	

+80 ms

	

Affichage immédiat




Encadré éligibilité

	

Apparition

	

opacity 0 → 1

	

250 ms · power2.out

	

Après les lignes

	

Affichage immédiat




Encadré éligibilité

	

Survol

	

Bordure bleu clair → bleu légèrement renforcé

	

180 ms · power2.out

	

Immédiat

	

Changement immédiat

Si une barre de progression horizontale est ajoutée ultérieurement pour représenter les pourcentages, sa largeur doit être interpolée de 0 à 50 %, sur 450 ms.

Ne pas introduire de diagramme circulaire animé si la maquette ne le prévoit pas.

9. Carte « Calcul »

La carte Calcul est principalement informative. Les animations doivent mettre en évidence la structure du calcul et non distraire de la lecture.

Tableau — Calcul

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Carte Calcul

	

Apparition

	

y: 12px, opacity 0 → 0, 1

	

350 ms · power2.out

	

Après répartition

	

Affichage immédiat




Texte introductif

	

Apparition

	

opacity 0 → 1

	

200 ms · power2.out

	

+50 ms

	

Affichage immédiat




Formule de base

	

Apparition

	

scale: 0.98 → 1, opacity 0 → 1

	

250 ms · power2.out

	

+100 ms

	

Affichage immédiat




Texte Plafond

	

Apparition

	

x: -6px, opacity 0 → 0, 1

	

200 ms · power2.out

	

+150 ms

	

Affichage immédiat




Texte Excédent

	

Apparition

	

x: -6px, opacity 0 → 0, 1

	

200 ms · power2.out

	

+200 ms

	

Affichage immédiat




Texte Dette restante

	

Apparition

	

x: -6px, opacity 0 → 0, 1

	

200 ms · power2.out

	

+250 ms

	

Affichage immédiat




Puces explicatives

	

Survol éventuel

	

Opacité 0.8 → 1

	

180 ms · power2.out

	

Immédiat

	

Changement immédiat

Ne pas animer chaque mot indépendamment. Les explications doivent rester faciles à lire.

10. Squelettes de chargement

Les squelettes sont affichés uniquement lorsqu'une donnée n'est pas encore disponible.

Ils doivent reprendre exactement les dimensions et la structure des éléments définitifs pour éviter les sauts de mise en page.

Tableau — Skeleton loading

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Carte KPI

	

Chargement en attente

	

Rectangle gris clair avec balayage lumineux

	

600 ms · linear

	

Répétition douce

	

Fond statique




Montant KPI

	

Chargement en attente

	

Bloc gris arrondi à la largeur du montant

	

250 ms · power2.out

	

Simultané

	

Bloc statique




Tableau

	

Chargement en attente

	

4 lignes squelettes

	

300 ms · power2.out

	

Stagger 45 ms

	

Affichage statique




Avatar

	

Chargement en attente

	

Cercle gris

	

200 ms · power2.out

	

Avec la ligne

	

Cercle statique




Colonnes numériques

	

Chargement en attente

	

Petits rectangles gris alignés à droite

	

200 ms · power2.out

	

Simultané

	

Rectangles statiques




Carte Répartition

	

Chargement en attente

	

Blocs de texte et montants

	

300 ms · power2.out

	

Simultané

	

Blocs statiques




Carte Calcul

	

Chargement en attente

	

Lignes de texte de longueurs variables

	

300 ms · power2.out

	

Simultané

	

Blocs statiques




Fin de chargement

	

Données reçues

	

Skeleton opacity 1 → 0, contenu opacity 0 → 1

	

250 ms · power2.out

	

Transition coordonnée

	

Remplacement immédiat

Important : ne pas utiliser un spinner permanent dans chaque carte. Les squelettes doivent suffire à signaler le chargement.

11. État vide

L'écran Finance peut ne contenir aucune opération pour un mois donné.

L'état vide doit être explicite et pédagogique.

Exemple de contenu :

Titre : « Aucune opération pour ce mois »

Description : « Les données financières apparaîtront ici dès qu'une opération sera enregistrée. »

Illustration : icône Lucide wallet ou receipt-text.

Aucun montant artificiel à zéro dans le tableau des personnes.

Tableau — État vide

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Conteneur vide

	

Aucune donnée

	

opacity 0 → 1, y: 10px → 0

	

300 ms · power2.out

	

Immédiat

	

Affichage immédiat




Icône

	

Apparition

	

scale 0.94 → 1, opacity 0 → 1

	

250 ms · power2.out

	

+50 ms

	

Affichage immédiat




Titre

	

Apparition

	

y: 6px → 0, opacity 0 → 1

	

250 ms · power2.out

	

+100 ms

	

Affichage immédiat




Description

	

Apparition

	

opacity 0 → 1

	

250 ms · power2.out

	

+150 ms

	

Affichage immédiat




Tableau vide

	

Chargement terminé

	

Anciennes lignes opacity 1 → 0

	

200 ms · power2.in

	

Avant l'état vide

	

Suppression immédiate




Retour aux données

	

Nouvelle opération

	

État vide opacity 1 → 0, contenu opacity 0 → 1

	

300 ms · power2.out

	

Après réception

	

Remplacement immédiat

Les cartes KPI restent visibles avec leurs valeurs réelles, notamment zéro si aucune sanction n'est enregistrée.

12. Actions et micro-interactions des boutons

Les interactions doivent donner un retour immédiat. Un utilisateur ne doit jamais avoir à attendre la fin d'une animation pour comprendre qu'un clic a été pris en compte.

Tableau — Boutons

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Bouton primaire

	

Survol

	

Fond #2563EB → bleu légèrement plus foncé

	

180 ms · power2.out

	

Immédiat

	

Changement instantané




Bouton primaire

	

Survol

	

Ombre légère → ombre légèrement renforcée

	

180 ms · power2.out

	

Simultané

	

Pas d'ombre animée




Bouton primaire

	

Focus clavier

	

Outline 0 → contour bleu visible

	

150 ms · power2.out

	

Immédiat

	

Contour immédiat




Bouton primaire

	

Clic

	

scale 1 → 0.98 → 1

	

150 ms · power2.out

	

Immédiat

	

Aucun scale




Bouton secondaire

	

Survol

	

Fond blanc → fond #F8FAFC

	

180 ms · power2.out

	

Immédiat

	

Changement immédiat




Bouton secondaire

	

Clic

	

scale 1 → 0.98 → 1

	

150 ms · power2.out

	

Immédiat

	

Aucun scale




Bouton désactivé

	

Désactivation

	

Opacité 1 → 0.5

	

150 ms · power2.out

	

Immédiat

	

Changement immédiat




Icône de bouton

	

Action en cours

	

Rotation éventuelle de chargement

	

600 ms · linear

	

Tant que l'action est en cours

	

Icône statique + texte de chargement

Un bouton en chargement doit afficher une indication textuelle appropriée, par exemple « Clôture en cours… ».

13. Clôture du mois — Dialogue de confirmation

C'est le parcours d'interaction le plus sensible de l'écran.

La clôture doit être une action explicite et irréversible ou soumise à une procédure de correction contrôlée.

Le dialogue doit permettre à Kofi Mensah de vérifier les montants avant de confirmer.

État initial

Bouton : « Clôturer novembre »

Au clic, afficher un dialogue de confirmation contenant :

Titre : « Clôturer le mois de novembre ? »

Description : « La clôture figera les données financières de novembre 2026. Vérifiez les montants avant de confirmer. »

Récapitulatif :

Nouvelles sanctions : 65 000 FCFA

Comptabilisé : 50 000 FCFA

En attente d'imputation : 15 000 FCFA

Récupéré : 20 000 FCFA

Dette restante : 30 000 FCFA

Boutons :

« Annuler »

« Confirmer la clôture »

Tableau — Ouverture et fermeture du dialogue

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Overlay

	

Clic sur Clôturer novembre

	

opacity 0 → 0.55

	

200 ms · power2.out

	

Immédiat

	

Apparition immédiate




Dialogue

	

Ouverture

	

y: 16px, scale: 0.97, opacity 0 → y: 0, scale: 1, opacity: 1

	

300 ms · power3.out

	

Simultané à l'overlay

	

Opacité 100 ms




Titre du dialogue

	

Ouverture

	

y: 6px, opacity 0 → 0, 1

	

200 ms · power2.out

	

+50 ms

	

Affichage immédiat




Description

	

Ouverture

	

opacity 0 → 1

	

200 ms · power2.out

	

+80 ms

	

Affichage immédiat




Récapitulatif

	

Ouverture

	

y: 8px → 0, opacity 0 → 1

	

250 ms · power2.out

	

+100 ms

	

Affichage immédiat




Bouton Annuler

	

Ouverture

	

opacity 0 → 1

	

200 ms · power2.out

	

+150 ms

	

Affichage immédiat




Bouton Confirmer

	

Ouverture

	

opacity 0 → 1

	

200 ms · power2.out

	

+180 ms

	

Affichage immédiat




Dialogue

	

Fermeture

	

y: 0 → 8px, scale: 1 → 0.98, opacity 1 → 0

	

200 ms · power2.in

	

Immédiat

	

Fermeture immédiate




Overlay

	

Fermeture

	

opacity 0.55 → 0

	

180 ms · power2.in

	

Simultané

	

Disparition immédiate

Comportements obligatoires :

Le focus clavier passe dans le dialogue à son ouverture.

Le focus reste piégé dans le dialogue.

La touche Échap ferme le dialogue si aucune opération n'est en cours.

Le focus revient au bouton d'origine après fermeture.

Le fond de page devient temporairement non interactif.

Le bouton Confirmer doit être protégé contre les doubles soumissions.

14. Confirmation de clôture et passage à l'état figé

Après validation côté serveur, l'interface doit passer à un état différent.

Il ne s'agit pas seulement de changer la couleur du bouton : la page doit exprimer clairement que novembre est clôturé et que les données sont figées.

État final

Pastille : « Clôturé »

Bouton « Clôturer novembre » supprimé.

Remplacement par un badge ou indicateur non interactif « Mois clôturé ».

Tableau et montants conservés.

Actions de modification indisponibles sur le mois clôturé.

Possibilité de consulter les données historiques.

Tableau — Transition vers l'état clôturé

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Bouton Confirmer

	

Confirmation acceptée

	

Texte remplacé par spinner et « Clôture en cours… »

	

200 ms · power2.out

	

Immédiat

	

Texte immédiat




Dialogue

	

Réponse serveur positive

	

Opacité 1 → 0

	

200 ms · power2.in

	

Après succès serveur

	

Fermeture immédiate




Pastille de statut

	

Clôture confirmée

	

Fond vert très clair, scale 0.96 → 1, opacity 0 → 1

	

300 ms · power2.out

	

Après fermeture dialogue

	

Apparition immédiate




Texte de statut

	

Clôture confirmée

	

« Mois clôturable » → « Clôturé »

	

200 ms · power2.out

	

Simultané

	

Remplacement immédiat




Bouton Clôturer

	

Clôture confirmée

	

Opacité 1 → 0, scale 1 → 0.97

	

200 ms · power2.in

	

Simultané

	

Suppression immédiate




Indicateur Mois clôturé

	

Après disparition bouton

	

Opacité 0 → 1, scale 0.97 → 1

	

250 ms · power2.out

	

Après bouton

	

Affichage immédiat




Tableau

	

État figé

	

Contenu conservé, aucune modification de valeur

	

200 ms · power2.out

	

Simultané

	

Aucun changement




Indicateur de lecture seule

	

État figé

	

Opacité 0 → 1

	

250 ms · power2.out

	

+100 ms

	

Affichage immédiat




Contrôles de modification

	

État figé

	

Apparence active → désactivée

	

150 ms · power2.out

	

Immédiat

	

Désactivation immédiate

Attention : la transition vers l'état clôturé ne doit jamais être déclenchée avant la confirmation effective du serveur. L'interface ne doit pas afficher une clôture réussie sur la seule base du clic utilisateur.

Retour de succès

Afficher un toast discret :

« Novembre 2026 a été clôturé avec succès. »

Animation :

Entrée : x: 20px → 0, opacity 0 → 1.

Sortie : x: 0 → 10px, opacity 1 → 0.

Durée : 250 ms.

Easing : power2.out.

Maintien : 3 500 ms.

Alternative reduced-motion : apparition et disparition sans déplacement.

15. Retours d'action — Succès et erreurs

Les retours doivent être cohérents dans toute l'application.

Tableau — Notifications

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Toast succès

	

Opération réussie

	

x: 20px, opacity 0 → x: 0, opacity 1

	

250 ms · power2.out

	

Immédiat

	

Fondu 100 ms




Toast erreur

	

Échec serveur

	

x: 20px, opacity 0 → x: 0, opacity 1

	

250 ms · power2.out

	

Immédiat

	

Fondu 100 ms




Toast information

	

Information disponible

	

y: 8px, opacity 0 → 0, 1

	

250 ms · power2.out

	

Immédiat

	

Affichage immédiat




Toast

	

Fermeture automatique

	

x: 0 → 12px, opacity 1 → 0

	

200 ms · power2.in

	

Après durée de maintien

	

Disparition immédiate




Icône succès

	

Toast affiché

	

scale: 0.8 → 1

	

200 ms · back.out(1.3)

	

Simultané

	

Affichage immédiat




Icône erreur

	

Toast affiché

	

opacity 0 → 1

	

150 ms · power2.out

	

Simultané

	

Affichage immédiat




Champ en erreur

	

Validation échouée

	

Bordure standard → bordure erreur

	

180 ms · power2.out

	

Immédiat

	

Changement instantané




Message d'erreur

	

Validation échouée

	

height: 0 → hauteur réelle, opacity 0 → 1

	

200 ms · power2.out

	

Après champ

	

Affichage immédiat

Le rouge reste réservé aux erreurs système ou aux véritables erreurs de validation. Une dette ou un montant restant ne doit jamais être coloré en rouge.

Exemple de retours

Situation

	

Message




Clôture réussie

	

Novembre 2026 a été clôturé avec succès.




Échec de clôture

	

Impossible de clôturer le mois. Veuillez réessayer.




Données actualisées

	

Les données financières ont été actualisées.




Erreur réseau

	

Connexion interrompue. Vos données n'ont pas été modifiées.




Mois déjà clôturé

	

Ce mois est déjà clôturé et ne peut plus être modifié.

16. Transitions entre vues et navigation interne

L'application possède plusieurs rubriques : Vue d'ensemble, Tâches, Projets, Revues, Responsabilisation, Règlement, Finance, Membres et Paramètres.

La navigation doit préserver une cohérence motion entre les différentes rubriques.

Tableau — Navigation entre vues

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Vue actuelle

	

Clic sur une autre rubrique

	

opacity 1 → 0, y: 0 → -6px

	

180 ms · power2.in

	

Immédiat

	

Disparition immédiate




Nouvelle vue

	

Chargement terminé

	

opacity 0 → 1, y: 8px → 0

	

300 ms · power2.out

	

Après sortie

	

Apparition immédiate




Titre de nouvelle vue

	

Nouvelle vue

	

y: 8px → 0, opacity 0 → 1

	

250 ms · power2.out

	

+50 ms

	

Affichage immédiat




Sidebar

	

Changement de rubrique

	

Structure conservée

	

Aucun déplacement

	

Permanent

	

Aucun changement




Élément actif

	

Changement de rubrique

	

Transition du fond actif

	

250 ms · power2.out

	

Simultané

	

Changement immédiat




Barre supérieure

	

Changement de rubrique

	

Conservée sans mouvement

	

Aucun

	

Permanent

	

Aucun changement

Éviter les transitions trop longues qui donnent l'impression que l'application recharge entièrement.

17. Micro-interactions détaillées
Tableau — Interactions générales

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




Icône interactive

	

Survol

	

scale 1 → 1.08

	

180 ms · power2.out

	

Immédiat

	

Aucun scale




Icône interactive

	

Clic

	

scale 1 → 0.92 → 1

	

150 ms · power2.out

	

Immédiat

	

Aucun scale




Avatar

	

Survol

	

Bordure transparente → bordure bleue claire

	

180 ms · power2.out

	

Immédiat

	

Changement immédiat




Ligne tableau

	

Survol

	

Fond blanc → #F8FAFC

	

180 ms · power2.out

	

Immédiat

	

Changement immédiat




Carte KPI

	

Survol

	

y: 0 → -3px

	

200 ms · power2.out

	

Immédiat

	

Aucun déplacement




Bouton primaire

	

Focus

	

Contour bleu 0 → 2px

	

150 ms · power2.out

	

Immédiat

	

Contour immédiat




Bouton secondaire

	

Focus

	

Contour bleu 0 → 2px

	

150 ms · power2.out

	

Immédiat

	

Contour immédiat




Sélecteur

	

Focus

	

Bordure standard → bleu

	

150 ms · power2.out

	

Immédiat

	

Changement immédiat




Tooltip

	

Apparition

	

y: 4px → 0, opacity 0 → 1

	

180 ms · power2.out

	

Après délai de survol de 350 ms

	

Affichage immédiat




Tooltip

	

Disparition

	

opacity 1 → 0

	

150 ms · power2.in

	

À la sortie du survol

	

Disparition immédiate




Menu déroulant

	

Ouverture

	

y: -6px → 0, opacity 0 → 1

	

200 ms · power2.out

	

Immédiat

	

Affichage immédiat




Menu déroulant

	

Fermeture

	

y: 0 → -4px, opacity 1 → 0

	

150 ms · power2.in

	

Immédiat

	

Disparition immédiate

18. Gestion des données et cohérence des animations

Cette partie est essentielle pour éviter les incohérences entre les montants affichés.

Les animations ne doivent jamais modifier la logique métier. Elles ne font que représenter visuellement les changements des données reçues.

Règles de cohérence financière

Les nouvelles sanctions sont calculées depuis le journal.

Le montant comptabilisé ne dépasse jamais le plafond mensuel de 50 000 FCFA.

L'excédent est reporté sur le mois suivant.

Les montants récupérés sont déduits de la dette restante selon les règles métier.

La clôture fige les données du mois concerné.

Les répartitions sont calculées sur la base des personnes éligibles.

Les changements de chiffres sont toujours synchronisés entre les cartes KPI, le tableau et les cartes de calcul.

Tableau — Synchronisation

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement

	

Reduced motion




KPI nouvelles sanctions

	

Nouvelle donnée

	

Ancienne valeur → nouvelle valeur

	

400 ms · power2.out

	

Immédiat

	

Valeur immédiate




KPI comptabilisé

	

Recalcul

	

Ancienne valeur → nouvelle valeur

	

400 ms · power2.out

	

Simultané

	

Valeur immédiate




KPI en attente

	

Recalcul

	

Ancienne valeur → nouvelle valeur

	

400 ms · power2.out

	

Simultané

	

Valeur immédiate




KPI récupéré

	

Enregistrement récupération

	

Ancienne valeur → nouvelle valeur

	

400 ms · power2.out

	

Simultané

	

Valeur immédiate




KPI dette restante

	

Recalcul

	

Ancienne valeur → nouvelle valeur

	

400 ms · power2.out

	

Simultané

	

Valeur immédiate




Total tableau

	

Recalcul

	

Ancienne valeur → nouveau total

	

400 ms · power2.out

	

Simultané

	

Valeur immédiate




Répartition

	

Recalcul

	

Anciennes valeurs → nouvelles valeurs

	

350 ms · power2.out

	

Simultané

	

Valeurs immédiates




Carte Calcul

	

Recalcul

	

Mise à jour du texte et des montants

	

250 ms · power2.out

	

Après validation

	

Mise à jour immédiate

Règle : une seule source de vérité pour les montants. Il ne faut jamais avoir une animation indépendante de 65 000 FCFA dans une carte et une autre valeur calculée séparément dans le tableau.

19. Architecture technique GSAP recommandée

Pour une implémentation React, je recommande une architecture par composants et par timelines indépendantes.

Organisation des composants
Texte brut
FinancePage
│
├── FinanceHeader
│   ├── MonthSelector
│   ├── MonthStatusBadge
│   └── CloseMonthButton
│
├── FinanceKpiSection
│   └── KpiCard × 5
│
├── FinanceContent
│   ├── PersonFinanceTable
│   │   ├── PersonRow
│   │   └── TotalRow
│   │
│   └── FinanceSidebar
│       ├── RecoveryDistribution
│       └── CalculationCard
│
├── FinanceFooterNotice
│
├── CloseMonthDialog
│
└── NotificationContainer
Organisation des animations

Fichier

	

Responsabilité




finance.animations.ts

	

Animations globales de la page




finance.kpi.ts

	

Compteurs et animations des KPI




finance.table.ts

	

Lignes, FLIP et totaux




finance.month.ts

	

Transitions entre mois




finance.dialog.ts

	

Ouverture et fermeture du dialogue




finance.status.ts

	

Transition vers l'état clôturé




finance.feedback.ts

	

Toasts, succès et erreurs




finance.motion.ts

	

Easing, durées et paramètres globaux

Exemple de configuration
TypeScript
export const motionConfig = {
  duration: {
    fast: 0.15,
    normal: 0.25,
    medium: 0.35,
    slow: 0.5,
    complex: 0.6,
  },

  ease: {
    standard: "power2.out",
    enter: "power3.out",
    exit: "power2.in",
    smooth: "power2.inOut",
    spring: "back.out(1.4)",
  },

  stagger: {
    navigation: 0.035,
    cards: 0.065,
    tableRows: 0.045,
  },

  distance: {
    small: 6,
    medium: 12,
    large: 20,
  },
};
Exemple — Timeline d'entrée
TypeScript
import { gsap } from "gsap";

export function animateFinancePage(root: HTMLElement) {
  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power2.out",
      },
    });

    tl.from(".finance-sidebar", {
      x: -16,
      opacity: 0,
      duration: 0.4,
    })
      .from(".finance-topbar", {
        y: -12,
        opacity: 0,
        duration: 0.35,
      }, "-=0.25")
      .from(".finance-heading", {
        y: 12,
        opacity: 0,
        duration: 0.35,
      }, "-=0.15")
      .from(".finance-kpi", {
        y: 16,
        opacity: 0,
        scale: 0.98,
        duration: 0.35,
        stagger: 0.065,
      }, "-=0.1")
      .from(".finance-table", {
        y: 14,
        opacity: 0,
        duration: 0.35,
      }, "-=0.1")
      .from(".finance-sidebar-card", {
        x: 12,
        opacity: 0,
        duration: 0.35,
        stagger: 0.08,
      }, "-=0.1")
      .from(".finance-footer", {
        y: 8,
        opacity: 0,
        duration: 0.3,
      }, "-=0.1");

    return tl;
  }, root);

  return () => ctx.revert();
}

Dans l'implémentation réelle, les animations doivent être conditionnées par prefers-reduced-motion, et les sélecteurs doivent rester limités au composant concerné.

20. Accessibilité et performances

Point

	

Exigence




Reduced motion

	

Respecter la préférence système avec gsap.matchMedia()




Focus clavier

	

Toujours visible, jamais supprimé par une animation




Dialogue

	

Gestion du focus et navigation clavier




Contraste

	

Conserver les contrastes des textes et statuts




Montants

	

Chiffres tabulaires, alignement à droite




Scroll

	

Aucun déplacement automatique non sollicité




Performance

	

Privilégier transform et opacity




Layout

	

Éviter les animations répétées de propriétés coûteuses comme height




Nettoyage

	

Utiliser gsap.context() et revert()




Données

	

Ne jamais animer des montants non confirmés




Interaction

	

Aucun bouton bloqué par une timeline




Chargement

	

Skeletons sans décalage de mise en page

21. Synthèse des priorités d'implémentation

Je recommande de développer les animations dans cet ordre :

Priorité 1 — Essentiel
À implémenter en premier
Séquence d'entrée orchestrée.
Compteurs animés des cinq KPI.
Changement de mois avec glissement directionnel.
Ouverture et fermeture du dialogue de clôture.
Passage à l'état figé après confirmation serveur.
Retours de succès et d'erreur.

Priorité 2 — Expérience utilisateur
Apparition progressive des lignes du tableau.
Animation des montants et totaux.
Animation des cartes Répartition et Calcul.
Skeleton loading.
État vide.
Transitions entre rubriques.

Priorité 3 — Finitions
Survol des cartes.
Micro-interactions des boutons.
Tooltips.
Animation FLIP du tableau.
Finitions des notifications.
Optimisation reduced-motion.
22. Résultat attendu

L'écran Finance de SOON LEDGER doit donner l'impression d'un logiciel de gestion financière professionnel, précis et maîtrisé.

Trois animations doivent particulièrement être soignées :

L'entrée de la page : elle installe progressivement la hiérarchie visuelle et donne une sensation de qualité dès le premier affichage.

Le changement de mois : le glissement directionnel doit donner une continuité temporelle entre les périodes financières.

La clôture : le passage de « Mois clôturable » à « Clôturé » doit être particulièrement clair, car il matérialise un changement réel de statut métier.

La règle finale : GSAP accompagne l'information, il ne la met jamais en scène au détriment de sa compréhension. Les chiffres restent fiables, les actions immédiates et les transitions discrètes.
