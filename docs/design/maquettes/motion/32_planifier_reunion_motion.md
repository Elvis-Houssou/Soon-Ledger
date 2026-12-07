<!-- Générée par ChatGPT le 7 décembre 2026 à partir de la maquette 32_planifier_reunion.png -->

## SPÉCIFICATION MOTION — ÉCRAN 32 : PLANIFIER UNE RÉUNION

Application : SOON LEDGER
Technologies : React + GSAP + @gsap/react
Écran : Réunions — Ouverture du panneau latéral de planification
Format : Desktop 1536 × 1024 px
Thème : Light mode

### 1. Principes généraux et architecture

L'écran repose sur une interaction en panneau latéral droit (Drawer). Le panneau apparaît au-dessus de la page Réunions, tandis que celle-ci est assombrie par un overlay semi-transparent.

#### Paramètres motion globaux

| Paramètre | Valeur |
|---|---|
| Durée minimale | 150 ms |
| Durée maximale | 600 ms |
| Easing standard | power2.out |
| Easing entrée | power3.out |
| Easing sortie | power2.in |
| Easing confirmation | back.out(1.3) |
| Décalage vertical initial | 12 à 20 px |
| Déplacement horizontal du drawer | 480 px |
| Opacité overlay | 0 → 0.48 |
| Stagger des éléments | 35 à 65 ms |
| Gestion des animations | useGSAP() |
| Nettoyage | gsap.context().revert() |

#### Architecture des composants

Texte brut
MeetingsPage
├── Sidebar
├── MeetingsHeader
├── MeetingsDashboard
├── MeetingsTabs
├── MeetingsFilters
├── MeetingsTable
├── MeetingDrawerOverlay
└── MeetingDrawer
    ├── DrawerHeader
    ├── MeetingForm
    │   ├── TitleField
    │   ├── DescriptionField
    │   ├── FrequencySelector
    │   ├── WeeklyDaySelector
    │   ├── DatePicker
    │   ├── TimeSelector
    │   ├── DurationSelector
    │   ├── LocationField
    │   ├── RemindersSection
    │   ├── TeamReminderNotice
    │   └── UpcomingDatesPreview
    └── DrawerFooter
        ├── CancelButton
        └── SubmitButton

#### Configuration GSAP recommandée

JavaScript
const MOTION = {
  drawer: {
    duration: 0.45,
    ease: "power3.out",
  },

  overlay: {
    duration: 0.35,
    ease: "power2.out",
  },

  field: {
    duration: 0.35,
    ease: "power2.out",
    stagger: 0.045,
  },

  interaction: {
    duration: 0.2,
    ease: "power2.out",
  },

  confirmation: {
    duration: 0.4,
    ease: "back.out(1.3)",
  },
};

Toutes les durées sont exprimées en secondes dans GSAP.

## 2. Ouverture du panneau latéral

L'ouverture doit donner l'impression que le formulaire arrive depuis le bord droit de l'écran.

La page Réunions reste visible derrière le panneau, mais devient progressivement inactive visuellement et fonctionnellement.

#### 2.1. Overlay et arrière-plan

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Overlay | Clic sur « Planifier une réunion » | opacity: 0 → 0.48 | 350 ms, power2.out | Immédiat |
| Arrière-plan | Apparition overlay | filter: brightness(1) → brightness(0.72) | 350 ms, power2.out | 0 ms |
| Sidebar | Ouverture drawer | Reste fixe, sans déplacement | Aucun | Aucun |
| Tableau des réunions | Ouverture drawer | Aucun déplacement ; diminution légère du contraste | 350 ms, power2.out | Simultané |
| Zone arrière-plan | Overlay actif | Désactivation des interactions et du focus clavier | Immédiat | Aucun |

Réduction des animations : overlay instantané à son opacité finale, sans filtre animé ni transition de luminosité. Les interactions de fond restent bloquées.

#### 2.2. Drawer principal

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur drawer | Ouverture | x: 480 → 0, opacity: 0 → 1 | 450 ms, power3.out | 0 ms |
| Bord gauche | Ouverture | Ombre 0 → 0 0 35px rgba(15,23,42,0.12) | 350 ms, power2.out | 50 ms |
| Fond blanc | Ouverture | Opacité 0 → 1 | 250 ms, power2.out | 0 ms |
| Coins du panneau | Ouverture | Rayon fixe de 16 px | Aucun | Aucun |
| Bouton fermeture | Drawer visible | opacity: 0 → 1, scale: 0.85 → 1 | 250 ms, back.out(1.2) | 150 ms |

