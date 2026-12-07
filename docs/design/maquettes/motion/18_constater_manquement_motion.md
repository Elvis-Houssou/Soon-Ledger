SPÉCIFICATION MOTION — ÉCRAN 18
Constater un manquement | SOON LEDGER
React + GSAP
Desktop 1536 × 1024
Light mode

Objectif UX : accompagner l'utilisateur dans la création d'un constat, avec une interface fluide, rassurante et professionnelle. Les animations doivent renforcer la compréhension des étapes sans ralentir la saisie, la validation ou l'enregistrement.

L'écran doit donner l'impression d'une interface vivante, précise et réactive, sans mouvements excessifs.

1. Architecture générale du mouvement
1.1. Principes d'animation

Propriété

|  |  |

Valeur recommandée




Bibliothèque

|  |  |

GSAP 3




Orchestration

|  |  |

GSAP Timeline




Easing principal

|  |  |

power2.out




Easing secondaire

|  |  |

power3.out




Easing de sortie

|  |  |

power2.in




Easing de confirmation

|  |  |

back.out(1.3)




Durée standard

|  |  |

250–400 ms




Durée maximale

|  |  |

600 ms




Déplacement standard

|  |  |

8–24 px




Scale d'entrée

|  |  |

0.97–1




Opacité d'entrée

|  |  |

0–1




Rotation

|  |  |

À éviter sauf micro-indication

1.2. Règles fondamentales

Aucune animation ne doit bloquer une interaction.

Les requêtes API démarrent immédiatement, sans attendre la fin d'une animation.

Les animations doivent être interrompues proprement lorsqu'un utilisateur change rapidement d'action.

Les champs conservent leur état pendant les animations.

Les erreurs de validation ne doivent pas provoquer de déplacement brutal de l'ensemble du formulaire.

Les animations doivent respecter prefers-reduced-motion.

Les transitions doivent rester cohérentes avec les autres écrans de SOON LEDGER.

1.3. Préparation technique

Utiliser une architecture composée de plusieurs timelines indépendantes :

Texte brut
ConstatDrawer
├── OverlayAnimation
├── DrawerAnimation
├── HeaderAnimation
├── FormEntranceAnimation
├── PersonSelectorAnimation
├── TaskSelectorAnimation
├── RuleSelectorAnimation
├── DeadlineNoticeAnimation
├── ValidationAnimation
├── SubmissionAnimation
├── ToastAnimation
└── ExitAnimation

Chaque animation doit être isolée pour éviter qu'une interaction sur un sélecteur ne réinitialise l'animation d'un autre composant.

2. Ouverture du panneau latéral et assombrissement du fond

Déclencheur : clic sur le bouton « Nouveau constat » ou toute action ouvrant le panneau.

Le panneau apparaît depuis la droite de l'écran. La page Responsabilisation reste visible derrière un voile sombre légèrement bleuté.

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




Overlay

|  |  |

Ouverture du panneau

|  |  |

Opacité 0 → 1 ; fond transparent → rgba(11,18,32,0.42)

|  |  |

300 ms, power2.out

|  |  |

Immédiat




Page arrière-plan

|  |  |

Ouverture

|  |  |

Saturation 100 % → 80 % ; légère diminution de luminosité

|  |  |

300 ms, power2.out

|  |  |

Simultané avec overlay




Panneau latéral

|  |  |

Ouverture

|  |  |

X : 100 % → 0 %

|  |  |

400 ms, power3.out

|  |  |

Immédiat




Ombre du panneau

|  |  |

Ouverture

|  |  |

Ombre 0 → 0 8px 40px rgba(11,18,32,0.16)

|  |  |

350 ms, power2.out

|  |  |

Avec le panneau




Coins du panneau

|  |  |

Ouverture

|  |  |

Apparition avec radius 0 → 16 px côté gauche

|  |  |

300 ms, power2.out

|  |  |

Avec le panneau




Fond du panneau

|  |  |

Ouverture

|  |  |

Opacité 0.85 → 1

|  |  |

250 ms, power2.out

|  |  |

50 ms après le panneau




Bouton fermer

|  |  |

Ouverture

|  |  |

Opacité 0 → 1 ; scale 0.85 → 1

|  |  |

200 ms, back.out(1.2)

|  |  |

180 ms




Titre principal

|  |  |

Ouverture

|  |  |

Y : 8 → 0 px ; opacité 0 → 1

|  |  |

250 ms, power3.out

|  |  |

120 ms

prefers-reduced-motion : supprimer le déplacement horizontal et les changements de scale. Afficher directement le panneau et faire apparaître l'overlay avec un fondu de 150 ms maximum.

Comportement complémentaire

Le panneau doit rester fixé à droite.

Largeur desktop : 600 px environ si l'espace le permet, avec une largeur de référence de 480 px pour cette maquette.

Hauteur : 100 % de la fenêtre.

Scroll interne indépendant du fond.

