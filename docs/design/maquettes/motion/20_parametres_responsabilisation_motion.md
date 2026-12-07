SPÉCIFICATION MOTION — ÉCRAN 20
SOON LEDGER · Paramètres — Responsabilisation
React + GSAP
Desktop 1536 × 1024
Light mode
Motion UI
1. Philosophie générale du mouvement

L'écran Responsabilisation est un espace de configuration sensible. Les animations doivent renforcer trois sensations :

Maîtrise : chaque changement de configuration est compréhensible.

Précision : chaque interaction reçoit un retour visuel clair.

Confiance : les modifications sont visibles, traçables et jamais ambiguës.

Le mouvement doit être fluide, discret et professionnel. Il ne doit jamais donner l'impression que l'interface ralentit l'utilisateur.

1.1. Variables globales

Paramètre

|  |  |

Valeur




Durée minimale

|  |  |

150 ms




Durée standard

|  |  |

250–350 ms




Durée maximale

|  |  |

600 ms




Easing standard

|  |  |

power2.out




Easing entrée

|  |  |

power3.out




Easing sortie

|  |  |

power2.in




Easing confirmation

|  |  |

back.out(1.3)




Translation verticale

|  |  |

8 à 18 px




Scale interaction

|  |  |

0.97 à 1.02




Opacité initiale

|  |  |

0




Opacité finale

|  |  |

1




Stagger standard

|  |  |

40–70 ms

1.2. Tokens Motion

À centraliser dans un fichier motion.config.ts.

TypeScript
export const motionConfig = {
  duration: {
    instant: 0.15,
    fast: 0.2,
    normal: 0.3,
    moderate: 0.4,
    slow: 0.6,
  },

  ease: {
    standard: "power2.out",
    entrance: "power3.out",
    exit: "power2.in",
    confirmation: "back.out(1.3)",
  },

  distance: {
    small: 4,
    medium: 8,
    large: 16,
  },

  stagger: {
    small: 0.04,
    normal: 0.06,
    large: 0.08,
  },
};

Toutes les valeurs de durée sont exprimées en secondes dans GSAP.

2. Séquence d'entrée orchestrée

L'ouverture de l'écran doit donner une impression de construction progressive. La navigation reste immédiatement utilisable : aucune animation ne doit bloquer les interactions.

L'ordre d'apparition est :

Structure générale.

En-tête.

Navigation secondaire.

Titre et description.

Cartes de modèles.

Sections de configuration.

Pied de page collant.

Tableau de spécification

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Zone principale

|  |  |

Montage du composant

|  |  |

Opacité 0 → 1

|  |  |

300 ms · power2.out

|  |  |

0 ms




Sidebar

|  |  |

Montage du composant

|  |  |

Opacité 0, X -12 → opacité 1, X 0

|  |  |

350 ms · power3.out

|  |  |

0 ms




Logo SOON LEDGER

|  |  |

Après sidebar

|  |  |

Opacité 0, Y -6 → 1, Y 0

|  |  |

250 ms · power2.out

|  |  |

80 ms




Menu latéral

|  |  |

Après logo

|  |  |

Opacité 0, X -8 → 1, X 0

|  |  |

300 ms · power2.out

|  |  |

Stagger 40 ms




En-tête Paramètres

|  |  |

Après structure

|  |  |

Opacité 0, Y -10 → 1, Y 0

|  |  |

350 ms · power3.out

|  |  |

80 ms




Fil d'Ariane

|  |  |

Après en-tête

|  |  |

Opacité 0 → 1

|  |  |

250 ms · power2.out

|  |  |

100 ms




Barre de recherche

|  |  |

Après en-tête

|  |  |

Opacité 0, Y -6 → 1, Y 0

|  |  |

250 ms · power2.out

|  |  |

120 ms




Navigation secondaire

|  |  |

Après en-tête

|  |  |

Opacité 0, Y 8 → 1, Y 0

|  |  |

300 ms · power3.out

|  |  |

150 ms




Onglet actif

|  |  |

Après navigation

|  |  |

Fond bleu clair, largeur 0 → largeur complète

|  |  |

300 ms · power2.out

|  |  |

180 ms




Titre de page

|  |  |

Après navigation

|  |  |

Opacité 0, Y 12 → 1, Y 0

|  |  |

350 ms · power3.out

|  |  |

220 ms




Description

|  |  |

Après titre

|  |  |

Opacité 0, Y 6 → 1, Y 0

|  |  |

250 ms · power2.out

|  |  |

260 ms




Cartes des modèles

|  |  |

Après description

|  |  |

Opacité 0, Y 14, scale 0.98 → 1, Y 0, scale 1

|  |  |

350 ms · power3.out

|  |  |

Stagger 60 ms




Sections de formulaire

|  |  |

Après modèles

|  |  |

Opacité 0, Y 14 → 1, Y 0

|  |  |

400 ms · power3.out

|  |  |

Stagger 60 ms




Pied de page

|  |  |

Après formulaire

|  |  |

Opacité 0, Y 12 → 1, Y 0

|  |  |

350 ms · power3.out

|  |  |

350 ms après les sections

Alternative prefers-reduced-motion : supprimer les translations, les changements d'échelle et les stagger. Afficher directement tous les éléments avec une transition d'opacité de 150 ms maximum.

2.1. Orchestration GSAP

Utiliser une timeline principale pour synchroniser l'entrée des différentes zones.

TypeScript
const tl = gsap.timeline({
  defaults: {
    ease: "power3.out",
  },
});

tl.from(".sidebar", {
  opacity: 0,
  x: -12,
  duration: 0.35,
});

tl.from(".page-header", {
  opacity: 0,
  y: -10,
  duration: 0.35,
}, "-=0.15");