Réduction des animations : drawer affiché directement en position finale, sans translation ni mise à l'échelle.

#### 2.3. Apparition du contenu

Le contenu ne doit pas apparaître simultanément avec le panneau. Il doit suivre une séquence légère pour renforcer la hiérarchie visuelle.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Titre « Planifier une réunion » | Drawer ouvert à 50 % | opacity: 0 → 1, y: 12 → 0 | 300 ms, power3.out | 120 ms |
| Bouton X | Titre visible | opacity: 0 → 1, scale: 0.85 → 1 | 200 ms, power2.out | 150 ms |
| Intitulé | Titre visible | opacity: 0 → 1, y: 12 → 0 | 300 ms, power3.out | 180 ms |
| Description | Intitulé visible | opacity: 0 → 1, y: 12 → 0 | 300 ms, power3.out | 220 ms |
| Fréquence | Description visible | opacity: 0 → 1, y: 12 → 0 | 300 ms, power3.out | 260 ms |
| Jours de semaine | Fréquence visible | opacity: 0 → 1, y: 12 → 0 | 300 ms, power3.out | 300 ms |
| Heure et durée | Jours visibles | opacity: 0 → 1, y: 12 → 0 | 300 ms, power3.out | 340 ms |
| Lieu ou lien visio | Heure et durée visibles | opacity: 0 → 1, y: 12 → 0 | 300 ms, power3.out | 380 ms |
| Section rappels | Lieu visible | opacity: 0 → 1, y: 12 → 0 | 350 ms, power3.out | 420 ms |
| Encadré informatif | Rappels visibles | opacity: 0 → 1, y: 8 → 0 | 250 ms, power2.out | 470 ms |
| Aperçu prochaines dates | Encadré visible | opacity: 0 → 1, y: 8 → 0 | 300 ms, power2.out | 500 ms |
| Pied du panneau | Drawer ouvert | opacity: 0 → 1, y: 10 → 0 | 300 ms, power2.out | 200 ms |

Réduction des animations : tous les éléments sont rendus directement à leur position et opacité finales, sans stagger.

## 3. Champs de formulaire et micro-interactions

Les champs doivent réagir rapidement aux interactions, sans provoquer de déplacements inutiles du contenu.

#### 3.1. Champs de saisie

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ Intitulé | Focus | Bordure #E2E8F0 → #2563EB | 180 ms, power2.out | Immédiat |
| Champ Intitulé | Focus | Ombre 0 → 0 0 0 3px rgba(37,99,235,0.10) | 180 ms, power2.out | Simultané |
| Champ Description | Focus | Même transition que l'intitulé | 180 ms, power2.out | Immédiat |
| Texte saisi | Saisie | Aucun mouvement, conservation du curseur | Aucun | Immédiat |
| Champ rempli | Perte de focus | Bordure bleue → bordure neutre | 180 ms, power2.out | Immédiat |
| Placeholder | Saisie | Opacité visuelle remplacée par le texte saisi | 150 ms, power2.out | Immédiat |
| Icône de champ | Focus | Couleur #64748B → #2563EB | 180 ms, power2.out | Simultané |

Réduction des animations : transitions de couleur immédiates, aucune ombre animée.

#### 3.2. Micro-interactions des champs

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ de saisie | Survol | Bordure légèrement renforcée | 150 ms, power2.out | Immédiat |
| Champ de saisie | Clic | Aucun déplacement ; focus natif | 150 ms, power2.out | Immédiat |
| Select | Survol | Fond #FFFFFF → #F8FAFC | 150 ms, power2.out | Immédiat |
| Flèche select | Ouverture | Rotation 0° → 180° | 200 ms, power2.out | Immédiat |
| Menu déroulant | Ouverture | opacity: 0 → 1, y: -5 → 0 | 180 ms, power2.out | Immédiat |
| Option menu | Survol | Fond neutre → bleu très clair | 150 ms, power2.out | Immédiat |
| Option menu | Sélection | Fond bleu clair, texte bleu | 180 ms, power2.out | Immédiat |
| Menu déroulant | Fermeture | opacity: 1 → 0, y: 0 → -4 | 150 ms, power2.in | Immédiat |

Réduction des animations : aucune translation ou rotation ; changements visuels instantanés.

## 4. Sélecteur de fréquence

Le composant comporte deux segments :