Le contenu arrière-plan ne doit plus recevoir les interactions.

La touche Escape permet de fermer le panneau, sous réserve de vérifier les modifications non enregistrées.

3. Apparition en cascade des champs

L'objectif est de donner une progression visuelle naturelle au formulaire.

Les champs ne doivent pas apparaître tous simultanément. Ils doivent suivre l'ordre logique de remplissage.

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




Sous-titre

|  |  |

Ouverture

|  |  |

Y : 8 → 0 px ; opacité 0 → 1

|  |  |

200 ms, power2.out

|  |  |

150 ms




Label Personne concernée

|  |  |

Ouverture

|  |  |

Y : 8 → 0 px ; opacité 0 → 1

|  |  |

250 ms, power2.out

|  |  |

180 ms




Sélecteur Personne

|  |  |

Ouverture

|  |  |

Y : 10 → 0 px ; opacité 0 → 1

|  |  |

280 ms, power3.out

|  |  |

210 ms




Label Tâche liée

|  |  |

Ouverture

|  |  |

Y : 8 → 0 px ; opacité 0 → 1

|  |  |

220 ms, power2.out

|  |  |

250 ms




Sélecteur Tâche

|  |  |

Ouverture

|  |  |

Y : 10 → 0 px ; opacité 0 → 1

|  |  |

280 ms, power3.out

|  |  |

280 ms




Label Règle

|  |  |

Ouverture

|  |  |

Y : 8 → 0 px ; opacité 0 → 1

|  |  |

220 ms, power2.out

|  |  |

320 ms




Liste des règles

|  |  |

Ouverture

|  |  |

Y : 12 → 0 px ; opacité 0 → 1

|  |  |

300 ms, power3.out

|  |  |

350 ms




Date des faits

|  |  |

Ouverture

|  |  |

Y : 10 → 0 px ; opacité 0 → 1

|  |  |

280 ms, power3.out

|  |  |

410 ms




Zone Faits constatés

|  |  |

Ouverture

|  |  |

Y : 12 → 0 px ; opacité 0 → 1

|  |  |

300 ms, power3.out

|  |  |

470 ms




Encadré informatif

|  |  |

Ouverture

|  |  |

Y : 10 → 0 px ; opacité 0 → 1 ; scale 0.98 → 1

|  |  |

300 ms, power2.out

|  |  |

520 ms




Barre d'actions

|  |  |

Ouverture

|  |  |

Y : 8 → 0 px ; opacité 0 → 1

|  |  |

250 ms, power2.out

|  |  |

560 ms

prefers-reduced-motion : remplacer chaque déplacement et changement d'échelle par un fondu de 150 ms. Supprimer les délais en cascade : tous les éléments deviennent disponibles immédiatement.

Important : l'animation ne doit pas retarder la possibilité de cliquer dans les champs. Les éléments doivent être interactifs dès leur montage, même si leur apparition visuelle n'est pas terminée.

4. Sélecteur de personne concernée

Valeur initiale : Awa Koné.

Ce sélecteur doit offrir une interaction soignée, notamment lorsque l'utilisateur ouvre la liste des membres et change la personne concernée.

workhall.com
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




Contour du champ

|  |  |

Focus

|  |  |

Bordure #E2E8F0 → #2563EB ; ombre bleue légère

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Chevron

|  |  |

Ouverture

|  |  |

Rotation 0° → 180°

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Liste déroulante

|  |  |

Ouverture

|  |  |

Opacité 0 → 1 ; Y : -6 → 0 px ; scale 0.98 → 1

|  |  |

220 ms, power3.out

|  |  |

Immédiat




Barre de recherche

|  |  |

Ouverture

|  |  |

Opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

50 ms




Ligne membre

|  |  |

Apparition

|  |  |

Y : 5 → 0 px ; opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

Stagger 25 ms




Avatar membre

|  |  |

Apparition

|  |  |

Scale 0.85 → 1

|  |  |

200 ms, back.out(1.2)

|  |  |

Avec la ligne




Ligne survolée

|  |  |

Hover

|  |  |

Fond blanc → #F1F5F9

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Sélection Awa Koné

|  |  |

Clic

|  |  |

Fond → bleu très clair ; apparition de la coche

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Fermeture liste

|  |  |

Sélection

|  |  |

Opacité 1 → 0 ; Y : 0 → -4 px

|  |  |

160 ms, power2.in

|  |  |

Immédiat




Valeur du champ

|  |  |

Sélection

|  |  |

Transition douce entre les avatars et les noms

|  |  |

200 ms, power2.out

|  |  |

Après sélection

prefers-reduced-motion : aucune translation ni rotation. Les changements de couleur restent possibles, avec une transition de 150 ms maximum. La liste s'affiche sans déplacement.

Comportement fonctionnel

La recherche filtre les membres en temps réel.

Le changement de personne actualise l'encadré informatif.

