SPÉCIFICATION MOTION — SOON LEDGER
Écran : Journal financier

Technologies : React + GSAP + @gsap/react
Organisation : Émetis
Vue : Finance → Journal financier
Résolution de référence : 1536 × 1024 px
Direction artistique : SaaS B2B, light mode, sobre, fluide, professionnel.

1. Principes généraux du système motion

L'objectif est de donner à SOON LEDGER une interface vivante, réactive et élégante, sans transformer les animations en obstacles à l'utilisation.

1.1. Règles fondamentales

Paramètre

	

Spécification




Durée minimale

	

150 ms




Durée maximale

	

600 ms




Micro-interactions

	

150 à 200 ms




Transitions de composants

	

200 à 350 ms




Transitions de panneaux

	

300 à 450 ms




Entrées orchestrées

	

350 à 600 ms




Easing principal

	

power2.out




Easing secondaire

	

power3.out




Easing de sortie

	

power2.in




Easing élastique

	

À éviter pour les composants financiers




Déplacement standard

	

6 à 18 px




Scale standard

	

0.97 à 1




Opacité

	

0 à 1




Rotation

	

Réservée aux petites icônes

Règle essentielle : aucune animation ne doit retarder une action utilisateur. Une écriture doit être enregistrée dès que l'utilisateur valide l'action. GSAP ne contrôle que la présentation visuelle de la confirmation.

1.2. Accessibilité et réduction des mouvements

Détecter la préférence système :

JavaScript
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

Créer une configuration centralisée :

JavaScript
export const motionConfig = {
  reducedMotion: prefersReducedMotion,

  duration: {
    micro: 0.15,
    fast: 0.2,
    normal: 0.3,
    medium: 0.4,
    slow: 0.6,
  },

  ease: {
    enter: "power3.out",
    standard: "power2.out",
    exit: "power2.in",
  },
};

En mode prefers-reduced-motion :

Supprimer les déplacements spatiaux.

Supprimer les rotations et changements de scale.

Supprimer les animations de réordonnancement.

Conserver les changements d'état instantanés.

Autoriser une transition d'opacité très légère ou un changement visuel immédiat.

Ne jamais masquer une information jusqu'à la fin d'une animation.

2. Séquence d'entrée orchestrée

La page doit apparaître progressivement, avec une hiérarchie visuelle claire.

L'ordre d'apparition est le suivant :

Structure générale de l'application.

Barre latérale.

Barre supérieure.

Fil d'Ariane.

Titre et description.

Navigation Synthèse / Journal financier.

Cartes statistiques.

Filtres.

Tableau financier.

Panneau latéral d'enregistrement.

Le panneau latéral est ouvert dans la maquette initiale. Il doit donc faire partie de la séquence d'entrée.

Tableau — Entrée générale

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Conteneur principal

	

Montage de la page

	

Opacité 0 → 1

	

300 ms, power2.out

	

0 ms. Reduced motion : affichage immédiat




Sidebar

	

Montage

	

X -12 px, opacité 0 → X 0, opacité 1

	

350 ms, power3.out

	

0 ms. Reduced motion : sans déplacement




Logo SOON LEDGER

	

Sidebar visible

	

Opacité 0, Y -6 → opacité 1, Y 0

	

250 ms, power2.out

	

80 ms. Reduced motion : immédiat




Navigation sidebar

	

Sidebar visible

	

Opacité 0, X -8 → opacité 1, X 0

	

250 ms, power2.out

	

Stagger 35 ms. Reduced motion : affichage groupé




Organisation Émetis

	

Sidebar visible

	

Y 8, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

Après la navigation. Reduced motion : immédiat




Barre supérieure

	

Montage

	

Y -10, opacité 0 → Y 0, opacité 1

	

300 ms, power2.out

	

50 ms. Reduced motion : immédiat




Sélecteur organisation

	

Barre supérieure visible

	

Opacité 0 → 1

	

200 ms, power2.out

	

100 ms. Reduced motion : immédiat




Recherche globale

	

Barre supérieure visible

	

Opacité 0, scale 0.98 → opacité 1, scale 1

	

200 ms, power2.out

	

130 ms. Reduced motion : immédiat




Profil utilisateur

	

Barre supérieure visible

	

X 8, opacité 0 → X 0, opacité 1

	

200 ms, power2.out

	

160 ms. Reduced motion : immédiat




Fil d'Ariane

	

Contenu prêt

	

Y 8, opacité 0 → Y 0, opacité 1

	

200 ms, power2.out

	

100 ms après la barre supérieure. Reduced motion : immédiat




Titre Journal financier

	

Fil d'Ariane visible

	

Y 12, opacité 0 → Y 0, opacité 1

	

350 ms, power3.out

	

140 ms. Reduced motion : immédiat




Description

	

Titre visible

	

Y 6, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

60 ms après le titre. Reduced motion : immédiat




Onglets

	

Description visible

	

Y 8, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

80 ms après la description. Reduced motion : immédiat




Cartes statistiques

	

Données chargées

	

Y 12, opacité 0 → Y 0, opacité 1

	

300 ms, power3.out

	

Stagger 55 ms. Reduced motion : apparition groupée




Filtres

	

Cartes visibles

	

Y 8, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

100 ms après les cartes. Reduced motion : immédiat




Tableau

	

Filtres visibles

	

Opacité 0 → 1

	

300 ms, power2.out

	

80 ms après les filtres. Reduced motion : immédiat




Lignes du tableau

	

Tableau visible

	

Y 6, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

Stagger 25 ms. Reduced motion : apparition groupée




Panneau latéral

	

Page initialisée

	

X 24, opacité 0 → X 0, opacité 1

	

400 ms, power3.out

	

En parallèle avec les dernières lignes. Reduced motion : apparition immédiate




Champs du formulaire

	

Panneau visible

	

Y 8, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

Stagger 35 ms. Reduced motion : apparition groupée

2.1. Orchestration GSAP

Utiliser une timeline unique pour coordonner les éléments principaux.

JavaScript
const tl = gsap.timeline({
  defaults: {
    ease: "power3.out",
  },
});

tl.from(".sidebar", {
  x: -12,
  opacity: 0,
  duration: 0.35,
})

.from(".topbar", {
  y: -10,
  opacity: 0,
  duration: 0.3,
}, "-=0.18")

.from(".breadcrumb", {
  y: 8,
  opacity: 0,
  duration: 0.2,
}, "-=0.12")

.from(".page-heading", {
  y: 12,
  opacity: 0,
  duration: 0.35,
}, "-=0.08")