tl.from(".settings-tabs", {
  opacity: 0,
  y: 8,
  duration: 0.3,
}, "-=0.12");

tl.from(".page-title", {
  opacity: 0,
  y: 12,
  duration: 0.35,
}, "-=0.1");

tl.from(".model-card", {
  opacity: 0,
  y: 14,
  scale: 0.98,
  duration: 0.35,
  stagger: 0.06,
}, "-=0.1");

tl.from(".settings-section", {
  opacity: 0,
  y: 14,
  duration: 0.4,
  stagger: 0.06,
}, "-=0.1");

Important : la timeline ne doit servir qu'à l'apparition visuelle. Elle ne doit pas conditionner le montage des formulaires, leur disponibilité ou les appels API.

3. Sélection d'un modèle de responsabilisation

Les quatre modèles disponibles :

Strict — Associés.

Équilibré — par défaut.

Souple — Accompagnement.

Personnalisé.

Le modèle sélectionné possède :

Une bordure bleue #2563EB.

Un fond bleu très léger.

Un indicateur radio bleu.

Un léger effet de mise en évidence.

La sélection doit être instantanée.

3.1. Animation des cartes

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Carte au survol

|  |  |

Mouse enter

|  |  |

Scale 1 → 1.015, ombre légère → ombre renforcée

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Carte au retrait

|  |  |

Mouse leave

|  |  |

Scale 1.015 → 1, ombre renforcée → ombre normale

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Carte sélectionnée

|  |  |

Clic ou clavier

|  |  |

Bordure grise → bleue, fond blanc → bleu très clair

|  |  |

250 ms · power2.out

|  |  |

Immédiat




Carte désélectionnée

|  |  |

Sélection d'une autre carte

|  |  |

Bordure bleue → grise, fond bleu clair → blanc

|  |  |

250 ms · power2.out

|  |  |

Immédiat




Radio de sélection

|  |  |

Changement de modèle

|  |  |

Cercle vide → cercle bleu avec point central

|  |  |

200 ms · power2.out

|  |  |

Simultané




Indicateur de sélection

|  |  |

Changement de modèle

|  |  |

Opacité 0 → 1, scale 0.7 → 1

|  |  |

200 ms · back.out(1.3)

|  |  |

Simultané




Texte de la carte

|  |  |

Changement de sélection

|  |  |

Couleur secondaire → couleur principale

|  |  |

200 ms · power2.out

|  |  |

Simultané

Alternative reduced-motion : aucune mise à l'échelle, aucune modification d'ombre animée. Les états de sélection changent instantanément ou avec une transition de couleur de 150 ms.

3.2. Mise à jour des réglages

C'est l'interaction la plus importante de cet écran.

Lorsqu'un utilisateur choisit un modèle, les paramètres associés sont chargés immédiatement dans le formulaire.

Exemple :

L'utilisateur sélectionne « Souple — Accompagnement ».

Les valeurs du formulaire sont remplacées par celles du modèle Souple.

Il faut éviter de remplacer brutalement tous les champs sans indication visuelle.

Principe : chaque champ réellement modifié doit recevoir son propre retour visuel.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Formulaire concerné

|  |  |

Changement de modèle

|  |  |

Aucun déplacement global ; conservation de la position

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Valeur d'un interrupteur

|  |  |

Valeur différente du modèle

|  |  |

Transition OFF ↔ ON avec déplacement du curseur

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Valeur numérique

|  |  |

Valeur différente du modèle

|  |  |

Ancienne valeur → nouvelle valeur avec surbrillance temporaire

|  |  |

250 ms · power2.out

|  |  |

Immédiat




Radio sélectionnée

|  |  |

Valeur différente

|  |  |

Ancien état actif → inactif, nouveau → actif

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Champ de durée

|  |  |

Valeur différente

|  |  |

Ancienne option → nouvelle option, avec animation du sélecteur

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Champ modifié

|  |  |

Nouvelle valeur appliquée

|  |  |

Bordure neutre → bleu clair, fond neutre → bleu très léger

|  |  |

250 ms · power2.out

|  |  |

Immédiat




Indicateur de modification

|  |  |

Valeur modifiée par le modèle

|  |  |

Opacité 0 → 1, scale 0.9 → 1

|  |  |

200 ms · back.out(1.3)

|  |  |

50 ms




Retour visuel du champ

|  |  |

Après application

|  |  |

Fond bleu clair → fond normal

|  |  |

400 ms · power2.out

|  |  |

500 ms après modification

La surbrillance doit être temporaire et non permanente.

Important : ne pas mettre en évidence un champ dont la valeur est identique avant et après la sélection du modèle.

3.3. Cas du modèle Personnalisé

Lorsque l'utilisateur modifie manuellement un paramètre, le modèle actif devient « Personnalisé » si la configuration ne correspond plus exactement à un modèle prédéfini.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Carte Personnalisé

|  |  |

Modification manuelle non conforme aux modèles

|  |  |

Bordure grise → bleue, radio vide → sélectionnée

|  |  |

250 ms · power2.out

|  |  |

Immédiat




Ancienne carte

|  |  |

Configuration personnalisée

|  |  |

Bordure bleue → grise

|  |  |

200 ms · power2.out

|  |  |

Simultané




Étiquette du modèle

|  |  |

Passage en personnalisé

|  |  |

Opacité 0 → 1

|  |  |

200 ms · power2.out

|  |  |

50 ms




Paramètres modifiés

|  |  |

Modification manuelle

|  |  |

Surbrillance bleue temporaire

|  |  |

250 ms · power2.out

|  |  |

Immédiat

Alternative reduced-motion pour toutes les lignes de cette section : utiliser des changements instantanés de bordure, de fond, de valeur et de sélection. Conserver un indicateur visuel statique pour identifier les champs modifiés.