Le focus reste accessible au clavier.

La sélection ne doit pas réinitialiser les autres champs.

L'avatar et le nom doivent être mis à jour ensemble.

5. Sélecteur de tâche liée

Champ facultatif avec recherche.

Le sélecteur doit permettre de retrouver rapidement une tâche associée au constat.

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




Champ

|  |  |

Focus

|  |  |

Bordure grise → bleue ; halo léger

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Chevron

|  |  |

Ouverture

|  |  |

Rotation 0° → 180°

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Liste des tâches

|  |  |

Ouverture

|  |  |

Opacité 0 → 1 ; Y : -8 → 0 px

|  |  |

220 ms, power3.out

|  |  |

Immédiat




Champ recherche

|  |  |

Saisie

|  |  |

Aucun mouvement du conteneur ; curseur actif

|  |  |

Sans animation de blocage

|  |  |

Immédiat




Indicateur de chargement

|  |  |

Requête

|  |  |

Apparition du spinner par fondu

|  |  |

150 ms, power2.out

|  |  |

En parallèle de la requête




Résultats

|  |  |

Réception API

|  |  |

Opacité 0 → 1 ; Y : 5 → 0 px

|  |  |

200 ms, power2.out

|  |  |

Dès réception




Résultat survolé

|  |  |

Hover

|  |  |

Fond → #F1F5F9

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Résultat sélectionné

|  |  |

Clic

|  |  |

Fond → #EFF6FF ; coche visible

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Valeur sélectionnée

|  |  |

Sélection

|  |  |

Opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat

prefers-reduced-motion : affichage et disparition par fondu de 150 ms, sans déplacement. Le spinner peut rester animé uniquement si le mouvement réduit n'est pas demandé ; sinon, utiliser un indicateur statique de chargement.

Cas particuliers

Aucune tâche trouvée : afficher « Aucun résultat » avec un fondu simple.

Aucun résultat après recherche : afficher une indication claire.

Chargement : ne jamais bloquer les autres champs.

Effacement : retour au placeholder par transition de 150 ms.

6. Sélecteur de règles groupées par catégorie

C'est une zone particulièrement importante de cet écran.

Catégories :

Retard

Tâche

Livrable

Réunion

Suivi

Chaque catégorie doit pouvoir se développer indépendamment.

La règle sélectionnée par défaut est :

Retard de 3 à 6 jours ouvrés · 5 000 FCFA

dribbble.com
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




Catégorie Retard

|  |  |

Ouverture

|  |  |

Opacité 0 → 1 ; Y : 5 → 0 px

|  |  |

180 ms, power2.out

|  |  |

0 ms




Chevron catégorie

|  |  |

Ouverture

|  |  |

Rotation 0° → 180°

|  |  |

180 ms, power2.out

|  |  |

Simultané




Liste des règles

|  |  |

Déploiement

|  |  |

Hauteur 0 → hauteur réelle ; opacité 0 → 1

|  |  |

250 ms, power2.out

|  |  |

Immédiat




Première règle

|  |  |

Déploiement

|  |  |

Y : 6 → 0 px ; opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

40 ms




Deuxième règle

|  |  |

Déploiement

|  |  |

Y : 6 → 0 px ; opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

75 ms




Badge de gravité

|  |  |

Apparition

|  |  |

Scale 0.95 → 1 ; opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

Avec la règle




Montant FCFA

|  |  |

Apparition

|  |  |

Opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

Avec la règle




Ligne survolée

|  |  |

Hover

|  |  |

Fond → #F8FAFC

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Radio sélectionné

|  |  |

Clic

|  |  |

Cercle intérieur scale 0 → 1

|  |  |

180 ms, back.out(1.4)

|  |  |

Immédiat




Ligne sélectionnée

|  |  |

Clic

|  |  |

Fond → #EFF6FF ; bordure → bleu clair

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Ancienne sélection

|  |  |

Changement

|  |  |

Fond bleu → fond blanc

|  |  |

180 ms, power2.out

|  |  |

Simultané




Catégorie secondaire

|  |  |

Déploiement

|  |  |

Hauteur 0 → hauteur réelle

|  |  |

250 ms, power2.out

|  |  |

À la demande

prefers-reduced-motion : suppression des déplacements, du scale et des rotations. Les catégories peuvent s'ouvrir instantanément ou avec un fondu de 150 ms. Le radio conserve un retour visuel statique immédiat.

Règles UX spécifiques

Une seule règle peut être sélectionnée à la fois.

Le changement de catégorie ne doit pas supprimer la sélection actuelle tant qu'une autre règle n'est pas choisie.

Les catégories peuvent être ouvertes indépendamment.

Le montant et la gravité doivent rester parfaitement lisibles.

Une sélection doit être immédiatement visible.

L'ouverture d'une catégorie ne doit pas déplacer brutalement le panneau.

Pour les animations de hauteur, utiliser une mesure réelle du contenu plutôt qu'une hauteur arbitraire.