Chaque semaine

Une seule fois

Le changement de fréquence modifie dynamiquement les champs affichés.

#### 4.1. Segmented control

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Fond actif | Sélection « Chaque semaine » | Translation du curseur vers le segment gauche | 250 ms, power3.out | Immédiat |
| Fond actif | Sélection « Une seule fois » | Translation vers le segment droit | 250 ms, power3.out | Immédiat |
| Texte actif | Changement de fréquence | Couleur #0F172A → #FFFFFF | 180 ms, power2.out | Simultané |
| Texte inactif | Changement de fréquence | Couleur #FFFFFF → #0F172A | 180 ms, power2.out | Simultané |
| Icône fréquence | Changement | Couleur et opacité adaptées à l'état | 180 ms, power2.out | Simultané |
| Conteneur sélectionné | Clic | Très légère compression scale: 1 → 0.98 → 1 | 180 ms, power2.out | Immédiat |

Réduction des animations : le curseur apparaît immédiatement dans le segment sélectionné ; couleurs mises à jour sans transition.

#### 4.2. Passage de « Chaque semaine » à « Une seule fois »

Le changement doit être fluide, mais ne doit pas créer un saut vertical important dans le formulaire.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Pastilles des jours | Sélection « Une seule fois » | opacity: 1 → 0, y: 0 → -8 | 200 ms, power2.in | Immédiat |
| Conteneur jours | Fin disparition | height: auto → 0, marginBottom → 0 | 250 ms, power2.inOut | Après 100 ms |
| Sélecteur de date | Apparition | height: 0 → auto, opacity: 0 → 1, y: 8 → 0 | 300 ms, power3.out | Après 120 ms |
| Calendrier | Clic sur date | opacity: 0 → 1, scale: 0.97 → 1 | 200 ms, power2.out | Immédiat |
| Date sélectionnée | Sélection | Fond bleu, texte blanc | 180 ms, power2.out | Immédiat |
| Aperçu dates | Date modifiée | Remplacement progressif du contenu | 200 ms, power2.out | Après mise à jour des données |

#### 4.3. Passage de « Une seule fois » à « Chaque semaine »

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Sélecteur de date | Sélection hebdomadaire | opacity: 1 → 0, y: 0 → -8 | 200 ms, power2.in | Immédiat |
| Conteneur date | Disparition | height: auto → 0 | 250 ms, power2.inOut | Après 80 ms |
| Jours de semaine | Apparition | opacity: 0 → 1, y: 8 → 0 | 300 ms, power3.out | Après 120 ms |
| Pastilles | Apparition | scale: 0.92 → 1, opacity: 0 → 1 | 250 ms, back.out(1.1) | Stagger 35 ms |
| Aperçu prochaines dates | Réactivation fréquence | Mise à jour de la liste | 200 ms, power2.out | Après recalcul |

Réduction des animations pour les deux transitions : changement immédiat de visibilité et de hauteur, sans déplacement, sans stagger.

## 5. Activation des jours de semaine

Les jours sont représentés par sept pastilles :

Lun — Mar — Mer — Jeu — Ven — Sam — Dim.

Dans l'état initial, Lun et Jeu sont actifs.

#### 5.1. Interaction sur les pastilles

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Pastille inactive | Survol | Fond blanc → bleu très clair | 150 ms, power2.out | Immédiat |
| Pastille inactive | Clic | background: #FFFFFF → #2563EB | 180 ms, power2.out | Immédiat |
| Texte du jour | Activation | color: #0F172A → #FFFFFF | 180 ms, power2.out | Simultané |
| Bordure | Activation | #CBD5E1 → #2563EB | 180 ms, power2.out | Simultané |
| Pastille | Activation | scale: 1 → 1.06 → 1 | 220 ms, back.out(1.2) | Immédiat |
| Pastille active | Désactivation | Fond bleu → blanc | 180 ms, power2.out | Immédiat |
| Texte du jour | Désactivation | Blanc → #0F172A | 180 ms, power2.out | Simultané |
| Bordure | Désactivation | Bleu → #CBD5E1 | 180 ms, power2.out | Simultané |

#### 5.2. Mise à jour des prochaines dates