4. Interrupteurs, segments et champs numériques

Cette section concerne principalement :

Avertissement avant amende.

Toutes catégories / Par catégorie.

Mois calendaire / N jours / N mois.

Heures calendaires / Heures ouvrées.

Suspension pendant une absence déclarée.

Tolérance des retards.

Nombre de décideurs.

4.1. Interrupteurs

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Interrupteur OFF

|  |  |

Clic

|  |  |

Curseur gauche → droite, fond gris → bleu

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Interrupteur ON

|  |  |

Clic

|  |  |

Curseur droite → gauche, fond bleu → gris

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Curseur

|  |  |

Changement

|  |  |

Position initiale → position opposée

|  |  |

200 ms · power2.out

|  |  |

Simultané




Label associé

|  |  |

Changement

|  |  |

Couleur secondaire → couleur principale

|  |  |

150 ms · power2.out

|  |  |

Simultané




Conteneur du paramètre

|  |  |

Modification

|  |  |

Bordure neutre → bleu clair → neutre

|  |  |

250 ms · power2.out

|  |  |

Immédiat

Alternative reduced-motion : modifier instantanément la position du curseur et la couleur du fond, sans transition.

4.2. Segments et options radio

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Radio sélectionnée

|  |  |

Clic

|  |  |

Cercle vide → point central bleu

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Radio précédente

|  |  |

Changement

|  |  |

Point central → cercle vide

|  |  |

180 ms · power2.out

|  |  |

Simultané




Fond de l'option active

|  |  |

Changement

|  |  |

Fond blanc → bleu très clair

|  |  |

200 ms · power2.out

|  |  |

Simultané




Bordure de l'option

|  |  |

Changement

|  |  |

Bordure grise → bleue claire

|  |  |

200 ms · power2.out

|  |  |

Simultané




Texte actif

|  |  |

Changement

|  |  |

Couleur secondaire → couleur principale

|  |  |

150 ms · power2.out

|  |  |

Simultané

Alternative reduced-motion : changement instantané des états radio et des couleurs, sans mouvement.

4.3. Champs numériques

Champs concernés :

Tolérance : 0 jour.

Décideurs pour avertissement : 2.

Décideurs pour amende : 2.

Durée personnalisée : N jours ou N mois.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Champ numérique

|  |  |

Focus

|  |  |

Bordure grise → bleue

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Ombre du focus

|  |  |

Focus

|  |  |

Ombre 0 → halo bleu discret

|  |  |

180 ms · power2.out

|  |  |

Simultané




Champ numérique

|  |  |

Blur

|  |  |

Bordure bleue → grise

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Valeur numérique

|  |  |

Modification

|  |  |

Ancienne valeur → nouvelle valeur

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Bouton d'incrémentation

|  |  |

Pression

|  |  |

Scale 1 → 0.94 → 1

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Bouton de décrémentation

|  |  |

Pression

|  |  |

Scale 1 → 0.94 → 1

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Champ invalide

|  |  |

Validation

|  |  |

Bordure neutre → ambre ou rouge système selon le type d'erreur

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Message d'erreur

|  |  |

Erreur détectée

|  |  |

Opacité 0, Y -4 → 1, Y 0

|  |  |

200 ms · power2.out

|  |  |

Après validation

Alternative reduced-motion : focus et valeurs changent sans translation ni scale. Le retour de validation apparaît directement.

5. Apparition et disparition des champs dépendants

C'est une zone importante pour la cohérence fonctionnelle.

Dans la section Avertissement, la durée peut être :

Mois calendaire.

N jours.

N mois.

Lorsque l'utilisateur sélectionne N jours, un champ numérique supplémentaire apparaît.

Lorsqu'il sélectionne N mois, le champ correspondant apparaît.

Lorsqu'il sélectionne Mois calendaire, les champs numériques disparaissent.

5.1. Apparition des champs

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Champ N jours

|  |  |

Sélection N jours

|  |  |

Opacité 0, Y -8, hauteur 0 → opacité 1, Y 0, hauteur automatique

|  |  |

300 ms · power3.out

|  |  |

Immédiat




Champ N mois

|  |  |

Sélection N mois

|  |  |

Opacité 0, Y -8, hauteur 0 → opacité 1, Y 0, hauteur automatique

|  |  |

300 ms · power3.out

|  |  |

Immédiat




Label du champ

|  |  |

Apparition

|  |  |

Opacité 0 → 1

|  |  |

200 ms · power2.out

|  |  |

80 ms




Input numérique

|  |  |

Apparition

|  |  |

Opacité 0, scale 0.97 → 1, scale 1

|  |  |

250 ms · power2.out

|  |  |

40 ms




Unité du champ

|  |  |

Apparition

|  |  |

Opacité 0, X -4 → 1, X 0

|  |  |

200 ms · power2.out

|  |  |

80 ms




Conteneur parent

|  |  |

Changement de hauteur

|  |  |

Hauteur précédente → nouvelle hauteur

|  |  |

300 ms · power2.out

|  |  |

Simultané

5.2. Disparition des champs

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Champ N jours

|  |  |

Sélection autre durée

|  |  |

Opacité 1, Y 0 → opacité 0, Y -6

|  |  |

180 ms · power2.in

|  |  |

Immédiat




Champ N mois

|  |  |

Sélection autre durée

|  |  |

Opacité 1, Y 0 → opacité 0, Y -6

|  |  |

180 ms · power2.in

|  |  |

Immédiat




Conteneur du champ

|  |  |

Fin de sortie

|  |  |

Hauteur automatique → 0

|  |  |

200 ms · power2.in

|  |  |

Après disparition visuelle




Sections suivantes

|  |  |

Modification de hauteur

|  |  |

Position initiale → nouvelle position