.from(".tabs", {
  y: 8,
  opacity: 0,
  duration: 0.25,
}, "-=0.12")

.from(".stat-card", {
  y: 12,
  opacity: 0,
  stagger: 0.055,
  duration: 0.3,
}, "-=0.08")

.from(".filters", {
  y: 8,
  opacity: 0,
  duration: 0.25,
}, "-=0.1")

.from(".journal-table", {
  opacity: 0,
  duration: 0.3,
}, "-=0.1")

.from(".journal-row", {
  y: 6,
  opacity: 0,
  stagger: 0.025,
  duration: 0.25,
}, "-=0.12")

.from(".entry-panel", {
  x: 24,
  opacity: 0,
  duration: 0.4,
}, "-=0.25");

En production, les animations doivent être conditionnées par la préférence de mouvement et par la disponibilité des données.

3. Barre latérale gauche

La sidebar est persistante. Elle ne doit pas être rejouée à chaque changement d'onglet ou de filtre.

Tableau — Navigation

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Élément de menu

	

Survol

	

Fond transparent → fond navy légèrement éclairci

	

180 ms, power2.out

	

Immédiat. Reduced motion : changement instantané




Icône du menu

	

Survol

	

Opacité 0.8 → 1

	

180 ms, power2.out

	

Simultané. Reduced motion : instantané




Texte du menu

	

Survol

	

Couleur secondaire → blanc

	

180 ms, power2.out

	

Simultané. Reduced motion : instantané




Élément actif

	

Changement de page

	

Fond bleu 0 → bleu #2563EB, texte secondaire → blanc

	

250 ms, power2.out

	

Immédiat. Reduced motion : changement instantané




Indicateur actif

	

Changement de page

	

Opacité 0 → 1

	

200 ms, power2.out

	

Simultané. Reduced motion : instantané




Icône active

	

Changement de page

	

Opacité 0.8 → 1, scale 0.96 → 1

	

200 ms, power2.out

	

0 ms. Reduced motion : sans scale




Logo

	

Survol

	

Légère variation de luminosité

	

180 ms, power2.out

	

Immédiat. Reduced motion : aucun effet




Organisation Émetis

	

Clic

	

Ouverture du menu contextuel avec opacité 0 → 1, Y -5 → 0

	

200 ms, power2.out

	

Immédiat. Reduced motion : apparition immédiate

Comportement : lorsqu'un utilisateur sélectionne Finance, l'état actif doit être mis à jour immédiatement. L'animation ne doit jamais retarder la navigation.

4. En-tête et navigation de page
Tableau — Barre supérieure

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Sélecteur Émetis

	

Survol

	

Fond blanc → gris très clair

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Sélecteur Émetis

	

Clic

	

Icône chevron rotation 0° → 180°

	

200 ms, power2.out

	

Simultané avec le menu. Reduced motion : sans rotation




Menu organisation

	

Ouverture

	

Opacité 0, Y -6 → opacité 1, Y 0

	

200 ms, power2.out

	

Immédiat. Reduced motion : sans déplacement




Recherche globale

	

Focus

	

Bordure #E2E8F0 → bleu #2563EB, ombre légère

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Icône recherche

	

Focus

	

Couleur secondaire → bleu

	

150 ms, power2.out

	

Simultané. Reduced motion : instantané




Notifications

	

Survol

	

Opacité 0.8 → 1

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Menu notifications

	

Clic

	

Opacité 0, Y -6 → opacité 1, Y 0

	

200 ms, power2.out

	

Immédiat. Reduced motion : apparition immédiate




Avatar

	

Survol

	

Scale 1 → 1.04

	

180 ms, power2.out

	

Immédiat. Reduced motion : sans scale




Menu profil

	

Clic

	

Opacité 0, Y -5 → opacité 1, Y 0

	

200 ms, power2.out

	

Immédiat. Reduced motion : apparition immédiate

Tableau — Onglets Synthèse / Journal financier

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Texte onglet actif

	

Clic

	

Couleur secondaire → bleu

	

200 ms, power2.out

	

Immédiat. Reduced motion : instantané




Soulignement actif

	

Changement d'onglet

	

Position X précédente → position X suivante

	

250 ms, power2.out

	

Immédiat. Reduced motion : repositionnement direct




Contenu de l'onglet

	

Changement d'onglet

	

Opacité 0 → 1

	

200 ms, power2.out

	

Après mise à jour de la vue. Reduced motion : affichage direct




Ancien contenu

	

Changement d'onglet

	

Opacité 1 → 0

	

150 ms, power2.in

	

Départ immédiat. Reduced motion : disparition immédiate

Important : les données et le contenu de la nouvelle vue ne doivent pas attendre la fin de la transition de l'ancien contenu.

5. Cartes statistiques

Les quatre cartes sont :

Total des sanctions dues.

Total des récupérations.

Total des corrections.

Dette nette (enregistrement).

Les montants doivent être présentés avec des chiffres tabulaires et un alignement constant.

Tableau — Cartes KPI

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Carte complète

	

Chargement initial

	

Y 12, opacité 0 → Y 0, opacité 1

	

300 ms, power3.out

	

Stagger 55 ms. Reduced motion : apparition groupée




Fond de carte

	

Survol

	

Blanc → gris très légèrement teinté

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Bordure

	

Survol

	

#E2E8F0 → #CBD5E1

	

180 ms, power2.out

	

Simultané. Reduced motion : instantané




Icône KPI

	

Survol

	

Scale 1 → 1.04

	

180 ms, power2.out

	

Immédiat. Reduced motion : sans scale




Valeur numérique

	

Chargement des données

	

Valeur initiale → valeur finale

	

400 ms, power2.out

	

À réception des données. Reduced motion : valeur finale immédiate




Valeur après actualisation

	

Actualisation

	

Ancienne valeur → nouvelle valeur

	

300 ms, power2.out

	

Immédiat. Reduced motion : remplacement direct




Libellé

	

Chargement

	

Opacité 0 → 1

	

200 ms, power2.out

	

Avec la carte. Reduced motion : immédiat

Pour les montants, utiliser une interpolation numérique avec gsap.to() et un objet proxy.

JavaScript
const counter = { value: previousValue };

gsap.to(counter, {
  value: newValue,
  duration: 0.4,
  ease: "power2.out",
  onUpdate: () => {
    element.textContent = formatFCFA(counter.value);
  },
});

Format attendu : 135 000 FCFA.

Ne jamais animer une dette en rouge. Les couleurs restent cohérentes avec la charte : texte foncé pour les dettes et ambre clair pour les excédents en attente d'imputation.