À chaque activation ou désactivation, le système recalcule les prochaines occurrences de la réunion.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Aperçu dates | Modification d'un jour | opacity: 1 → 0.45 | 150 ms, power2.out | Immédiat |
| Liste des dates | Résultat du calcul | Anciennes dates remplacées par les nouvelles | 250 ms, power2.out | Dès réception du calcul |
| Texte des dates | Nouvelle valeur | opacity: 0 → 1, y: 5 → 0 | 250 ms, power2.out | 50 ms |
| Conteneur aperçu | Mise à jour terminée | Opacité 0.45 → 1 | 150 ms, power2.out | Simultané |

Règle importante : le calcul des dates doit être effectué indépendamment de GSAP. L'animation ne doit jamais attendre le résultat d'une requête réseau.

Réduction des animations : remplacement instantané du texte, sans variation d'opacité.

## 6. Gestion des rappels

La section « Rappels à toute l'équipe » affiche initialement deux rappels :

30 minutes avant.

La veille.

Trois rappels maximum sont autorisés.

#### 6.1. Ajout d'un rappel

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton Ajouter un rappel | Survol | Fond blanc → bleu très clair | 150 ms, power2.out | Immédiat |
| Bouton Ajouter un rappel | Clic | scale: 1 → 0.97 → 1 | 180 ms, power2.out | Immédiat |
| Nouvelle ligne | Ajout | opacity: 0 → 1, y: 12 → 0 | 300 ms, power3.out | Immédiat |
| Icône cloche | Apparition ligne | scale: 0.8 → 1 | 220 ms, back.out(1.2) | 40 ms |
| Menu déroulant | Apparition | opacity: 0 → 1, x: 8 → 0 | 250 ms, power2.out | 60 ms |
| Bouton retirer | Apparition | opacity: 0 → 1, scale: 0.85 → 1 | 200 ms, power2.out | 100 ms |
| Bouton ajouter | Trois rappels atteints | Désactivation et diminution d'opacité | 180 ms, power2.out | Immédiat |

L'ajout doit immédiatement mettre à jour l'état React.

#### 6.2. Retrait d'un rappel

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton X | Survol | Fond neutre → gris clair | 150 ms, power2.out | Immédiat |
| Bouton X | Clic | scale: 1 → 0.85 | 150 ms, power2.out | Immédiat |
| Ligne concernée | Retrait | opacity: 1 → 0, x: 0 → 12 | 200 ms, power2.in | Immédiat |
| Ligne concernée | Fin disparition | height: auto → 0 | 250 ms, power2.inOut | Après 100 ms |
| Lignes suivantes | Réorganisation | Translation verticale vers leurs nouvelles positions | 300 ms, power3.out | Simultané |
| Bouton ajouter | Suppression d'une ligne | Réactivation si nécessaire | 180 ms, power2.out | Immédiat |

Point technique : utiliser Flip de GSAP si les lignes changent de position et si le module est disponible. Sinon, utiliser gsap.to() sur les positions calculées.

Réduction des animations : retrait immédiat de la ligne et réorganisation instantanée.

#### 6.3. Modification d'un rappel

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Menu rappel | Ouverture | opacity: 0 → 1, y: -5 → 0 | 180 ms, power2.out | Immédiat |
| Option sélectionnée | Clic | Fond blanc → bleu clair | 150 ms, power2.out | Immédiat |
| Valeur affichée | Sélection | Remplacement du texte | 150 ms, power2.out | Immédiat |
| Menu | Fermeture | opacity: 1 → 0 | 150 ms, power2.in | Immédiat |
| Aperçu | Modification | Aucune modification des dates ; contenu conservé | Aucun | Aucun |

Réduction des animations : changements instantanés.

## 7. Aperçu des prochaines dates

L'aperçu est un élément dynamique essentiel.

Exemple initial :

Jeu. 10 déc.

Lun. 14 déc.

Jeu. 17 déc.

Il dépend de la fréquence, des jours sélectionnés, de la date de départ et du fuseau horaire Afrique/Porto-Novo.

#### 7.1. Mise à jour de l'aperçu

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur | Modification fréquence | opacity: 1 → 0.5 | 150 ms, power2.out | Immédiat |
| Dates existantes | Nouveau calcul | opacity: 1 → 0 | 150 ms, power2.in | Immédiat |
| Nouvelles dates | Calcul terminé | opacity: 0 → 1, y: 5 → 0 | 250 ms, power3.out | Immédiat après calcul |
| Texte dates | Mise à jour | Ancienne valeur → nouvelle valeur | 200 ms, power2.out | 30 ms |
| Conteneur | Fin animation | opacity: 0.5 → 1 | 150 ms, power2.out | Simultané |