|  |  |

250 ms · power2.out

|  |  |

Simultané

Alternative reduced-motion : afficher ou retirer directement les champs dépendants, sans translation ni animation de hauteur. La mise en page se réorganise immédiatement.

5.3. Implémentation React

Utiliser un rendu conditionnel et gsap.context() pour gérer proprement les animations.

TypeScript
const durationType = watch("warningDurationType");

return (
  <div className="duration-options">
    {durationType === "days" && (
      <div className="dependent-field">
        <label>Nombre de jours</label>
        <input type="number" />
      </div>
    )}

    {durationType === "months" && (
      <div className="dependent-field">
        <label>Nombre de mois</label>
        <input type="number" />
      </div>
    )}
  </div>
);

Pour éviter un saut de mise en page, privilégier une transition pilotée par GSAP sur le conteneur avec overflow: hidden, height et autoAlpha.

Ne jamais conserver un champ invisible dans l'ordre de tabulation ou dans la validation du formulaire.

6. Section Justification

Cette section comporte :

Délai : 24 heures.

Type : heures calendaires ou heures ouvrées.

Suspension pendant une absence déclarée.

Tableau de spécification

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Sélecteur de délai

|  |  |

Ouverture

|  |  |

Opacité 0, Y -4 → 1, Y 0

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Liste des options

|  |  |

Ouverture

|  |  |

Opacité 0, Y -6 → 1, Y 0

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Option sélectionnée

|  |  |

Changement

|  |  |

Fond blanc → bleu très clair

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Heures calendaires

|  |  |

Sélection

|  |  |

Radio vide → actif

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Heures ouvrées

|  |  |

Sélection

|  |  |

Radio vide → actif

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Interrupteur absence

|  |  |

Activation

|  |  |

Curseur gauche → droite

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Description absence

|  |  |

Activation

|  |  |

Opacité 0 → 1

|  |  |

250 ms · power2.out

|  |  |

50 ms




Description absence

|  |  |

Désactivation

|  |  |

Opacité 1 → 0

|  |  |

180 ms · power2.in

|  |  |

Immédiat

Alternative reduced-motion : les menus, radios et interrupteurs changent d'état immédiatement. Les descriptions apparaissent sans déplacement avec une transition de 150 ms maximum.

7. Section Retards

Valeur affichée : 0 jour.

Le système utilise l'ambre #F59E0B pour les informations liées aux retards.

Il ne faut jamais utiliser le rouge pour représenter un retard ordinaire.

Tableau de spécification

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Champ Tolérance

|  |  |

Focus

|  |  |

Bordure grise → bleue

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Valeur

|  |  |

Modification

|  |  |

Ancienne valeur → nouvelle valeur

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Description informative

|  |  |

Modification

|  |  |

Opacité 0.7 → 1

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Indicateur de modification

|  |  |

Changement

|  |  |

Opacité 0 → 1

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Avertissement de configuration

|  |  |

Dépassement d'une règle autorisée

|  |  |

Opacité 0, Y -4 → 1, Y 0, fond ambre clair

|  |  |

250 ms · power2.out

|  |  |

Après validation

Alternative reduced-motion : changement immédiat des valeurs et couleurs. L'avertissement apparaît sans déplacement.

8. Section Décision

Cette zone détermine le nombre de décideurs nécessaires.

Avertissement : 2 décideurs.

Amende : 2 décideurs.

La note informative indique :

« La personne concernée est toujours exclue du processus de décision. »

Tableau de spécification

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Champ décideurs avertissement

|  |  |

Modification

|  |  |

Valeur précédente → nouvelle valeur

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Champ décideurs amende

|  |  |

Modification

|  |  |

Valeur précédente → nouvelle valeur

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Bordure du champ

|  |  |

Focus

|  |  |

Gris → bleu

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Note informative

|  |  |

Apparition

|  |  |

Opacité 0, Y 6 → 1, Y 0

|  |  |

250 ms · power2.out

|  |  |

50 ms




Icône information

|  |  |

Apparition

|  |  |

Scale 0.8 → 1

|  |  |

200 ms · back.out(1.3)

|  |  |

Simultané




Note informative

|  |  |

Modification

|  |  |

Fond bleu très clair → bleu très clair renforcé puis normal

|  |  |

250 ms · power2.out

|  |  |

Immédiat

Alternative reduced-motion : valeurs, bordures et notes changent sans scale ni translation. L'information reste toujours accessible.

9. Section Conséquences disponibles

Cases disponibles :

Avertissement.

Entretien.

Plan d'amélioration.

Amende.

L'amende affiche la mention « Nécessite le module financier ».

Tableau de spécification

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Case décochée

|  |  |

Clic

|  |  |

Bordure grise → bleue

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Case cochée

|  |  |

Clic

|  |  |

Fond blanc → bleu, coche opacité 0 → 1

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Coche

|  |  |

Activation

|  |  |

Scale 0.7 → 1

|  |  |

180 ms · back.out(1.3)

|  |  |

Simultané




Label

|  |  |

Activation

|  |  |

Couleur secondaire → principale

|  |  |

150 ms · power2.out

|  |  |

Simultané




Mention module financier

|  |  |

Survol

|  |  |

Opacité 0.8 → 1

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Mention module financier

|  |  |

Désactivation de l'amende

|  |  |

Opacité 1 → 0

|  |  |

180 ms · power2.in

|  |  |

Immédiat




Ligne complète

|  |  |

Modification

|  |  |

Fond neutre → bleu très clair → neutre

|  |  |

250 ms · power2.out

|  |  |

Immédiat

Alternative reduced-motion : les cases changent directement d'état, sans scale de la coche. Les mentions apparaissent et disparaissent sans translation.

10. Section Visibilité des dossiers