7. Mise à jour dynamique de l'encadré informatif

L'encadré bleu est un élément central de la compréhension du processus.

Il informe la personne concernée de son droit à présenter des justifications pendant 24 heures.

Texte initial :

« Awa Koné sera notifiée et pourra se justifier pendant 24 h (jusqu'au 5 déc. à 16 h). Aucune décision n'est prise à ce stade. »

Il doit se mettre à jour lorsque :

La personne concernée change.

La règle sélectionnée change.

Le délai de justification est recalculé.

La date des faits change si elle intervient dans la logique métier.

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




Encadré informatif

|  |  |

Première apparition

|  |  |

Y : 10 → 0 px ; opacité 0 → 1

|  |  |

250 ms, power2.out

|  |  |

Après les champs




Icône information

|  |  |

Apparition

|  |  |

Scale 0.9 → 1

|  |  |

180 ms, back.out(1.2)

|  |  |

Simultané




Nom de la personne

|  |  |

Changement

|  |  |

Ancien texte opacité 1 → 0 ; nouveau texte 0 → 1

|  |  |

180 ms, power2.out

|  |  |

Sans déplacement du bloc




Date limite

|  |  |

Changement

|  |  |

Ancienne valeur → nouvelle valeur par fondu

|  |  |

200 ms, power2.out

|  |  |

Après calcul métier




Délai restant

|  |  |

Actualisation

|  |  |

Opacité 0.5 → 1

|  |  |

180 ms, power2.out

|  |  |

Avec la date




Texte explicatif

|  |  |

Actualisation

|  |  |

Fondu de remplacement

|  |  |

200 ms, power2.out

|  |  |

Simultané




Fond de l'encadré

|  |  |

Actualisation

|  |  |

#DBEAFE → #EFF6FF → #DBEAFE

|  |  |

300 ms, power2.out

|  |  |

0 ms




Hauteur du bloc

|  |  |

Texte modifié

|  |  |

Hauteur actuelle → nouvelle hauteur

|  |  |

250 ms, power2.out

|  |  |

Après mesure

prefers-reduced-motion : remplacer tous les changements de position et d'échelle par un fondu de 150 ms. Les informations actualisées doivent être immédiatement disponibles, sans attendre la transition.

Logique fonctionnelle importante

L'animation ne calcule jamais le délai.

Le calcul doit être effectué par la logique métier :

JavaScript
const deadline = calculateJustificationDeadline({
  personId,
  ruleId,
  referenceDate,
});

La date affichée doit provenir de la réponse métier ou du calcul validé côté serveur.

Il faut notamment éviter de supposer que toutes les règles disposent du même délai.

Important : la date du 5 décembre à 16 h affichée dans la maquette est une valeur d'exemple. Le calcul réel doit prendre en compte les règles de l'organisation Émetis et son fuseau horaire.

8. Champ Date des faits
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




Champ date

|  |  |

Focus

|  |  |

Bordure grise → bleue ; halo léger

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Icône calendrier

|  |  |

Hover

|  |  |

Couleur secondaire → bleu

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Calendrier

|  |  |

Ouverture

|  |  |

Opacité 0 → 1 ; Y : -6 → 0 px

|  |  |

220 ms, power3.out

|  |  |

Immédiat




Jour sélectionné

|  |  |

Clic

|  |  |

Fond bleu clair → bleu ; texte blanc

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Date affichée

|  |  |

Sélection

|  |  |

Fondu de l'ancienne valeur vers la nouvelle

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Calendrier

|  |  |

Fermeture

|  |  |

Opacité 1 → 0 ; Y : 0 → -4 px

|  |  |

150 ms, power2.in

|  |  |

Immédiat

prefers-reduced-motion : calendrier sans translation ni zoom. Affichage et fermeture par fondu de 150 ms.

9. Zone Faits constatés

Cette zone est le cœur rédactionnel du constat.

Elle doit favoriser une saisie calme, sans animation distrayante.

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




Champ

|  |  |

Focus

|  |  |

Bordure #E2E8F0 → #2563EB

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Halo du champ

|  |  |

Focus

|  |  |

Ombre 0 → halo bleu léger

|  |  |

180 ms, power2.out

|  |  |

Simultané




Placeholder

|  |  |

Première saisie

|  |  |

Opacité 1 → 0

|  |  |

150 ms, power2.out

|  |  |

Dès la saisie




Curseur

|  |  |

Focus

|  |  |

Aucun mouvement forcé

|  |  |

Natif

|  |  |

Immédiat




Compteur

|  |  |

Saisie

|  |  |

Valeur numérique mise à jour

|  |  |

Sans délai visuel artificiel

|  |  |

Immédiat




Compteur proche de la limite

|  |  |

Seuil configurable

|  |  |

Couleur secondaire → ambre

|  |  |

180 ms, power2.out

|  |  |

Dès le seuil atteint




Compteur limite atteinte

|  |  |

4000 caractères

|  |  |

Couleur ambre et état informatif

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Champ invalide

|  |  |

Validation

|  |  |

Bordure → état d'erreur ; apparition du message

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Champ corrigé

|  |  |

Saisie

|  |  |

Bordure erreur → bordure normale

|  |  |

180 ms, power2.out

|  |  |

Immédiat

prefers-reduced-motion : aucune animation de déplacement. Les bordures et couleurs changent directement ou par fondu de 150 ms.

Compteur de caractères

Valeur initiale :

0 / 4000

Comportement recommandé :

Mise à jour à chaque caractère.

Aucun effet de compteur mécanique qui retarde l'affichage.

Mise à jour du texte accessible pour les technologies d'assistance.

Blocage de la saisie au-delà de 4000 caractères.

Message explicatif si la limite est atteinte.

Ne pas animer le déplacement du compteur à chaque frappe.

10. Validation des champs obligatoires

Champs obligatoires :

Personne concernée.

Règle.

Date des faits.

Faits constatés.

Le champ Tâche liée reste facultatif.

La validation intervient au clic sur « Ouvrir le dossier ».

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




Bouton principal

|  |  |

Clic

|  |  |

État normal → état de validation

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Premier champ invalide

|  |  |

Validation

|  |  |

Bordure normale → bordure d'erreur

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Message d'erreur

|  |  |

Validation

|  |  |

Opacité 0 → 1 ; Y : -4 → 0 px

|  |  |

180 ms, power2.out

|  |  |

30 ms




Icône de validation

|  |  |

Champ valide

|  |  |

Opacité 0 → 1 ; scale 0.9 → 1

|  |  |

180 ms, back.out(1.2)

|  |  |

Immédiat




Zone de saisie invalide

|  |  |

Validation

|  |  |

Bordure → erreur ; fond très légèrement teinté

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Résumé des erreurs

|  |  |

Validation

|  |  |

Opacité 0 → 1 ; Y : -5 → 0 px

|  |  |

200 ms, power2.out

|  |  |

50 ms




Focus du premier champ invalide

|  |  |

Validation

|  |  |

Focus automatique

|  |  |

Pas de déplacement animé

|  |  |

Après validation

prefers-reduced-motion : les états d'erreur apparaissent immédiatement, avec un éventuel fondu de 150 ms. Aucun tremblement, aucun déplacement horizontal.

Principes de validation

Ne pas utiliser de secousse horizontale du formulaire.

L'interface doit rester professionnelle et non punitive.

Les messages doivent être explicites :

« Sélectionnez une personne concernée. »

« Sélectionnez une règle. »

« Indiquez la date des faits. »

« Décrivez les faits constatés. »

Le premier champ invalide reçoit automatiquement le focus.

Les erreurs doivent disparaître dès que l'utilisateur corrige le champ.

11. Envoi du formulaire et confirmation

L'utilisateur clique sur :

Ouvrir le dossier

Il faut distinguer trois phases :

Validation locale.

Envoi API.

Confirmation serveur.

L'animation ne doit jamais simuler une réussite avant la réponse effective du serveur.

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




Bouton principal

|  |  |

Clic valide

|  |  |

Fond bleu → bleu légèrement foncé

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Texte du bouton

|  |  |

Début requête

|  |  |

« Ouvrir le dossier » → texte de chargement

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Spinner

|  |  |

Début requête

|  |  |

Apparition par fondu

|  |  |

150 ms, power2.out

|  |  |

Simultané




Bouton

|  |  |

Requête en cours

|  |  |

État visuel de chargement

|  |  |

150 ms, power2.out

|  |  |

Sans bloquer le panneau




Réponse positive

|  |  |

Succès serveur

|  |  |

Spinner → coche de confirmation

|  |  |

250 ms, back.out(1.3)

|  |  |

Dès réception




Texte du bouton

|  |  |

Succès

|  |  |

Texte de chargement → « Dossier ouvert »

|  |  |

180 ms, power2.out

|  |  |

Simultané




Confirmation

|  |  |

Succès

|  |  |

Scale 0.96 → 1 ; opacité 0 → 1

|  |  |

250 ms, back.out(1.2)

|  |  |

Immédiat




Fermeture du panneau

|  |  |

Succès

|  |  |

X : 0 → 100 % ; opacité 1 → 0

|  |  |

300 ms, power2.in

|  |  |

Après confirmation




Overlay

|  |  |

Fermeture

|  |  |

Opacité 1 → 0

|  |  |

250 ms, power2.in

|  |  |

Simultané




Nouvelle ligne dans la liste

|  |  |

Succès

|  |  |

Opacité 0 → 1 ; Y : 12 → 0 px

|  |  |

350 ms, power3.out

|  |  |

Après fermeture




Mise en évidence du dossier

|  |  |

Succès

|  |  |

Fond normal → #EFF6FF → fond blanc

|  |  |

500 ms, power2.out

|  |  |

Après apparition




Badge de statut

|  |  |

Succès

|  |  |

Scale 0.9 → 1 ; opacité 0 → 1

|  |  |

200 ms, back.out(1.2)

|  |  |

Avec la ligne

prefers-reduced-motion : remplacer les déplacements et changements d'échelle par des fondus de 150 ms. La confirmation est affichée immédiatement dès le succès serveur. La fermeture et l'insertion dans la liste ne doivent pas être retardées.

Comportement technique

La requête API démarre immédiatement après validation.

Exemple de structure :

JavaScript
async function handleSubmit() {
  const errors = validateForm(formData);

  if (Object.keys(errors).length > 0) {
    setErrors(errors);
    return;
  }

  setSubmitting(true);

  try {
    const dossier = await createDossier(formData);

    setSubmitting(false);
    setCreatedDossier(dossier);
    setSuccess(true);

    // La fermeture et la mise à jour visuelle
    // sont orchestrées indépendamment de l'API.
  } catch (error) {
    setSubmitting(false);
    setSubmitError(error);
  }
}

L'état de chargement ne doit pas empêcher l'utilisateur de comprendre ce qui se passe.

En cas de succès, le nouveau dossier est ajouté à la liste avec ses informations réelles :

Référence du dossier.

Personne concernée.

Date du constat.

Règle concernée.

Montant applicable.

Statut initial.

Le statut doit être déterminé par le backend et non par l'animation.

12. Abandon avec modifications non enregistrées

Si l'utilisateur a commencé à remplir le formulaire et clique sur « Annuler », sur la croix ou sur la touche Escape, une confirmation doit être demandée.

Ne pas afficher cette confirmation si le formulaire n'a subi aucune modification.

github.com

Texte recommandé :

Abandonner le constat ?

« Les informations saisies ne seront pas enregistrées. Voulez-vous vraiment quitter ce formulaire ? »

Actions :

Continuer la saisie.

Abandonner.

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




Overlay de confirmation

|  |  |

Demande de fermeture

|  |  |

Opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Modale

|  |  |

Demande de fermeture

|  |  |

Scale 0.96 → 1 ; Y : 8 → 0 px ; opacité 0 → 1

|  |  |

250 ms, power3.out

|  |  |

Immédiat




Titre

|  |  |

Apparition

|  |  |

Opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

60 ms




Description

|  |  |

Apparition

|  |  |

Y : 5 → 0 px ; opacité 0 → 1

|  |  |

200 ms, power2.out

|  |  |

90 ms




Bouton Continuer

|  |  |

Apparition

|  |  |

Opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

120 ms




Bouton Abandonner

|  |  |

Apparition

|  |  |

Opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

150 ms




Bouton Continuer

|  |  |

Clic

|  |  |

Modale scale 1 → 0.97 ; opacité 1 → 0

|  |  |

180 ms, power2.in

|  |  |

Immédiat




Modale

|  |  |

Abandon confirmé

|  |  |

Scale 1 → 0.96 ; opacité 1 → 0

|  |  |

200 ms, power2.in

|  |  |

Immédiat




Panneau

|  |  |

Abandon confirmé

|  |  |

X : 0 → 100 % ; opacité 1 → 0

|  |  |

300 ms, power2.in

|  |  |

Après fermeture modale




Overlay principal

|  |  |

Fermeture

|  |  |

Opacité 1 → 0

|  |  |

250 ms, power2.in

|  |  |

Simultané

prefers-reduced-motion : la modale apparaît et disparaît par fondu de 150 ms maximum. Aucun changement de scale ou de position.

Règle de sécurité UX

La confirmation d'abandon doit être explicite.

Un simple clic sur « Annuler » ne doit jamais supprimer silencieusement des informations saisies.

13. Retours d'action : Toasts et notifications

Les toasts sont utilisés pour communiquer les résultats des actions sans interrompre l'utilisateur.

Cas à gérer

Situation

|  |  |

Message recommandé




Dossier créé

|  |  |

Dossier ouvert avec succès.




Erreur serveur

|  |  |

Impossible d'ouvrir le dossier. Réessayez.




Connexion perdue

|  |  |

Vérifiez votre connexion Internet.




Données actualisées

|  |  |

Les informations ont été actualisées.




Dossier déjà créé

|  |  |

Ce constat a déjà été enregistré.




Abandon confirmé

|  |  |

Saisie abandonnée.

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




Conteneur toast

|  |  |

Notification

|  |  |

Y : -12 → 0 px ; opacité 0 → 1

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

200 ms, back.out(1.3)

|  |  |

Simultané




Texte

|  |  |

Apparition

|  |  |

Opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

40 ms




Barre de progression

|  |  |

Apparition

|  |  |

Largeur 0 → 100 %

|  |  |

300 ms, power2.out

|  |  |

50 ms




Toast

|  |  |

Disparition automatique

|  |  |

Y : 0 → -6 px ; opacité 1 → 0

|  |  |

200 ms, power2.in

|  |  |

Après durée d'affichage




Toast empilé

|  |  |

Nouvelle notification

|  |  |

Décalage vertical progressif

|  |  |

200 ms, power2.out

|  |  |

Immédiat

prefers-reduced-motion : toast en apparition et disparition par fondu de 150 ms. La barre de progression peut être remplacée par une durée statique indiquée dans le composant.

Durées d'affichage recommandées

Succès : 3 500 ms.

Information : 4 000 ms.

Avertissement : 5 000 ms.

Erreur : 6 000 ms ou fermeture manuelle.

Les erreurs importantes ne doivent pas disparaître trop rapidement.

14. Micro-interactions générales

Cette partie concerne les petits mouvements qui rendent l'interface agréable au quotidien.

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

Hover

|  |  |

Fond bleu → bleu légèrement foncé

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Bouton primaire

|  |  |

Active

|  |  |

Scale 1 → 0.98

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Bouton secondaire

|  |  |

Hover

|  |  |

Fond blanc → #F8FAFC

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Icône bouton

|  |  |

Hover

|  |  |

Couleur secondaire → bleu

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Champ texte

|  |  |

Focus

|  |  |

Bordure grise → bleue

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Avatar

|  |  |

Hover

|  |  |

Bordure légère → bordure bleue

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Chevron

|  |  |

Ouverture

|  |  |

Rotation 0° → 180°

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Radio

|  |  |

Sélection

|  |  |

Scale 0 → 1

|  |  |

180 ms, back.out(1.2)

|  |  |

Immédiat




Badge

|  |  |

Apparition

|  |  |

Opacité 0 → 1 ; scale 0.95 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Bouton fermer

|  |  |

Hover

|  |  |

Fond transparent → #F1F5F9

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Icône fermer

|  |  |

Hover

|  |  |

Couleur secondaire → navy

|  |  |

150 ms, power2.out

|  |  |

Simultané




Lien interactif

|  |  |

Hover

|  |  |

Couleur secondaire → bleu

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Tooltip

|  |  |

Apparition

|  |  |

Opacité 0 → 1 ; Y : 4 → 0 px

|  |  |

180 ms, power2.out

|  |  |

Après 350 ms de survol

prefers-reduced-motion : supprimer les déplacements, rotations et changements d'échelle. Conserver uniquement les changements de couleur ou un fondu de 150 ms maximum.

15. Gestion des erreurs et des états particuliers

Il faut prévoir les états intermédiaires, notamment les problèmes de connexion et les réponses API inattendues.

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




Message erreur serveur

|  |  |

Réponse négative

|  |  |

Opacité 0 → 1 ; Y : -5 → 0 px

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Bouton principal

|  |  |

Erreur API

|  |  |

Texte chargement → texte initial

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Bouton principal

|  |  |

Erreur API

|  |  |

Spinner disparaît

|  |  |

150 ms, power2.out

|  |  |

Simultané




Champ concerné

|  |  |

Erreur métier

|  |  |

Bordure normale → bordure d'erreur

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Indicateur réseau

|  |  |

Perte de connexion

|  |  |

Opacité 0 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Nouvelle tentative

|  |  |

Reprise réseau

|  |  |

État erreur → état normal

|  |  |

200 ms, power2.out

|  |  |

Dès reprise

prefers-reduced-motion : tous les messages apparaissent par fondu de 150 ms maximum. Aucun déplacement du formulaire.

Le rouge reste réservé aux erreurs système ou de validation. Les retards métier restent en ambre, conformément à la charte SOON LEDGER.

16. Orchestration globale : Timeline GSAP

Voici l'enchaînement recommandé pour l'ouverture du panneau.

JavaScript

import gsap from "gsap";

export function animateDrawerOpen({
  overlay,
  drawer,
  title,
  fields,
  reducedMotion = false,
}) {
  if (reducedMotion) {
    gsap.set(overlay, { opacity: 1 });
    gsap.set(drawer, { x: 0, opacity: 1 });
    gsap.set([title, ...fields], { opacity: 1, y: 0 });
    return gsap.timeline();
  }

  const tl = gsap.timeline();

  tl.to(overlay, {
    opacity: 1,
    duration: 0.3,
    ease: "power2.out",
  }, 0);

  tl.fromTo(drawer,
    { x: "100%", opacity: 0.85 },
    {
      x: 0,
      opacity: 1,
      duration: 0.4,
      ease: "power3.out",
    },
    0
  );

  tl.fromTo(title,
    { y: 8, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.25,
      ease: "power3.out",
    },
    0.12
  );

  tl.fromTo(fields,
    { y: 10, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.28,
      ease: "power3.out",
      stagger: 0.045,
    },
    0.20
  );

  return tl;
}

Séquence temporelle indicative

Ouverture du panneau

Durées cumulées indicatives, en millisecondes.

Overlay

0–300 ms

Panneau latéral

0–400 ms

Titre

120–370 ms

Champs

200–580 ms

Encadré informatif

520–820 ms

Actions

560–810 ms

La chronologie est indicative. Les éléments doivent rester interactifs dès leur disponibilité.
17. Organisation recommandée dans React

Je recommande de séparer la logique métier des animations.

Structure des composants
Texte brut
components/
└── accountability/
    └── create-dossier/
        ├── CreateDossierDrawer.jsx
        ├── DrawerOverlay.jsx
        ├── DrawerHeader.jsx
        ├── PersonSelector.jsx
        ├── TaskSelector.jsx
        ├── RuleSelector.jsx
        ├── FactsDatePicker.jsx
        ├── FactsTextarea.jsx
        ├── DeadlineNotice.jsx
        ├── DrawerActions.jsx
        ├── UnsavedChangesModal.jsx
        └── DossierToast.jsx

animations/
└── accountability/
    ├── drawer.animations.js
    ├── fields.animations.js
    ├── selectors.animations.js
    ├── validation.animations.js
    ├── submission.animations.js
    ├── toast.animations.js
    └── motion.config.js
Gestion de prefers-reduced-motion
JavaScript
import { useEffect, useState } from "react";

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const update = () => setReduced(media.matches);

    update();
    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
    };
  }, []);

  return reduced;
}
Bonnes pratiques GSAP