#### 7.2. Cas particuliers

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Aperçu vide | Aucun jour sélectionné | Apparition du message explicatif | 200 ms, power2.out | Immédiat |
| Aperçu ponctuel | Date sélectionnée | Affichage de la date unique | 250 ms, power3.out | Immédiat |
| Aperçu hebdomadaire | Changement des jours | Actualisation des trois prochaines occurrences | 250 ms, power2.out | Après calcul |
| Fuseau horaire | Changement éventuel | Mise à jour de l'heure affichée | 200 ms, power2.out | Après conversion |

Important : le fuseau horaire doit être traité côté logique métier avec une bibliothèque compatible IANA, et non par l'animation. Utiliser Africa/Porto-Novo.

Réduction des animations : tous les changements sont instantanés.

## 8. Encadré informatif des rappels

Texte :

« Tous les membres actifs reçoivent le rappel dans l'application et par e-mail ; heure de Porto-Novo. »

#### Animations

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Encadré bleu clair | Apparition du panneau | opacity: 0 → 1, y: 8 → 0 | 250 ms, power2.out | Après section rappels |
| Icône information | Apparition | scale: 0.8 → 1 | 200 ms, back.out(1.2) | 50 ms |
| Texte | Apparition | opacity: 0 → 1 | 250 ms, power2.out | 80 ms |
| Encadré | Survol | Aucun changement important ; conserver son caractère informatif | Aucun | Aucun |

Réduction des animations : affichage immédiat, sans translation ni mise à l'échelle.

## 9. Validation et gestion des erreurs

La validation intervient lors de la soumission ou lors de la perte de focus d'un champ déjà renseigné incorrectement.

Les erreurs doivent rester factuelles et discrètes. Le rouge n'est utilisé que pour les erreurs.

#### 9.1. Validation des champs

Exemples :

Intitulé obligatoire.

Au moins un jour doit être sélectionné pour une réunion hebdomadaire.

Une date doit être sélectionnée pour une réunion ponctuelle.

L'heure de début doit être valide.

Le lien de visioconférence doit respecter le format attendu si un lien est fourni.

Trois rappels maximum.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ invalide | Validation échouée | Bordure neutre → bordure rouge | 180 ms, power2.out | Immédiat |
| Champ invalide | Validation échouée | Apparition de l'ombre légère d'erreur | 180 ms, power2.out | Simultané |
| Message d'erreur | Apparition | opacity: 0 → 1, y: -5 → 0 | 200 ms, power2.out | 50 ms |
| Icône erreur | Apparition | scale: 0.8 → 1 | 180 ms, back.out(1.1) | Simultané |
| Conteneur champ | Erreur | x: 0 → -3 → 3 → 0 | 250 ms, power2.inOut | Immédiat |
| Champ corrigé | Saisie valide | Bordure rouge → bordure neutre | 180 ms, power2.out | Immédiat |
| Message d'erreur | Correction | opacity: 1 → 0, height: auto → 0 | 200 ms, power2.inOut | Immédiat |
| Autres champs | Validation échouée | Aucun déplacement global | Aucun | Aucun |

#### 9.2. Erreur de validation générale

Si plusieurs champs sont invalides :

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Premier champ invalide | Soumission | Mise en évidence de la bordure | 180 ms, power2.out | Immédiat |
| Message erreur | Validation | Apparition sous le champ | 200 ms, power2.out | 50 ms |
| Drawer | Erreur globale | Aucun déplacement | Aucun | Aucun |
| Scroll du panneau | Premier champ invalide hors écran | Défilement vers le premier champ invalide | 350 ms, power2.out | Immédiat |
| Bouton Planifier | Validation échouée | Retour à l'état normal | 180 ms, power2.out | Immédiat |

Réduction des animations : bordures et messages apparaissent immédiatement ; aucun tremblement ni scroll animé.

## 10. Soumission du formulaire

Le bouton principal « Planifier » doit communiquer clairement trois états :

État normal.

État chargement.

État succès ou erreur.

La requête réseau ne doit jamais être déclenchée par GSAP. Elle doit être exécutée immédiatement après validation.