Options :

Personne concernée et décideurs.

Toute l'équipe.

Cette sélection est particulièrement sensible car elle concerne la confidentialité des dossiers.

Tableau de spécification

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Radio sélectionnée

|  |  |

Clic

|  |  |

Cercle vide → point bleu

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Ancienne sélection

|  |  |

Changement

|  |  |

Point bleu → cercle vide

|  |  |

180 ms · power2.out

|  |  |

Simultané




Description de l'option active

|  |  |

Changement

|  |  |

Opacité 0.7 → 1

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Conteneur actif

|  |  |

Changement

|  |  |

Bordure neutre → bleu clair

|  |  |

200 ms · power2.out

|  |  |

Simultané




Description de l'option inactive

|  |  |

Changement

|  |  |

Opacité 1 → 0.7

|  |  |

200 ms · power2.out

|  |  |

Simultané

Alternative reduced-motion : états radio, bordures et descriptions changent immédiatement sans animation de position ou de taille.

11. Pied de page collant et modifications non enregistrées

Le pied de page est une zone essentielle.

Il reste visible en bas de la zone de contenu pendant le défilement.

Il présente :

Version 3.

En vigueur depuis le 2 décembre 2026.

Note sur la création d'une nouvelle version.

Bouton Annuler.

Bouton Enregistrer une nouvelle version.

Le pied de page possède deux états.

État A — Aucune modification

Version 3 · en vigueur depuis le 2 déc. 2026

Annuler
Enregistrer une nouvelle version

État B — Modifications non enregistrées

Non enregistré

Modifications en attente

Annuler
Enregistrer une nouvelle version
11.1. Apparition du pied de page modifié

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Pied de page

|  |  |

Première modification

|  |  |

Bordure neutre → bleu clair

|  |  |

250 ms · power2.out

|  |  |

Immédiat




Badge Non enregistré

|  |  |

Première modification

|  |  |

Opacité 0, scale 0.9 → 1, scale 1

|  |  |

250 ms · back.out(1.3)

|  |  |

50 ms




Texte modifications en attente

|  |  |

Première modification

|  |  |

Opacité 0, X -4 → 1, X 0

|  |  |

200 ms · power2.out

|  |  |

80 ms




Bouton Enregistrer

|  |  |

Première modification

|  |  |

Fond bleu → bleu légèrement renforcé

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Bouton Annuler

|  |  |

Première modification

|  |  |

Opacité 0.85 → 1

|  |  |

180 ms · power2.out

|  |  |

Immédiat

11.2. Retour à l'état initial

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Badge Non enregistré

|  |  |

Annulation ou retour aux valeurs initiales

|  |  |

Opacité 1 → 0, scale 1 → 0.9

|  |  |

180 ms · power2.in

|  |  |

Immédiat




Texte modifications

|  |  |

Retour à l'état initial

|  |  |

Opacité 1 → 0

|  |  |

150 ms · power2.in

|  |  |

Immédiat




Bordure du pied de page

|  |  |

Retour à l'état initial

|  |  |

Bleu clair → gris neutre

|  |  |

250 ms · power2.out

|  |  |

Simultané

Alternative reduced-motion : changement instantané des badges et des bordures, sans translation ni scale.

12. Enregistrement d'une nouvelle version

L'enregistrement doit être une interaction claire et rassurante.

Le principe fondamental :

L'action de sauvegarde doit commencer immédiatement au clic. L'animation ne doit jamais attendre la réponse du serveur.

Séquence fonctionnelle :

L'utilisateur clique sur Enregistrer une nouvelle version.

Le bouton passe à l'état chargement.

La requête API part immédiatement.

Le serveur valide la configuration.

Une nouvelle version est créée.

L'interface confirme le succès.

Le pied de page affiche la nouvelle version.

12.1. Déroulement de l'enregistrement

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Bouton Enregistrer

|  |  |

Clic

|  |  |

Scale 1 → 0.98 → 1

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Texte du bouton

|  |  |

Clic

|  |  |

Enregistrer → Enregistrement…

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Icône du bouton

|  |  |

Chargement

|  |  |

Icône statique → rotation continue

|  |  |

300 ms par tour · linear

|  |  |

Immédiat, pendant la requête




Bouton

|  |  |

Chargement

|  |  |

Bleu normal → bleu atténué

|  |  |

150 ms · power2.out

|  |  |

Simultané




Bouton Annuler

|  |  |

Chargement

|  |  |

Opacité 1 → 0.65

|  |  |

150 ms · power2.out

|  |  |

Simultané




Indicateur de succès

|  |  |

Réponse positive

|  |  |

Opacité 0, scale 0.7 → 1, scale 1

|  |  |

300 ms · back.out(1.3)

|  |  |

Dès réponse




Texte du bouton

|  |  |

Succès

|  |  |

Enregistrement… → Enregistré

|  |  |

200 ms · power2.out

|  |  |

Simultané




Numéro de version

|  |  |

Succès

|  |  |

Version 3 → Version 4

|  |  |

300 ms · power2.out

|  |  |

100 ms




Date d'entrée en vigueur

|  |  |

Succès

|  |  |

Ancienne date → nouvelle date fournie par serveur

|  |  |

250 ms · power2.out

|  |  |

Simultané




Badge non enregistré

|  |  |

Succès

|  |  |

Opacité 1 → 0

|  |  |

200 ms · power2.in

|  |  |

100 ms




Pied de page

|  |  |

Succès

|  |  |

Bordure bleue → bordure neutre

|  |  |

300 ms · power2.out

|  |  |

150 ms

La nouvelle date et le numéro de version doivent provenir de la réponse du backend. Ne pas les calculer artificiellement côté client.

12.2. Confirmation visuelle