6. Filtres Mois, Personne et Type

Les filtres doivent donner une impression de réactivité immédiate.

Tableau — Filtres

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Conteneur filtre

	

Survol

	

Bordure #E2E8F0 → #CBD5E1

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Champ filtre

	

Focus

	

Bordure neutre → bleu #2563EB

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Icône calendrier

	

Focus

	

Couleur secondaire → bleu

	

150 ms, power2.out

	

Simultané. Reduced motion : instantané




Chevron

	

Clic

	

Rotation 0° → 180°

	

180 ms, power2.out

	

Immédiat. Reduced motion : sans rotation




Liste déroulante

	

Ouverture

	

Opacité 0, Y -5 → opacité 1, Y 0

	

200 ms, power2.out

	

Immédiat. Reduced motion : affichage direct




Option de liste

	

Survol

	

Fond blanc → bleu très clair

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Option sélectionnée

	

Sélection

	

Fond neutre → fond bleu clair

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Valeur du filtre

	

Sélection

	

Ancien libellé → nouveau libellé

	

150 ms, power2.out

	

Immédiat. Reduced motion : remplacement direct




Bouton Exporter

	

Survol

	

Fond blanc → bleu très clair

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Bouton Exporter

	

Clic

	

Scale 1 → 0.98 → 1

	

150 ms, power2.out

	

Immédiat. Reduced motion : aucun scale

6.1. Application des filtres

Lorsqu'un filtre change :

Mettre immédiatement à jour l'état React.

Déclencher la requête de récupération des données.

Conserver l'ancien tableau tant que les nouvelles données ne sont pas disponibles, avec un indicateur de chargement discret.

Remplacer les lignes dès réception.

Ne pas bloquer les autres filtres.

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Indicateur de chargement

	

Requête en cours

	

Opacité 0 → 1

	

150 ms, power2.out

	

Immédiat. Reduced motion : indicateur statique




Anciennes lignes

	

Nouvelles données disponibles

	

Opacité 1 → 0

	

150 ms, power2.in

	

Avant remplacement. Reduced motion : disparition immédiate




Nouvelles lignes

	

Données reçues

	

Opacité 0 → 1

	

200 ms, power2.out

	

Stagger 20 ms. Reduced motion : apparition groupée




Pagination

	

Changement de résultat

	

Ancien compteur → nouveau compteur

	

180 ms, power2.out

	

Simultané. Reduced motion : remplacement direct

7. Tableau chronologique des écritures

Le tableau constitue le cœur de l'écran.

Chaque écriture possède :

Une date et une heure.

Une personne.

Un type.

Un montant signé.

Une référence.

Un auteur.

Tableau — Composants du journal

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Ligne complète

	

Chargement

	

Opacité 0, Y 6 → opacité 1, Y 0

	

250 ms, power2.out

	

Stagger 25 ms. Reduced motion : apparition groupée




Ligne

	

Survol

	

Fond blanc → #F8FAFC

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Cellule personne

	

Survol

	

Couleur foncée → bleu

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Pastille Sanction due

	

Apparition

	

Opacité 0 → 1

	

180 ms, power2.out

	

Avec la ligne. Reduced motion : immédiat




Pastille Récupération

	

Apparition

	

Opacité 0 → 1

	

180 ms, power2.out

	

Avec la ligne. Reduced motion : immédiat




Pastille Correction

	

Apparition

	

Opacité 0 → 1

	

180 ms, power2.out

	

Avec la ligne. Reduced motion : immédiat




Pastille Annulation

	

Apparition

	

Opacité 0 → 1

	

180 ms, power2.out

	

Avec la ligne. Reduced motion : immédiat




Montant signé

	

Apparition

	

Opacité 0 → 1

	

200 ms, power2.out

	

Avec la ligne. Reduced motion : immédiat




Référence

	

Survol

	

Couleur secondaire → bleu si lien interactif

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Auteur

	

Apparition

	

Opacité 0 → 1

	

180 ms, power2.out

	

Avec la ligne. Reduced motion : immédiat




Pagination

	

Apparition

	

Opacité 0 → 1

	

200 ms, power2.out

	

Après le tableau. Reduced motion : immédiat




Bouton page active

	

Changement de page

	

Fond blanc → bleu, texte foncé → blanc

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané

7.1. Insertion d'une nouvelle écriture en tête du journal

C'est l'une des interactions les plus importantes de SOON LEDGER.

Lorsqu'une nouvelle écriture est enregistrée avec succès, elle doit apparaître en première position du journal chronologique.

Exemple :

Une récupération de 20 000 FCFA vient d'être enregistrée pour Awa Koné.

La ligne apparaît immédiatement au-dessus de l'ancienne première écriture.

Comportement attendu

Nouvelle ligne : Récupération.

Personne : Awa Koné.

Montant : − 20 000 FCFA.

Référence : Virement du 4 déc. 2026.

Auteur : Joël Agbo.

Tableau — Insertion dynamique

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Nouvelle ligne

	

Confirmation serveur

	

Opacité 0, Y -12 → opacité 1, Y 0

	

300 ms, power3.out

	

Immédiat après confirmation. Reduced motion : insertion instantanée




Fond de nouvelle ligne

	

Insertion

	

Bleu très clair → blanc

	

500 ms, power2.out

	

Après insertion. Reduced motion : fond blanc directement




Ancienne première ligne

	

Insertion

	

Position initiale → position suivante

	

300 ms, power2.out

	

Simultanément. Reduced motion : repositionnement direct




Autres lignes

	

Insertion

	

Anciennes positions → nouvelles positions

	

300 ms, power2.out

	

Animation FLIP. Reduced motion : réorganisation instantanée




Valeur du compteur

	

Confirmation

	

Ancienne valeur → nouvelle valeur

	

300 ms, power2.out

	

Après actualisation. Reduced motion : remplacement direct




Notification de succès

	

Confirmation

	

Opacité 0, Y -8 → opacité 1, Y 0

	

250 ms, power2.out

	

Simultanément. Reduced motion : apparition immédiate

Point technique important : utiliser le principe FLIP (First, Last, Invert, Play) pour réorganiser les lignes sans provoquer de déplacement brutal.

JavaScript
const state = Flip.getState(".journal-row");

// Mise à jour des données React
setEntries(updatedEntries);

requestAnimationFrame(() => {
  Flip.from(state, {
    duration: 0.3,
    ease: "power2.out",
    absolute: false,
    stagger: 0.015,
  });
});

Le tri doit être effectué sur la date effective de l'écriture, et non simplement sur l'ordre d'arrivée des requêtes.