#### 10.1. Clic sur Planifier

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton Planifier | Survol | Bleu #2563EB → #1D4ED8 | 150 ms, power2.out | Immédiat |
| Bouton Planifier | Clic | scale: 1 → 0.97 → 1 | 180 ms, power2.out | Immédiat |
| Texte bouton | Début soumission | Opacité 1 → 0 | 150 ms, power2.out | Immédiat |
| Loader | Début soumission | scale: 0.7 → 1, opacity: 0 → 1 | 180 ms, power2.out | Immédiat |
| Bouton | Chargement | Couleur légèrement assombrie, désactivation | 150 ms, power2.out | Immédiat |
| Drawer | Chargement | Reste visible et stable | Aucun | Aucun |
| Bouton | Fin requête | Loader remplacé par texte ou icône | 180 ms, power2.out | Dès réponse |

Le bouton doit être désactivé pendant la soumission pour empêcher les doubles envois.

Cependant, cette désactivation ne doit pas empêcher l'utilisateur d'interagir avec le reste de l'application si cela est pertinent.

#### 10.2. Succès de la création

Après confirmation de l'API :

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône succès | Réponse API positive | scale: 0.5 → 1, opacity: 0 → 1 | 250 ms, back.out(1.3) | Immédiat |
| Bouton Planifier | Succès | Bleu → bleu légèrement plus sombre | 150 ms, power2.out | Immédiat |
| Drawer | Succès confirmé | Fermeture du panneau | 350 ms, power2.in | Après confirmation |
| Overlay | Succès confirmé | opacity: 0.48 → 0 | 250 ms, power2.in | Simultané |
| Tableau des réunions | Succès confirmé | Nouvelle réunion ajoutée | 350 ms, power3.out | Après mise à jour des données |
| Nouvelle ligne | Ajout au tableau | opacity: 0 → 1, y: 12 → 0 | 300 ms, power3.out | Immédiat |
| Badge récurrent | Nouvelle réunion hebdomadaire | Apparition du badge bleu | 200 ms, power2.out | 50 ms |

#### 10.3. Échec de la requête

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Loader | Réponse API négative | opacity: 1 → 0 | 150 ms, power2.in | Immédiat |
| Texte bouton | Fin chargement | opacity: 0 → 1 | 150 ms, power2.out | 50 ms |
| Bouton | Échec | Retour à son état normal | 180 ms, power2.out | Immédiat |
| Message erreur | Échec | Apparition sous le formulaire | 250 ms, power2.out | 50 ms |
| Drawer | Échec | Reste ouvert | Aucun | Aucun |
| Champs | Échec | Valeurs conservées | Aucun | Aucun |

Règle fondamentale : aucune fermeture du panneau avant la confirmation effective de la création par le serveur.

## 11. Toast de confirmation

Le toast confirme que la réunion a bien été créée.

Texte recommandé :

Réunion planifiée avec succès

« Les membres de l'équipe seront informés selon les rappels configurés. »

#### 11.1. Animation du toast

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur toast | Succès API | y: -20 → 0, opacity: 0 → 1 | 350 ms, power3.out | Après succès |
| Toast | Apparition | scale: 0.96 → 1 | 350 ms, back.out(1.3) | Simultané |
| Icône validation | Apparition | scale: 0 → 1, rotation légère | 300 ms, back.out(1.4) | 50 ms |
| Titre | Apparition | opacity: 0 → 1, x: 8 → 0 | 250 ms, power2.out | 70 ms |
| Description | Apparition | opacity: 0 → 1 | 250 ms, power2.out | 100 ms |
| Barre de progression | Apparition | scaleX: 1 → 0 | 4000 ms, linear | Après apparition |
| Toast | Fermeture automatique | opacity: 1 → 0, y: 0 → -10 | 250 ms, power2.in | Après 4 secondes |
| Bouton fermeture toast | Clic | scale: 1 → 0.9, puis disparition | 180 ms, power2.in | Immédiat |

Le toast doit être accessible au lecteur d'écran via role="status" et aria-live="polite".

Réduction des animations : apparition et disparition instantanées. La durée d'affichage reste identique.

## 12. Fermeture du panneau latéral

Trois possibilités de fermeture :

Clic sur Annuler.

Clic sur la croix en haut à droite.

Clic sur l'overlay.

Si le formulaire a été modifié, une confirmation peut être demandée avant fermeture.