Après un enregistrement réussi, afficher un toast :

Nouvelle version enregistrée

La version 4 de vos paramètres de responsabilisation est maintenant en vigueur.

Tableau de confirmation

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

Succès API

|  |  |

Opacité 0, Y 12 → 1, Y 0

|  |  |

300 ms · power3.out

|  |  |

Immédiat




Icône succès

|  |  |

Apparition

|  |  |

Scale 0.7 → 1

|  |  |

250 ms · back.out(1.3)

|  |  |

50 ms




Texte principal

|  |  |

Apparition

|  |  |

Opacité 0 → 1

|  |  |

200 ms · power2.out

|  |  |

80 ms




Description

|  |  |

Apparition

|  |  |

Opacité 0 → 1

|  |  |

200 ms · power2.out

|  |  |

120 ms




Barre de durée

|  |  |

Affichage du toast

|  |  |

Largeur 100 % → 0 %

|  |  |

4000 ms · linear

|  |  |

0 ms




Toast

|  |  |

Expiration

|  |  |

Opacité 1 → 0, Y 0 → 6

|  |  |

200 ms · power2.in

|  |  |

Après 4 secondes

Alternative reduced-motion : le toast apparaît et disparaît sans translation ni scale. La barre de progression peut être remplacée par une fermeture automatique sans animation.

13. Gestion des erreurs de validation

Les erreurs doivent être compréhensibles, localisées et non agressives.

Le rouge est réservé aux véritables erreurs système ou erreurs techniques. Pour les configurations incohérentes ou les avertissements métier, utiliser l'ambre.

Exemples :

Nombre de décideurs invalide.

Durée négative.

Champ numérique vide.

Configuration incompatible.

Absence de conséquence sélectionnée.

13.1. Validation des champs

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Champ invalide

|  |  |

Validation

|  |  |

Bordure neutre → ambre ou rouge système selon la nature de l'erreur

|  |  |

200 ms · power2.out

|  |  |

Immédiat




Fond du champ

|  |  |

Erreur

|  |  |

Blanc → fond légèrement teinté

|  |  |

200 ms · power2.out

|  |  |

Simultané




Icône d'erreur

|  |  |

Erreur

|  |  |

Opacité 0, scale 0.8 → 1, scale 1

|  |  |

200 ms · back.out(1.3)

|  |  |

50 ms




Message d'erreur

|  |  |

Erreur

|  |  |

Opacité 0, Y -4 → 1, Y 0

|  |  |

200 ms · power2.out

|  |  |

80 ms




Message d'erreur

|  |  |

Correction

|  |  |

Opacité 1 → 0

|  |  |

180 ms · power2.in

|  |  |

Immédiat




Bordure

|  |  |

Correction

|  |  |

Bordure d'erreur → neutre

|  |  |

200 ms · power2.out

|  |  |

Simultané

13.2. Erreurs globales

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Bandeau de validation

|  |  |

Soumission invalide

|  |  |

Opacité 0, Y -8 → 1, Y 0

|  |  |

250 ms · power3.out

|  |  |

Immédiat




Texte du bandeau

|  |  |

Apparition

|  |  |

Opacité 0 → 1

|  |  |

200 ms · power2.out

|  |  |

50 ms




Bouton Enregistrer

|  |  |

Validation impossible

|  |  |

État normal → état disponible mais avec erreur signalée

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Premier champ invalide

|  |  |

Erreur détectée

|  |  |

Scroll vers le champ et focus

|  |  |

300 ms · power2.out

|  |  |

Après validation

Le bouton Enregistrer ne doit pas rester désactivé sans explication : les erreurs doivent être visibles.

13.3. Échec de l'enregistrement API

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

Erreur API

|  |  |

État chargement → état normal

|  |  |

200 ms · power2.out

|  |  |

Dès réponse




Icône

|  |  |

Erreur API

|  |  |

Spinner → icône d'erreur système

|  |  |

200 ms · power2.out

|  |  |

Simultané




Toast d'erreur

|  |  |

Échec API

|  |  |

Opacité 0, Y 12 → 1, Y 0

|  |  |

250 ms · power3.out

|  |  |

Immédiat




Badge non enregistré

|  |  |

Échec API

|  |  |

Opacité 0 → 1

|  |  |

200 ms · power2.out

|  |  |

Simultané




Formulaire

|  |  |

Échec API

|  |  |

Conservation de toutes les valeurs

|  |  |

Aucune animation destructive

|  |  |

Immédiat

Alternative reduced-motion pour toute la section : les erreurs apparaissent directement, sans déplacement, scale ou animation de scroll. Le focus reste fonctionnel.

14. Boutons et micro-interactions générales

Cette section concerne tous les éléments interactifs de l'écran.

14.1. Boutons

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

Survol

|  |  |

Fond #2563EB → bleu légèrement plus foncé

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Bouton primaire

|  |  |

Pression

|  |  |

Scale 1 → 0.98 → 1

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Bouton secondaire

|  |  |

Survol

|  |  |

Fond blanc → gris très clair

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Bouton secondaire

|  |  |

Pression

|  |  |

Scale 1 → 0.98 → 1

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Bouton désactivé

|  |  |

Changement d'état

|  |  |

Opacité 1 → 0.5

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Icône de bouton

|  |  |

Survol

|  |  |

X 0 → 2

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Bouton avec focus clavier

|  |  |

Focus

|  |  |

Halo bleu 0 → 1

|  |  |

180 ms · power2.out

|  |  |

Immédiat

Alternative reduced-motion : supprimer les scales et les translations. Les changements de fond et de contour peuvent rester instantanés.

14.2. Cartes et surfaces

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Carte de configuration

|  |  |

Survol

|  |  |

Bordure neutre → gris légèrement renforcé

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Carte de configuration