Une nouvelle écriture ne doit être ajoutée en tête que si elle appartient aux filtres actifs.

8. Écriture annulée : traitement visuel

Une annulation ne doit pas supprimer l'écriture d'origine.

Elle doit conserver la trace de l'opération et permettre de comprendre le lien entre l'écriture initiale et son annulation.

Dans le tableau :

Le libellé Annulation apparaît dans une pastille grise.

Le montant de l'écriture annulée est barré.

La référence d'origine est barrée.

Un lien bleu permet d'accéder à l'écriture d'annulation.

Tableau — Annulation

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Écriture d'origine

	

Annulation confirmée

	

État normal → état annulé

	

250 ms, power2.out

	

Immédiat. Reduced motion : changement direct




Montant d'origine

	

Annulation confirmée

	

Text-decoration none → line-through

	

200 ms, power2.out

	

Simultanément. Reduced motion : barré immédiatement




Référence d'origine

	

Annulation confirmée

	

Texte normal → texte barré

	

200 ms, power2.out

	

Simultanément. Reduced motion : barré immédiatement




Pastille Annulation

	

Nouvelle écriture d'annulation

	

Opacité 0 → 1

	

200 ms, power2.out

	

Après confirmation. Reduced motion : immédiat




Lien vers annulation

	

Confirmation

	

Opacité 0, Y 4 → opacité 1, Y 0

	

200 ms, power2.out

	

Après la pastille. Reduced motion : immédiat




Nouvelle écriture d'annulation

	

Confirmation

	

Opacité 0, Y -8 → opacité 1, Y 0

	

300 ms, power2.out

	

Insertion en tête. Reduced motion : insertion immédiate

Ne pas utiliser de rouge pour représenter une écriture annulée. Le barré, le gris et le lien de référence suffisent.

9. Panneau latéral « Enregistrer une écriture »

Le panneau latéral est une zone fonctionnelle importante.

Il doit être traité comme un véritable drawer, avec une ouverture fluide et une fermeture propre.

9.1. Ouverture du panneau

Le panneau peut être ouvert depuis :

Le bouton d'ajout d'une écriture.

Une action contextuelle.

Un accès direct depuis une autre vue.

Tableau — Ouverture

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Overlay éventuel

	

Ouverture

	

Opacité 0 → 0.25

	

250 ms, power2.out

	

0 ms. Reduced motion : apparition immédiate




Panneau latéral

	

Ouverture

	

X 100% → X 0

	

400 ms, power3.out

	

Immédiat. Reduced motion : apparition sans translation




Bordure du panneau

	

Ouverture

	

Ombre 0 → ombre légère

	

300 ms, power2.out

	

Simultanément. Reduced motion : état final immédiat




Titre

	

Panneau visible

	

Opacité 0, Y 6 → opacité 1, Y 0

	

250 ms, power2.out

	

100 ms. Reduced motion : immédiat




Bouton fermeture

	

Panneau visible

	

Opacité 0 → 1

	

200 ms, power2.out

	

120 ms. Reduced motion : immédiat




Segments de type

	

Panneau visible

	

Y 8, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

140 ms. Reduced motion : immédiat




Champs du formulaire

	

Panneau visible

	

Y 8, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

Stagger 30 ms. Reduced motion : apparition groupée




Encadré informatif

	

Formulaire visible

	

Opacité 0 → 1

	

250 ms, power2.out

	

Après les champs. Reduced motion : immédiat




Boutons d'action

	

Panneau visible

	

Y 6, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

180 ms. Reduced motion : immédiat

Important : les champs ne doivent pas devenir interactifs uniquement après la fin de leur animation. Ils doivent être disponibles dès l'ouverture fonctionnelle du panneau.

9.2. Fermeture du panneau
Tableau — Fermeture

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Champs du formulaire

	

Fermeture

	

Opacité 1 → 0

	

150 ms, power2.in

	

Immédiat. Reduced motion : disparition directe




Boutons

	

Fermeture

	

Opacité 1 → 0

	

150 ms, power2.in

	

Simultanément. Reduced motion : immédiat




Panneau latéral

	

Fermeture

	

X 0 → X 100%

	

350 ms, power2.in

	

Après le départ du contenu. Reduced motion : disparition immédiate




Overlay

	

Fermeture

	

Opacité 0.25 → 0

	

250 ms, power2.in

	

Simultanément. Reduced motion : disparition immédiate




Contenu principal

	

Fermeture

	

Aucun déplacement structurel nécessaire

	

—

	

Reste disponible pendant la fermeture

La fermeture peut être déclenchée par :

Le bouton X.

Le bouton Annuler.

La touche Échap.

Un clic sur l'overlay, si les règles de formulaire l'autorisent.

Si le formulaire contient des modifications non enregistrées, demander une confirmation avant de perdre les données saisies.

10. Bascule entre Récupération, Correction et Annulation

C'est le comportement spécifique le plus important du formulaire.

Les trois types d'écriture ne doivent pas simplement changer de couleur. Ils doivent réellement modifier les champs disponibles, les libellés, les informations et les règles de validation.

10.1. Récupération

Champs attendus :

Personne.

Dette restante.

Montant récupéré.

Référence.

Pièce justificative PDF.

Note facultative.

10.2. Correction

Champs attendus :

Personne.

Montant de correction.

Sens de l'ajustement, si nécessaire.

Référence.

Pièce justificative.

Note explicative.

Une correction doit conserver la traçabilité de l'écriture concernée.

10.3. Annulation

Champs attendus :

Écriture à annuler.

Personne associée, affichée en lecture seule.

Montant de l'écriture concernée, affiché en lecture seule.

Motif.

Pièce justificative facultative.

L'annulation ne doit pas être présentée comme une suppression.

Tableau — Bascule des segments

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Segment Récupération

	

Sélection

	

Fond neutre → vert clair, texte foncé → vert foncé

	

200 ms, power2.out

	

Immédiat. Reduced motion : changement instantané




Segment Correction

	

Sélection

	

Fond neutre → gris clair, texte foncé conservé

	

200 ms, power2.out

	

Immédiat. Reduced motion : changement instantané




Segment Annulation

	

Sélection

	

Fond neutre → gris clair, texte foncé conservé

	

200 ms, power2.out

	

Immédiat. Reduced motion : changement instantané




Ancien segment actif

	

Changement

	

Fond actif → fond neutre

	

180 ms, power2.out

	

Simultanément. Reduced motion : instantané




Indicateur de sélection

	

Changement

	

Ancienne position → nouvelle position

	

220 ms, power2.out

	

Simultanément. Reduced motion : repositionnement direct