Utiliser gsap.context() pour isoler les animations d'un composant.

Nettoyer les animations dans le retour du useEffect.

Utiliser gsap.killTweensOf() lorsqu'une nouvelle animation remplace une animation précédente sur le même élément.

Utiliser overwrite: "auto" pour éviter les conflits entre transitions.

Ne pas animer directement les propriétés React contrôlées sans coordination.

Préférer transform et opacity pour les animations d'entrée et de sortie.

Réserver les animations de hauteur aux accordéons et aux contenus dynamiques.

Ne jamais attendre une Timeline GSAP pour lancer une requête API.

18. Critères de qualité et tests de validation

Avant de considérer l'écran comme terminé, vérifier les points suivants.

Test

|  |  |

Résultat attendu




Ouverture du panneau

|  |  |

Apparition fluide depuis la droite




Fond arrière-plan

|  |  |

Assombrissement progressif et homogène




Cascade des champs

|  |  |

Apparition dans l'ordre logique




Sélecteur de personne

|  |  |

Ouverture, recherche et sélection fluides




Sélecteur de tâche

|  |  |

Recherche réactive sans blocage




Règles groupées

|  |  |

Déploiement indépendant des catégories




Changement de règle

|  |  |

Actualisation immédiate de l'encadré




Changement de personne