|  |  |

Focus clavier

|  |  |

Contour gris → contour bleu

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Icône de section

|  |  |

Survol

|  |  |

Opacité 0.8 → 1

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Séparateur

|  |  |

Changement de section

|  |  |

Opacité 0.7 → 1

|  |  |

200 ms · power2.out

|  |  |

Immédiat

Alternative reduced-motion : conserver uniquement les changements de couleur et de bordure, sans déplacement.

14.3. Menu latéral

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Élément de menu

|  |  |

Survol

|  |  |

Fond transparent → navy légèrement éclairci

|  |  |

180 ms · power2.out

|  |  |

Immédiat




Élément actif

|  |  |

Navigation

|  |  |

Fond navy → bleu #2563EB

|  |  |

250 ms · power2.out

|  |  |

Immédiat




Icône active

|  |  |

Navigation

|  |  |

Couleur blanche → bleu très clair

|  |  |

180 ms · power2.out

|  |  |

Simultané




Texte actif

|  |  |

Navigation

|  |  |

Opacité 0.85 → 1

|  |  |

180 ms · power2.out

|  |  |

Simultané

Alternative reduced-motion : changement instantané des couleurs et des fonds.

14.4. Navigation secondaire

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

Couleur secondaire → principale

|  |  |

150 ms · power2.out

|  |  |

Immédiat




Onglet actif

|  |  |

Changement d'onglet

|  |  |

Indicateur bleu se déplace vers le nouvel onglet

|  |  |

250 ms · power2.out

|  |  |

Immédiat




Icône onglet

|  |  |

Changement

|  |  |

Opacité 0.7 → 1

|  |  |

150 ms · power2.out

|  |  |

Simultané




Contenu d'onglet

|  |  |

Navigation

|  |  |

Opacité 0 → 1, Y 6 → 0

|  |  |

250 ms · power2.out

|  |  |

Après montage du contenu

Alternative reduced-motion : changement immédiat de l'indicateur et du contenu, sans déplacement.

15. Architecture technique React + GSAP

Pour garantir une implémentation propre, je recommande de séparer les responsabilités.

15.1. Organisation des composants
Texte brut
ResponsabilisationSettings/
│
├── ResponsabilisationSettings.tsx
│
├── components/
│   ├── SettingsHeader.tsx
│   ├── SettingsTabs.tsx
│   ├── ModelSelector/
│   │   ├── ModelSelector.tsx
│   │   └── ModelCard.tsx
│   │
│   ├── WarningSettings.tsx
│   ├── JustificationSettings.tsx
│   ├── DelaySettings.tsx
│   ├── DecisionSettings.tsx
│   ├── ConsequencesSettings.tsx
│   ├── VisibilitySettings.tsx
│   │
│   ├── SettingsFooter.tsx
│   ├── SaveConfirmation.tsx
│   └── ValidationMessage.tsx
│
├── hooks/
│   ├── useSettingsMotion.ts
│   ├── useModelSelection.ts
│   ├── useFieldHighlight.ts
│   ├── useUnsavedChanges.ts
│   └── useReducedMotion.ts
│
└── motion/
    ├── motion.config.ts
    ├── entrance.animations.ts
    ├── interaction.animations.ts
    └── feedback.animations.ts
15.2. Gestion de prefers-reduced-motion

Créer un hook centralisé pour éviter de répéter la logique dans chaque composant.

TypeScript
import { useEffect, useState } from "react";

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    setReduced(media.matches);

    const handleChange = () => {
      setReduced(media.matches);
    };

    media.addEventListener("change", handleChange);

    return () => {
      media.removeEventListener("change", handleChange);
    };
  }, []);

  return reduced;
}

Pour chaque animation, appliquer cette règle :

TypeScript
const reducedMotion = useReducedMotion();

gsap.fromTo(
  element,
  reducedMotion
    ? { opacity: 0 }
    : { opacity: 0, y: 12 },
  reducedMotion
    ? {
        opacity: 1,
        duration: 0.15,
      }
    : {
        opacity: 1,
        y: 0,
        duration: 0.35,
        ease: "power3.out",
      }
);
15.3. Nettoyage des animations

Avec React, utiliser useGSAP de @gsap/react et gsap.context() pour éviter les animations résiduelles lors des démontages et changements de composants.

TypeScript
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function SettingsSection() {
  const container = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.from(".settings-section", {
      opacity: 0,
      y: 12,
      duration: 0.35,
      stagger: 0.06,
      ease: "power3.out",
    });
  }, { scope: container });

  return (
    <div ref={container}>
      {/* Sections */}
    </div>
  );
}

Éviter de lancer une nouvelle animation sur un élément alors qu'une animation précédente est encore active. Utiliser overwrite: "auto" lorsque cela est pertinent.

16. Gestion des états fonctionnels

Les animations doivent être pilotées par les états React, et non l'inverse.

Je recommande les états suivants :

État

|  |  |

Type

|  |  |

Fonction




selectedModel

|  |  |

string

|  |  |

Modèle actuellement sélectionné




settings

|  |  |

object

|  |  |

Configuration complète




initialSettings

|  |  |

object

|  |  |

Configuration initialement chargée




changedFields

|  |  |

Set

|  |  |

Champs modifiés




hasUnsavedChanges

|  |  |

boolean

|  |  |

Présence de modifications




isSaving

|  |  |

boolean

|  |  |

Requête d'enregistrement en cours




saveStatus

|  |  |

string

|  |  |

idle, success ou error




validationErrors

|  |  |

object

|  |  |

Erreurs des champs




activeToast

|  |  |

object/null

|  |  |

Notification active




showDaysField

|  |  |

boolean

|  |  |

Affichage du champ jours




showMonthsField

|  |  |

boolean