Champs supprimés

	

Changement de type

	

Opacité 1, Y 0 → opacité 0, Y -4

	

150 ms, power2.in

	

Immédiat. Reduced motion : disparition directe




Nouveaux champs

	

Changement de type

	

Opacité 0, Y 6 → opacité 1, Y 0

	

250 ms, power2.out

	

Après retrait des anciens champs. Reduced motion : affichage direct




Libellés

	

Changement de type

	

Ancien libellé → nouveau libellé

	

180 ms, power2.out

	

Simultanément. Reduced motion : remplacement direct




Informations complémentaires

	

Changement de type

	

Opacité 0 → 1

	

200 ms, power2.out

	

Après les champs. Reduced motion : immédiat




Bouton Enregistrer

	

Changement de type

	

Libellé conservé, état et validation actualisés

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané

10.4. Cas particulier : passage à Annulation

Lorsqu'on sélectionne Annulation :

Le champ de sélection de la personne peut être remplacé par une sélection d'écriture.

La personne concernée devient une information en lecture seule.

Le montant d'origine est affiché.

Le champ motif devient visible.

Le bouton conserve son libellé Enregistrer.

Les validations sont adaptées à l'annulation.

L'utilisateur doit comprendre qu'il crée une nouvelle écriture inverse, sans effacer l'historique initial.

Règle UX : conserver les valeurs saisies dans chaque type d'écriture pendant la navigation entre les segments, tant que le formulaire n'est pas abandonné.

11. Interactions des champs du formulaire
Tableau — Champs standards

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Champ Personne

	

Focus

	

Bordure grise → bordure bleue

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Champ Personne

	

Ouverture liste

	

Opacité 0, Y -5 → opacité 1, Y 0

	

200 ms, power2.out

	

Immédiat. Reduced motion : affichage direct




Option Awa Koné

	

Survol

	

Fond blanc → bleu très clair

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Option sélectionnée

	

Sélection

	

Fond bleu très clair → état sélectionné

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Dette restante

	

Sélection personne

	

Opacité 0 → 1

	

200 ms, power2.out

	

Après sélection. Reduced motion : immédiat




Champ Montant

	

Focus

	

Bordure neutre → bleu

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Champ Montant

	

Saisie

	

Valeur actualisée sans transition spatiale

	

Instantané

	

À chaque saisie. Reduced motion : identique




Champ Référence

	

Focus

	

Bordure neutre → bleu

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Zone PDF

	

Survol

	

Bordure grise → bleu clair

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Zone PDF

	

Glisser-déposer

	

Fond neutre → bleu très clair

	

180 ms, power2.out

	

Pendant le drag. Reduced motion : changement instantané




Icône PDF

	

Fichier ajouté

	

Icône de dépôt → icône document

	

200 ms, power2.out

	

Immédiat. Reduced motion : remplacement direct




Nom fichier

	

Fichier ajouté

	

Opacité 0, Y 5 → opacité 1, Y 0

	

200 ms, power2.out

	

Après validation du fichier. Reduced motion : immédiat




Zone PDF

	

Suppression fichier

	

Nom et icône → opacité 0

	

150 ms, power2.in

	

Immédiat. Reduced motion : disparition directe




Zone Note

	

Focus

	

Bordure neutre → bleu

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Encadré informatif

	

Chargement

	

Opacité 0 → 1

	

200 ms, power2.out

	

Avec le formulaire. Reduced motion : immédiat

11.1. Validation des champs

Ne pas utiliser de grandes animations d'erreur.

Les erreurs doivent être sobres, localisées et explicites.

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Bordure champ invalide

	

Validation échouée

	

Bordure neutre → bordure d'erreur

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Message d'erreur

	

Validation échouée

	

Opacité 0, Y -3 → opacité 1, Y 0

	

180 ms, power2.out

	

Sous le champ. Reduced motion : immédiat




Icône de validation

	

Champ valide

	

Opacité 0 → 1

	

150 ms, power2.out

	

Immédiat. Reduced motion : immédiat




Message d'erreur résolu

	

Saisie correcte

	

Opacité 1 → 0

	

150 ms, power2.in

	

Immédiat. Reduced motion : disparition directe




Focus automatique

	

Soumission invalide

	

Focus sur le premier champ invalide

	

Aucun mouvement forcé

	

Immédiat. Reduced motion : identique

12. Boutons Annuler et Enregistrer

Ces deux boutons doivent être immédiatement réactifs.

Tableau — Boutons d'action

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Bouton Annuler

	

Survol

	

Fond blanc → gris clair

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Bouton Annuler

	

Clic

	

Scale 1 → 0.98 → 1

	

150 ms, power2.out

	

Immédiat. Reduced motion : sans scale




Bouton Enregistrer

	

Survol

	

Bleu → bleu légèrement plus foncé

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Bouton Enregistrer

	

Clic

	

Scale 1 → 0.98 → 1

	

150 ms, power2.out

	

Immédiat. Reduced motion : sans scale




Bouton Enregistrer

	

Soumission

	

Libellé Enregistrer → indicateur de chargement

	

180 ms, power2.out

	

Immédiat. Reduced motion : remplacement direct




Bouton Enregistrer

	

Soumission en cours

	

Désactivation temporaire pour éviter les doubles soumissions

	

Instantané

	

Immédiat. Reduced motion : identique




Bouton Enregistrer

	

Succès

	

Indicateur → icône de confirmation

	

200 ms, power2.out

	

Après réponse serveur. Reduced motion : remplacement direct




Bouton Enregistrer

	

Erreur

	

Indicateur → état normal

	

180 ms, power2.out

	

Après réponse serveur. Reduced motion : immédiat

Important : l'indicateur de chargement ne doit jamais empêcher l'utilisateur de comprendre que son action est en cours. Les autres parties de l'application restent utilisables.

13. Retours d'action : succès et erreurs

SOON LEDGER est un outil de traçabilité financière. Les retours d'action doivent être clairs et factuels.

13.1. Succès d'enregistrement

Après confirmation du serveur :

Afficher une notification de succès.

Fermer le panneau latéral.

Insérer la nouvelle écriture dans le journal.

Actualiser les statistiques.

Conserver les filtres actifs si la nouvelle écriture leur correspond.

Tableau — Succès

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Notification succès

	

Réponse serveur positive

	

Y -8, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

Immédiat. Reduced motion : apparition directe




Icône succès

	

Notification visible

	

Opacité 0 → 1

	

180 ms, power2.out

	

Simultanément. Reduced motion : immédiat




Texte notification

	

Notification visible

	