#### 12.1. Fermeture normale

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Contenu drawer | Fermeture | opacity: 1 → 0 | 150 ms, power2.in | Immédiat |
| Drawer | Fermeture | x: 0 → 480 | 350 ms, power2.in | Immédiat |
| Ombre drawer | Fermeture | Opacité de l'ombre 1 → 0 | 250 ms, power2.in | Simultané |
| Overlay | Fermeture | opacity: 0.48 → 0 | 300 ms, power2.in | Simultané |
| Arrière-plan | Fermeture | Retour à la luminosité normale | 300 ms, power2.out | Simultané |
| Drawer | Fin animation | Retrait du DOM ou désactivation de visibilité | Immédiat | Après fermeture |
| Focus | Fermeture | Retour au bouton d'ouverture | Immédiat | Après fermeture |

#### 12.2. Annulation avec formulaire modifié

Pour éviter une perte accidentelle des données, prévoir une confirmation.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Drawer principal | Demande fermeture | Reste en position fixe | Aucun | Aucun |
| Overlay secondaire | Confirmation | opacity: 0 → 1 | 200 ms, power2.out | Immédiat |
| Dialogue confirmation | Apparition | opacity: 0 → 1, scale: 0.96 → 1, y: 8 → 0 | 250 ms, back.out(1.2) | Immédiat |
| Bouton Continuer | Clic | Dialogue disparaît | 200 ms, power2.in | Immédiat |
| Bouton Abandonner | Clic | Dialogue disparaît puis drawer se ferme | 200 ms, power2.in | Séquentiel |

Texte recommandé :

Abandonner la planification ?

« Les informations saisies ne seront pas conservées. »

Boutons : « Continuer la modification » / « Abandonner ».

Réduction des animations : dialogue affiché directement, sans mise à l'échelle ni translation ; fermeture immédiate après confirmation.

## 13. Micro-interactions générales

#### 13.1. Boutons

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton primaire | Survol | Bleu #2563EB → #1D4ED8 | 150 ms, power2.out | Immédiat |
| Bouton primaire | Clic | scale: 1 → 0.97 → 1 | 180 ms, power2.out | Immédiat |
| Bouton secondaire | Survol | Fond blanc → #F8FAFC | 150 ms, power2.out | Immédiat |
| Bouton secondaire | Clic | scale: 1 → 0.98 → 1 | 180 ms, power2.out | Immédiat |
| Bouton désactivé | Changement d'état | Opacité 1 → 0.5 | 180 ms, power2.out | Immédiat |
| Icône bouton | Survol | Légère variation de couleur | 150 ms, power2.out | Simultané |

Réduction des animations : changements de couleur instantanés, aucune mise à l'échelle.

#### 13.2. Icônes

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Icône calendrier | Survol | Couleur secondaire → bleu | 150 ms, power2.out | Immédiat |
| Icône cloche | Survol | Rotation 0° → -8° → 0° | 250 ms, power2.out | Immédiat |
| Icône lien | Focus champ visio | Couleur grise → bleu | 180 ms, power2.out | Immédiat |
| Icône fermeture | Survol | Couleur secondaire → texte principal | 150 ms, power2.out | Immédiat |

Réduction des animations : aucune rotation, uniquement changement de couleur.

#### 13.3. États clavier et accessibilité

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ | Navigation Tab | Apparition du contour de focus | 150 ms, power2.out | Immédiat |
| Bouton | Navigation clavier | Contour de focus bleu | 150 ms, power2.out | Immédiat |
| Pastille jour | Barre espace | Activation visuelle | 180 ms, power2.out | Immédiat |
| Select | Flèches clavier | Mise à jour de l'option active | 150 ms, power2.out | Immédiat |
| Drawer | Ouverture | Piégeage du focus dans le panneau | Immédiat | Aucun |
| Drawer | Fermeture | Restauration du focus précédent | Immédiat | Aucun |

Réduction des animations : contours de focus visibles immédiatement, aucune animation de déplacement.

## 14. Architecture React + GSAP recommandée

#### 14.1. Gestion des états

Utiliser React pour les états métier et GSAP uniquement pour les animations.

JavaScript
const [isOpen, setIsOpen] = useState(false);

const [frequency, setFrequency] = useState("weekly");

const [selectedDays, setSelectedDays] = useState([
  "monday",
  "thursday",
]);

const [selectedDate, setSelectedDate] = useState(null);

const [reminders, setReminders] = useState([
  { id: crypto.randomUUID(), value: "30min" },
  { id: crypto.randomUUID(), value: "1day" },
]);

const [isSubmitting, setIsSubmitting] = useState(false);

const [errors, setErrors] = useState({});

const [showToast, setShowToast] = useState(false);

#### 14.2. Animation d'ouverture

Exemple d'implémentation :