|  |  |

Actualisation du nom et du délai




Date des faits

|  |  |

Sélection fluide et précise




Zone de texte

|  |  |

Saisie sans latence




Validation

|  |  |

Erreurs précises et non agressives




Envoi

|  |  |

Chargement immédiat, sans fausse confirmation




Succès

|  |  |

Nouveau dossier visible dans la liste




Échec API

|  |  |

Conservation de toutes les informations saisies




Abandon

|  |  |

Confirmation si modifications non enregistrées




Toast

|  |  |

Message clair, visible et non intrusif




Clavier

|  |  |

Navigation et fermeture accessibles




Reduced motion

|  |  |

Aucun déplacement ou zoom non nécessaire

Critères de performance

Aucun blocage du thread principal par une animation.

Aucune requête différée par une Timeline.

Priorité aux animations transform et opacity.

Aucun re-render global inutile pendant les animations.

Aucun saut de mise en page (layout shift) perceptible.

Respect de la préférence système de réduction des mouvements.

Maintien d'une interaction fluide à 60 FPS sur les configurations desktop courantes.

19. Résultat UX recherché

L'expérience finale doit suivre cette progression :

Ouverture

La page Responsabilisation s'assombrit, le panneau apparaît depuis la droite.

Identification

Les champs apparaissent progressivement. Awa Koné est déjà sélectionnée.

Qualification

L'utilisateur sélectionne éventuellement une tâche et choisit une règle dans les catégories.

Constatation

Il renseigne la date et décrit les faits constatés.

Information

L'encadré bleu rappelle le délai de justification et précise qu'aucune décision n'est prise à ce stade.

Enregistrement

Le clic déclenche la validation puis la requête serveur.

Confirmation

Après confirmation du serveur, le panneau se ferme et le nouveau dossier apparaît dans la liste.

Ma recommandation de conception : privilégier des animations sobres et précises plutôt que spectaculaires. Sur cet écran, SOON LEDGER doit communiquer trois choses : la maîtrise du processus, la transparence des informations et le respect des personnes concernées. L'animation doit accompagner ces trois principes, jamais les concurrencer.