Opacité 0 → 1

	

180 ms, power2.out

	

40 ms. Reduced motion : immédiat




Panneau latéral

	

Enregistrement réussi

	

X 0 → X 100%

	

350 ms, power2.in

	

Immédiat après confirmation. Reduced motion : fermeture directe




Nouvelle ligne

	

Enregistrement réussi

	

Y -12, opacité 0 → Y 0, opacité 1

	

300 ms, power3.out

	

Dès disponibilité des données. Reduced motion : insertion directe




KPI

	

Actualisation

	

Ancienne valeur → nouvelle valeur

	

300 ms, power2.out

	

Après réception des données. Reduced motion : remplacement direct




Notification

	

Fin de durée d'affichage

	

Opacité 1 → 0, Y 0 → Y -5

	

200 ms, power2.in

	

Après 3 à 4 secondes. Reduced motion : disparition directe

13.2. Erreur d'enregistrement

Exemples :

Problème réseau.

Erreur serveur.

Écriture déjà enregistrée.

Pièce justificative invalide.

Montant non conforme.

Tableau — Erreurs

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Notification erreur

	

Réponse serveur négative

	

Y -8, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

Immédiat. Reduced motion : apparition directe




Message erreur

	

Erreur serveur

	

Opacité 0 → 1

	

180 ms, power2.out

	

Simultanément. Reduced motion : immédiat




Bouton Enregistrer

	

Erreur

	

Chargement → état normal

	

150 ms, power2.out

	

Immédiat. Reduced motion : remplacement direct




Formulaire

	

Erreur

	

Conservation intégrale des valeurs

	

Aucun déplacement

	

Immédiat. Reduced motion : identique




Champ concerné

	

Erreur de validation

	

Bordure neutre → bordure d'erreur

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Notification

	

Fermeture

	

Opacité 1 → 0

	

180 ms, power2.in

	

Sur clic. Reduced motion : disparition directe

Le panneau ne doit pas se fermer si l'enregistrement échoue.

Le rouge doit être réservé aux erreurs système ou aux véritables erreurs de validation. Une dette ou une écriture annulée ne constitue pas une erreur.

14. Squelettes de chargement

Les skeletons doivent apparaître uniquement lorsque les données ne sont pas encore disponibles.

Éviter les grands écrans vides.

14.1. Skeleton des cartes statistiques

Aperçu du skeleton KPI

Chargement
Les dimensions correspondent aux cartes finales pour éviter les déplacements de mise en page.
Tableau — Skeleton KPI

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Conteneur KPI

	

Chargement

	

Opacité 0 → 1

	

200 ms, power2.out

	

Immédiat. Reduced motion : immédiat




Placeholder libellé

	

Chargement

	

Opacité 0.45 → 0.8 → 0.45

	

600 ms, boucle douce

	

En continu. Reduced motion : gris statique




Placeholder montant

	

Chargement

	

Opacité 0.45 → 0.8 → 0.45

	

600 ms, boucle douce

	

En continu. Reduced motion : gris statique




Remplacement skeleton

	

Données reçues

	

Opacité 1 → 0

	

150 ms, power2.in

	

Immédiat. Reduced motion : remplacement direct




Vraie donnée

	

Données reçues

	

Opacité 0 → 1

	

200 ms, power2.out

	

Après retrait du skeleton. Reduced motion : immédiat

14.2. Skeleton du journal

Aperçu du tableau en chargement

Les lignes skeleton reprennent exactement les colonnes du journal réel.
Tableau — Skeleton journal

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




En-tête tableau

	

Chargement

	

Opacité 0 → 1

	

200 ms, power2.out

	

Immédiat. Reduced motion : immédiat




Lignes skeleton

	

Chargement

	

Opacité 0 → 1

	

200 ms, power2.out

	

Stagger 25 ms. Reduced motion : apparition groupée




Placeholder texte

	

Chargement

	

Variation d'opacité 0.45 → 0.8

	

600 ms, boucle

	

Simultané. Reduced motion : statique




Placeholder pastille

	

Chargement

	

Opacité 0.45 → 0.8

	

600 ms, boucle

	

Simultané. Reduced motion : statique




Tableau réel

	

Réception données

	

Skeleton → contenu réel

	

200 ms, power2.out

	

Après chargement. Reduced motion : remplacement immédiat

14.3. Skeleton du formulaire

Lorsqu'une personne est sélectionnée et que la dette restante est calculée depuis le serveur, le montant de la dette peut avoir son propre skeleton.

Il ne faut pas bloquer la saisie du montant de récupération pendant ce chargement, sauf si une règle métier exige explicitement cette information.

15. État vide

L'état vide apparaît lorsqu'aucune écriture ne correspond aux filtres ou lorsque le journal est encore vierge.

Il faut distinguer deux situations.

Cas A : journal réellement vide

Aucune écriture n'a encore été enregistrée.

Cas B : aucun résultat

Des écritures existent, mais les filtres actifs ne retournent aucun résultat.

Tableau — État vide

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Zone vide

	

Aucune donnée

	

Opacité 0, Y 8 → opacité 1, Y 0

	

300 ms, power2.out

	

Après réponse serveur. Reduced motion : apparition directe




Icône illustrative

	

Zone visible

	

Opacité 0 → 1

	

200 ms, power2.out

	

50 ms. Reduced motion : immédiat




Titre

	

Zone visible

	

Y 5, opacité 0 → Y 0, opacité 1

	

200 ms, power2.out

	

80 ms. Reduced motion : immédiat




Description

	

Titre visible

	

Opacité 0 → 1

	

200 ms, power2.out

	

60 ms. Reduced motion : immédiat




Bouton action

	

Description visible

	

Y 5, opacité 0 → Y 0, opacité 1

	

200 ms, power2.out

	

80 ms. Reduced motion : immédiat




Bouton Réinitialiser filtres

	

Aucun résultat

	

Opacité 0 → 1

	

180 ms, power2.out

	

Immédiat. Reduced motion : immédiat

Exemples de textes :

Journal vide

« Aucune écriture enregistrée pour le moment. »

« Les écritures financières enregistrées par votre organisation apparaîtront ici. »

Bouton : « Enregistrer une écriture ».

Aucun résultat

« Aucune écriture ne correspond à ces filtres. »

« Modifiez vos critères pour consulter d'autres écritures. »

Bouton : « Réinitialiser les filtres ».

16. Réordonnancement et apparition/disparition des écritures

Les animations doivent accompagner les changements de données sans créer de confusion.

Tableau — Gestion dynamique des lignes

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Nouvelle ligne

	

Ajout

	