JavaScript
const drawerRef = useRef(null);
const overlayRef = useRef(null);
const contentRef = useRef(null);

useGSAP(() => {
  if (!isOpen) return;

  const tl = gsap.timeline();

  tl.to(overlayRef.current, {
    opacity: 0.48,
    duration: 0.35,
    ease: "power2.out",
  });

  tl.fromTo(
    drawerRef.current,
    {
      x: 480,
      opacity: 0,
    },
    {
      x: 0,
      opacity: 1,
      duration: 0.45,
      ease: "power3.out",
    },
    "<"
  );

  tl.from(
    contentRef.current.children,
    {
      opacity: 0,
      y: 12,
      duration: 0.3,
      stagger: 0.045,
      ease: "power3.out",
    },
    "-=0.2"
  );

}, {
  dependencies: [isOpen],
  scope: drawerRef,
});

#### 14.3. Gestion de prefers-reduced-motion

Prévoir une seule détection globale, partagée par les composants.

JavaScript
const prefersReducedMotion =
  window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

const duration = (value) =>
  prefersReducedMotion ? 0 : value;

Dans les animations :

JavaScript
gsap.to(element, {
  x: prefersReducedMotion ? 0 : 480,
  opacity: 1,
  duration: duration(0.45),
  ease: prefersReducedMotion
    ? "none"
    : "power3.out",
});

En production, il est préférable de gérer également les changements dynamiques de cette préférence avec un listener et de centraliser cette logique dans un hook React.

#### 14.4. Règles d'implémentation essentielles

React contrôle les données. Les jours sélectionnés, les rappels, la fréquence et la date restent exclusivement gérés par React.

GSAP contrôle la présentation. Ne jamais modifier directement les données métier dans une timeline.

Aucune requête réseau dans une animation. La soumission du formulaire et le calcul des dates sont indépendants de GSAP.

Pas de délai artificiel. Ne jamais utiliser setTimeout() pour retarder une requête ou une validation dans le but de laisser une animation se terminer.

Nettoyage des timelines. Utiliser useGSAP() et ses mécanismes de nettoyage pour éviter les animations résiduelles lors du démontage.

Stabilité du formulaire. Les erreurs, ajouts de rappels et changements de fréquence ne doivent pas provoquer de sauts visuels brutaux.

Gestion du scroll. Le drawer doit conserver son propre défilement vertical, indépendamment de la page Réunions.

Protection contre les doubles soumissions. Désactiver le bouton Planifier dès le déclenchement de la requête.

## 15. Chronologie globale de l'expérience

SÉQUENCE INDICATIVE — OUVERTURE INITIALE

0–350 ms : ouverture de l'overlay

Assombrissement progressif de la page Réunions.

0–450 ms : ouverture du drawer

Translation depuis la droite et apparition du panneau.

120–450 ms : apparition du formulaire

Titre, champs, fréquence, jours et horaires.

420–750 ms : apparition des rappels

Section de rappels et encadré informatif.

500–800 ms : apparition de l'aperçu

Affichage des prochaines dates et du pied de panneau.

Les séquences peuvent se chevaucher. Le formulaire reste utilisable dès que chaque contrôle est disponible, sans attendre la fin de l'animation globale.

### 16. Checklist de recette motion

Contrôle qualité

0/16
Le drawer entre depuis la droite sans déformer la page arrière.
L'overlay assombrit correctement la page Réunions.
Le focus clavier est correctement piégé dans le drawer.
Les champs apparaissent avec un stagger léger.
Le changement de fréquence affiche le bon composant.
Les pastilles de jours réagissent immédiatement au clic.
L'aperçu recalcule les trois prochaines dates.
L'ajout d'un rappel fonctionne jusqu'à trois rappels.
Le retrait d'un rappel réorganise proprement les lignes.
Les erreurs apparaissent sans déplacement brutal du formulaire.
Le bouton Planifier empêche les doubles soumissions.
Le loader ne bloque pas la réponse de l'API.
Le toast apparaît uniquement après confirmation du serveur.
La fermeture restaure le focus sur le bouton d'ouverture.
Le mode prefers-reduced-motion fonctionne sur toutes les interactions.
Les animations sont nettoyées au démontage du composant.

Résultat attendu : une expérience de planification fluide, réactive et professionnelle, dans laquelle les animations accompagnent les actions sans jamais les ralentir. Le panneau doit donner une impression de précision et de maîtrise, fidèle à l'identité visuelle de SOON LEDGER.