|  |  |

Affichage du champ mois

Règles essentielles

Le formulaire est toujours la source de vérité des valeurs affichées.

La sélection d'un modèle met à jour le formulaire sans requête réseau.

Les champs modifiés sont comparés aux valeurs précédentes.

Le pied de page apparaît dès la première modification.

Le bouton d'enregistrement lance la requête immédiatement.

Le chargement ne bloque pas la navigation visuelle.

En cas d'erreur API, aucune modification utilisateur n'est perdue.

Après succès, la nouvelle version devient la référence initiale.

17. Priorité des animations et performances

Toutes les animations ne doivent pas être exécutées simultanément.

Hiérarchie de priorité

Priorité

|  |  |

Animation

|  |  |

Importance




P0

|  |  |

Retour visuel d'un clic

|  |  |

Critique




P0

|  |  |

Modification d'un champ

|  |  |

Critique




P0

|  |  |

État du bouton d'enregistrement

|  |  |

Critique




P0

|  |  |

Erreur de validation

|  |  |

Critique




P1

|  |  |

Mise à jour du modèle

|  |  |

Élevée




P1

|  |  |

Apparition des champs dépendants

|  |  |

Élevée




P1

|  |  |

Pied de page non enregistré

|  |  |

Élevée




P2

|  |  |

Toasts

|  |  |

Normale




P2

|  |  |

Survol des cartes

|  |  |

Normale




P3

|  |  |

Animation d'entrée

|  |  |

Faible




P3

|  |  |

Micro-interactions décoratives

|  |  |

Faible

Recommandations de performance

Privilégier transform et opacity.

Éviter d'animer les propriétés coûteuses à recalculer en permanence.

Utiliser will-change uniquement sur les éléments qui vont réellement être animés.

Ne pas multiplier les timelines inutiles.

Éviter les animations continues hors spinner de chargement.

Ne jamais attendre la fin d'une animation pour déclencher une requête API.

Ne jamais attendre une requête API pour déclencher le retour visuel du clic.

Utiliser gsap.killTweensOf() lorsque nécessaire.

Nettoyer toutes les timelines au démontage.

Ne pas utiliser de délais artificiels pour masquer la latence serveur.

18. Chronologie globale des interactions

Chargement initial

0–350 ms

Structure, sidebar et en-tête.

350–650 ms

Navigation secondaire, titre et description.

650–950 ms

Apparition des cartes de modèles.

950–1250 ms

Apparition progressive des sections.

1250–1600 ms

Pied de page et stabilisation visuelle.

Interaction utilisateur

0–150 ms

Retour immédiat au clic.

150–300 ms

Modification de la valeur et du style du champ.

300–500 ms

Mise à jour éventuelle des champs dépendants.

500–750 ms

Surbrillance temporaire des modifications.

Enregistrement

0–150 ms

Clic, retour visuel et lancement immédiat de la requête.

Pendant la requête

Spinner et état de chargement.

À réception de la réponse

Confirmation ou erreur.

300–600 ms après la réponse

Mise à jour visuelle de la version et du pied de page.

Les intervalles de la chronologie initiale sont indicatifs. Les animations doivent être lancées en parallèle lorsque cela est possible. Elles ne constituent pas des délais fonctionnels.

19. Critères d'acceptation

Avant de considérer l'écran terminé, vérifier les points suivants :

Toutes les zones apparaissent avec une entrée orchestrée.
Les cartes de modèles sont sélectionnables au clic et au clavier.
Les réglages sont réellement mis à jour lors du changement de modèle.
Chaque champ modifié reçoit un retour visuel individuel.
Le modèle Personnalisé est activé lors d'une modification manuelle incompatible avec les modèles prédéfinis.
Les interrupteurs sont animés sans ralentir les interactions.
Les champs N jours et N mois apparaissent et disparaissent proprement.
Les champs invisibles ne sont pas soumis à la validation.
Les champs numériques disposent d'un retour de focus.
Les cases à cocher et radios ont des états visuels distincts.
Le pied de page collant détecte les modifications non enregistrées.
Le bouton Enregistrer lance immédiatement la requête.
L'enregistrement crée effectivement une nouvelle version.
Le numéro de version et la date proviennent du backend.
Les erreurs de validation sont visibles à proximité des champs concernés.
Les erreurs API ne détruisent pas les modifications en cours.
Les toasts apparaissent et disparaissent proprement.
Toutes les animations disposent d'une alternative reduced-motion.
Aucune animation ne bloque une action métier.
Aucun retard ordinaire n'est représenté en rouge.
Aucun mouvement ne nuit à la lisibilité des informations.
20. Recommandation finale d'implémentation

Pour cet écran, je recommande de ne pas construire un système d'animation complexe dans chaque composant individuellement.

Il vaut mieux construire un petit système Motion réutilisable pour SOON LEDGER.

Trois niveaux suffisent :

Niveau

|  |  |

Responsabilité

|  |  |

Exemples




Global Motion

|  |  |

Entrée des pages et orchestration

|  |  |

Sidebar, header, sections




Component Motion

|  |  |

Interactions locales

|  |  |

Cartes, champs, interrupteurs




Feedback Motion

|  |  |

Réactions métier

|  |  |

Sauvegarde, erreurs, toasts

Ma recommandation technique : React Hook Form pour les formulaires, Zod pour la validation, GSAP pour les animations et Zustand si tu souhaites centraliser certains états d'interface partagés.

Il faut surtout préserver une séparation stricte entre les trois responsabilités :

React : états, données et logique métier.

GSAP : transitions et retours visuels.

Backend : validation définitive, création des versions et traçabilité.

C'est cette séparation qui permettra à SOON LEDGER de conserver une interface très animée sans devenir fragile, lente ou difficile à maintenir.