Y -12, opacité 0 → Y 0, opacité 1

	

300 ms, power3.out

	

Immédiat après confirmation. Reduced motion : immédiat




Ligne modifiée par changement de données

	

Actualisation

	

Position initiale → position finale

	

300 ms, power2.out

	

FLIP. Reduced motion : repositionnement direct




Ligne retirée de la vue filtrée

	

Changement de filtre

	

Opacité 1 → 0

	

150 ms, power2.in

	

Avant remplacement. Reduced motion : retrait direct




Ligne affichée après filtre

	

Changement de filtre

	

Opacité 0 → 1

	

200 ms, power2.out

	

Après récupération des données. Reduced motion : immédiat




Ligne annulée

	

Annulation

	

Texte et montant → barrés

	

200 ms, power2.out

	

Après confirmation. Reduced motion : barré direct




Ligne sélectionnée

	

Clic

	

Fond blanc → bleu très clair

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Ligne désélectionnée

	

Clic extérieur

	

Fond bleu très clair → blanc

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané

Attention : le réordonnancement ne doit pas être exécuté sur les lignes qui ne sont plus visibles ou qui ne correspondent plus aux filtres.

17. Transitions entre les vues de l'application

Le journal financier peut être quitté pour accéder à :

Synthèse.

Vue d'ensemble.

Tâches.

Projets.

Revues.

Responsabilisation.

Règlement.

Membres.

Paramètres.

Les transitions doivent rester cohérentes à travers l'application.

Tableau — Navigation entre vues

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Ancienne vue

	

Navigation

	

Opacité 1 → 0

	

150 ms, power2.in

	

Immédiat. Reduced motion : retrait direct




Nouvelle vue

	

Navigation

	

Opacité 0 → 1

	

250 ms, power2.out

	

Dès que le nouveau contenu est prêt. Reduced motion : affichage direct




Titre de la nouvelle vue

	

Navigation

	

Y 6, opacité 0 → Y 0, opacité 1

	

250 ms, power2.out

	

Avec la vue. Reduced motion : immédiat




Sidebar

	

Navigation

	

Aucun changement structurel

	

—

	

Toujours persistante




Menu actif

	

Navigation

	

Fond neutre → bleu

	

200 ms, power2.out

	

Immédiat. Reduced motion : instantané




Fil d'Ariane

	

Navigation

	

Ancien texte → nouveau texte

	

180 ms, power2.out

	

Immédiat. Reduced motion : remplacement direct




Panneau latéral

	

Navigation

	

X 0 → X 100%

	

300 ms, power2.in

	

Si ouvert. Reduced motion : fermeture directe

Les transitions doivent être suffisamment rapides pour que l'utilisateur ait l'impression de naviguer dans une application native.

18. Micro-interactions générales

Les micro-interactions contribuent à la qualité perçue de l'interface.

Elles doivent rester discrètes et cohérentes.

Tableau — Survol, focus et clic

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Bouton primaire

	

Survol

	

Bleu #2563EB → bleu légèrement foncé

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Bouton secondaire

	

Survol

	

Blanc → gris clair

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Bouton

	

Clic

	

Scale 1 → 0.98 → 1

	

150 ms, power2.out

	

Immédiat. Reduced motion : sans scale




Icône interactive

	

Survol

	

Opacité 0.7 → 1

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Icône chevron

	

Clic

	

Rotation 0° → 180°

	

200 ms, power2.out

	

Immédiat. Reduced motion : sans rotation




Champ input

	

Focus

	

Bordure grise → bleue

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Champ input

	

Blur

	

Bordure bleue → grise

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Lien

	

Survol

	

Texte foncé → bleu

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Carte

	

Survol

	

Ombre légère → ombre légèrement renforcée

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Ligne de tableau

	

Survol

	

Fond blanc → #F8FAFC

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Checkbox

	

Clic

	

Cercle vide → fond bleu avec coche

	

180 ms, power2.out

	

Immédiat. Reduced motion : remplacement direct




Switch

	

Clic

	

Curseur position initiale → position finale

	

200 ms, power2.out

	

Immédiat. Reduced motion : déplacement direct




Tooltip

	

Survol prolongé

	

Opacité 0, Y 4 → opacité 1, Y 0

	

180 ms, power2.out

	

Après délai d'apparition. Reduced motion : immédiat




Focus clavier

	

Tabulation

	

Outline invisible → outline bleu

	

Instantané

	

Immédiat. Reduced motion : identique

Ne pas supprimer les indicateurs de focus clavier pour privilégier le design.

19. Pagination

La pagination doit donner une sensation de changement de contenu sans animation excessive.

Tableau — Pagination

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Bouton page

	

Survol

	

Fond blanc → gris clair

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané




Page active

	

Changement

	

Fond blanc → bleu

	

180 ms, power2.out

	

Immédiat. Reduced motion : instantané




Anciennes lignes

	

Changement de page

	

Opacité 1 → 0

	

150 ms, power2.in

	

Immédiat. Reduced motion : retrait direct




Nouvelles lignes

	

Chargement terminé

	

Opacité 0, Y 5 → opacité 1, Y 0

	

200 ms, power2.out

	

Stagger 20 ms. Reduced motion : apparition groupée




Compteur de résultats

	

Changement

	

Ancien compteur → nouveau compteur

	

180 ms, power2.out

	

Simultané. Reduced motion : remplacement direct




Bouton précédent/suivant

	

Désactivation

	

Opacité 1 → 0.4

	

150 ms, power2.out

	

Immédiat. Reduced motion : instantané

20. Gestion des animations GSAP dans React

Pour éviter les conflits entre React et GSAP, je recommande une organisation par composants.

Texte brut
src/
├── components/
│   └── finance/
│       └── journal/
│           ├── JournalPage.jsx
│           ├── JournalHeader.jsx
│           ├── JournalTabs.jsx
│           ├── JournalStats.jsx
│           ├── JournalFilters.jsx
│           ├── JournalTable.jsx
│           ├── JournalRow.jsx
│           ├── EntryDrawer.jsx
│           ├── EntryTypeSelector.jsx
│           ├── EntryForm.jsx
│           ├── EntryAttachment.jsx
│           ├── EntryFeedback.jsx
│           ├── JournalSkeleton.jsx
│           └── JournalEmptyState.jsx
│
├── hooks/
│   └── motion/
│       ├── useReducedMotion.js
│       ├── usePageEntrance.js
│       ├── useDrawerMotion.js
│       ├── useJournalMotion.js
│       ├── useFlipAnimation.js
│       └── useFeedbackMotion.js
│
└── lib/
    └── motion/
        ├── config.js
        ├── presets.js
        └── animations.js
20.1. Organisation des responsabilités

Composant

	

Responsabilité motion




JournalPage

	

Orchestration générale




JournalHeader

	

Apparition du titre et navigation




JournalStats

	

Apparition et interpolation des KPI




JournalFilters

	

Menus, focus et transitions




JournalTable

	

Apparition, disparition et réordonnancement




JournalRow

	

Survol et état annulé




EntryDrawer

	

Ouverture et fermeture




EntryTypeSelector

	

Bascule entre les trois types




EntryForm

	

Apparition des champs et validation




EntryAttachment

	

Glisser-déposer et retour de fichier




EntryFeedback

	

Notifications de succès et d'erreur




JournalSkeleton

	

Chargement




JournalEmptyState

	

État vide

20.2. Utilisation de useGSAP

Privilégier @gsap/react pour gérer automatiquement le nettoyage des animations.

Exemple pour le panneau latéral :

JavaScript
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function EntryDrawer({ isOpen }) {
  const drawerRef = useRef(null);

  useGSAP(
    () => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reducedMotion) {
        gsap.set(drawerRef.current, {
          xPercent: 0,
          autoAlpha: isOpen ? 1 : 0,
        });
        return;
      }

      gsap.to(drawerRef.current, {
        xPercent: isOpen ? 0 : 100,
        autoAlpha: isOpen ? 1 : 0,
        duration: isOpen ? 0.4 : 0.35,
        ease: isOpen ? "power3.out" : "power2.in",
        overwrite: "auto",
      });
    },
    {
      dependencies: [isOpen],
      scope: drawerRef,
    }
  );

  return (
    <aside ref={drawerRef}>
      {/* Formulaire */}
    </aside>
  );
}

Pour la gestion de l'état réel du formulaire, React reste la source de vérité. GSAP ne doit jamais devenir responsable de la logique métier.

21. Règles de performance et de qualité

Ces règles sont importantes pour que SOON LEDGER reste fluide, notamment sur des ordinateurs moins puissants.

Sujet

	

Règle d'implémentation




Propriétés animées

	

Prioriser transform et opacity




Layout

	

Éviter d'animer directement width, height, top et left




Tableau

	

Utiliser FLIP pour les déplacements




Formulaire

	

Ne jamais animer les valeurs saisies




Saisie utilisateur

	

Aucun délai artificiel




Requêtes réseau

	

Indépendantes des animations




Scroll

	

Ne pas forcer de défilement automatique




Drawer

	

Éviter les recalculs de layout




Stagger

	

Limiter les décalages à 15–55 ms




Animations simultanées

	

Limiter les animations superflues




Nettoyage

	

Utiliser useGSAP et ses mécanismes de cleanup




Responsive

	

Réduire les distances de déplacement sur petits écrans




Accessibilité

	

Respecter prefers-reduced-motion




Interactions clavier

	

Conserver le focus et la navigation naturelle




Double soumission

	

Gérée par React et le backend, pas par GSAP

22. Parcours motion complet : scénario de référence

Voici le scénario que je recommande de tester pour valider l'ensemble des animations.

Chargement du Journal financier

La sidebar, l'en-tête et le contenu apparaissent dans une séquence orchestrée. Les quatre KPI sont animés. Le tableau affiche ses lignes progressivement.

Ouverture du panneau d'écriture

Le panneau glisse depuis la droite. Le formulaire apparaît progressivement. Le type Récupération est sélectionné par défaut.

Sélection d'Awa Koné

Le champ affiche Awa Koné. L'information « Dette restante : 30 000 FCFA » apparaît.

Saisie de 20 000 FCFA

L'utilisateur saisit le montant. Aucun effet de transition ne ralentit la saisie.

Ajout de la référence et de la pièce justificative

Le fichier PDF est déposé. Son nom apparaît avec une confirmation visuelle discrète.

Enregistrement

Le bouton affiche un indicateur de chargement. Les données sont envoyées au backend sans attendre la fin d'une animation.

Confirmation

Une notification confirme l'enregistrement. Le panneau se ferme.

Insertion dans le journal

La nouvelle ligne apparaît en première position. Les anciennes lignes se repositionnent grâce à FLIP. Les KPI sont actualisés.

Annulation d'une écriture

L'utilisateur ouvre le panneau, sélectionne Annulation, choisit l'écriture concernée et renseigne le motif. Après confirmation, l'écriture originale apparaît barrée et la nouvelle écriture inverse est ajoutée au journal.

Consultation de l'historique

L'utilisateur clique sur le lien de l'annulation. Il peut retrouver l'écriture correspondante et consulter la traçabilité des opérations.

23. Critères de validation finale

Checklist QA motion

0/17 validés
Toutes les animations respectent une durée comprise entre 150 et 600 ms, sauf les changements instantanés explicitement prévus.
L'entrée de la page est orchestrée et non une succession d'animations indépendantes.
Le panneau latéral s'ouvre et se ferme sans déplacement brutal.
La bascule Récupération / Correction / Annulation adapte réellement les champs.
Les valeurs saisies sont conservées lors des changements de type.
Une nouvelle écriture apparaît en tête du journal après confirmation serveur.
Le réordonnancement des lignes utilise FLIP.
Une écriture annulée reste visible et son montant est barré.
Les erreurs conservent les données saisies.
Les skeletons ne provoquent aucun décalage de mise en page.
L'état vide distingue absence d'écritures et absence de résultats filtrés.
Les transitions entre vues sont fluides.
Les survols, focus et clics ont des retours visuels cohérents.
Aucune animation ne bloque une interaction utilisateur.
prefers-reduced-motion est respecté partout.
Aucune dette ou annulation n'est présentée comme une erreur rouge.
Les animations sont nettoyées au démontage des composants.
Réinitialiser
Recommandation d'architecture

Je recommande de construire le système motion de SOON LEDGER autour de trois niveaux :

Motion System : les durées, easings, presets et règles d'accessibilité centralisés.

Component Motion : les animations propres à chaque composant React (Drawer, KPI, Table, Form, etc.).

Page Orchestration : les timelines qui coordonnent les animations lors de l'entrée et des transitions entre les vues.

Le principe architectural à conserver est le suivant : React gère les états et les données, le backend garantit la traçabilité financière, GSAP orchestre uniquement les transitions visuelles.

Cette séparation permettra de réutiliser le même langage motion sur les écrans Tâches, Projets, Revues, Responsabilisation, Règlement et Finance, sans réécrire les animations à chaque nouvelle page.