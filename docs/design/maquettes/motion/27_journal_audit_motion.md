<!-- Générée par ChatGPT le 7 décembre 2026 à partir de la maquette 27_journal_audit.png -->

SPÉCIFICATION MOTION — ÉCRAN 27
SOON LEDGER · Journal d'audit
React
GSAP
@gsap/react
Light mode
Desktop 1536 × 1024
1. Direction artistique et principes d'animation

L'objectif est de donner au Journal d'audit une sensation de fiabilité, de précision et de transparence. Les animations doivent accompagner la lecture des événements et rendre les changements d'état perceptibles sans distraire l'utilisateur.

Principes fondamentaux :

Animations courtes : 150 à 450 ms.

Easing doux, sans rebond excessif.

Aucun mouvement décoratif permanent.

Aucun élément ne doit retarder une action utilisateur.

Les changements de données doivent être immédiatement compréhensibles.

Les animations doivent préserver la stabilité visuelle du tableau.

Les données historiques ne doivent jamais sembler être modifiées par une animation.

1.1. Configuration globale

Propriété | Valeur

Librairie | GSAP 3

Intégration React | @gsap/react

Hook principal | useGSAP()

Durée courte | 150 ms

Durée standard | 250 ms

Durée longue | 350 ms

Durée maximale | 450 ms

Easing principal | power2.out

Easing de sortie | power2.in

Easing de transition | power2.inOut

Easing de confirmation | power3.out

Transform origin | center center

Animation par défaut | opacity + translateY

Stagger standard | 40 à 70 ms

1.2. Variables CSS et motion tokens
CSS
:root {
  --motion-fast: 150ms;
  --motion-normal: 250ms;
  --motion-medium: 350ms;
  --motion-slow: 450ms;

  --ease-standard: cubic-bezier(0.22, 1, 0.36, 1);

  --motion-blue: #2563EB;
  --motion-blue-light: #DBEAFE;

  --motion-green: #16A34A;
  --motion-green-light: #DCFCE7;

  --motion-amber: #F59E0B;
  --motion-amber-light: #FEF3C7;

  --motion-border: #E2E8F0;
}
2. Séquence d'entrée orchestrée de la page

La page doit apparaître progressivement après le chargement des données principales.

L'animation est organisée en une timeline globale. Les éléments apparaissent dans l'ordre naturel de lecture : navigation, en-tête, statut d'intégrité, filtres, tableau et pagination.

2.1. Timeline générale

Élément | Animation (départ → arrivée) | Durée | Easing | Délai

Fond principal | opacity 0 → 1 | 250 ms | power2.out | 0 ms

Sidebar | x -18px, opacity 0 → x 0, opacity 1 | 300 ms | power3.out | 0 ms

Logo SOON LEDGER | opacity 0, y -6px → 1, 0 | 250 ms | power2.out | 100 ms

Navigation | opacity 0, x -8px → 1, 0 | 250 ms | power2.out | 120 ms

Items navigation | opacity 0, y 8px → 1, 0 | 220 ms | power2.out | Stagger 35 ms

Barre supérieure | opacity 0, y -8px → 1, 0 | 250 ms | power2.out | 100 ms

Titre de page | opacity 0, y 12px → 1, 0 | 300 ms | power3.out | 120 ms

Sous-titre | opacity 0 → 1 | 250 ms | power2.out | 180 ms

Badge intégrité | opacity 0, scale 0.96 → 1, 1 | 300 ms | power2.out | 220 ms

Bouton CSV | opacity 0, y 6px → 1, 0 | 250 ms | power2.out | 250 ms

Barre de filtres | opacity 0, y 12px → 1, 0 | 300 ms | power2.out | 280 ms

Tableau | opacity 0, y 14px → 1, 0 | 350 ms | power3.out | 340 ms

En-tête du tableau | opacity 0 → 1 | 200 ms | power2.out | 420 ms

Lignes du tableau | opacity 0, y 8px → 1, 0 | 220 ms | power2.out | Stagger 45 ms

Bouton Charger plus | opacity 0, y 8px → 1, 0 | 250 ms | power2.out | Après dernière ligne

Durée globale visée : environ 1 100 à 1 300 ms, avec plusieurs animations simultanées.

La timeline ne doit pas attendre la fin de chaque animation pour lancer la suivante. Utiliser des positions relatives GSAP pour obtenir une entrée fluide.

2.2. Orchestration technique
JavaScript
const containerRef = useRef(null);

useGSAP(() => {
  const tl = gsap.timeline({
    defaults: {
      ease: "power2.out"
    }
  });

  tl.from(".sidebar", {
    x: -18,
    opacity: 0,
    duration: 0.3
  })
  .from(".sidebar-logo", {
    y: -6,
    opacity: 0,
    duration: 0.25
  }, "-=0.2")
  .from(".nav-item", {
    x: -8,
    opacity: 0,
    duration: 0.22,
    stagger: 0.035
  }, "-=0.12")
  .from(".topbar", {
    y: -8,
    opacity: 0,
    duration: 0.25
  }, "-=0.35")
  .from(".page-header", {
    y: 12,
    opacity: 0,
    duration: 0.3
  }, "-=0.1")
  .from(".integrity-badge, .export-button", {
    y: 6,
    opacity: 0,
    duration: 0.25,
    stagger: 0.06
  }, "-=0.15")
  .from(".filter-bar", {
    y: 12,
    opacity: 0,
    duration: 0.3
  }, "-=0.1")
  .from(".audit-table", {
    y: 14,
    opacity: 0,
    duration: 0.35
  }, "-=0.1")
  .from(".audit-row", {
    y: 8,
    opacity: 0,
    duration: 0.22,
    stagger: 0.045
  }, "-=0.1");

}, {
  scope: containerRef
});

En production, les sélecteurs doivent être limités au conteneur de la page. Les lignes doivent être animées uniquement après leur insertion effective dans le DOM.

3. Sidebar et navigation latérale

La sidebar est un élément de repère permanent. Ses animations doivent rester discrètes.

3.1. Éléments de navigation

Élément | Déclencheur | Animation | Durée | Easing

Item inactif | Hover | Fond navy légèrement éclairci | 180 ms | power2.out

Texte | Hover | Couleur secondaire → blanc | 180 ms | power2.out

Icône | Hover | x 0 → 2px | 180 ms | power2.out

Item actif | Chargement | Fond bleu + opacity 1 | 250 ms | power2.out

Item actif | Hover | Légère variation de luminosité | 150 ms | power2.out

Item actif | Focus | Outline bleu clair | 150 ms | power2.out

Item | Clic | Feedback visuel scale 0.985 → 1 | 150 ms | power2.out

Comportement particulier :

L'item « Journal d'audit » conserve son fond bleu.

Aucun déplacement horizontal important.

Aucun changement de taille de la sidebar.

Le changement de page doit être géré par le routeur, pas par une animation bloquante.

3.2. Logo et sélecteur d'entreprise

Élément | Déclencheur | Animation | Durée | Easing

Symbole S | Hover | scale 1 → 1.04 | 180 ms | power2.out

Logo texte | Hover | opacity 1 → 0.85 | 150 ms | power2.out

Sélecteur entreprise | Hover | Bordure légèrement éclaircie | 180 ms | power2.out

Chevron | Clic | rotation 0 → 180° | 200 ms | power2.inOut

Menu entreprise | Ouverture | opacity 0, y -5px → 1, 0 | 200 ms | power2.out

4. Barre supérieure et profil utilisateur
4.1. Notifications

Élément | Déclencheur | Animation | Durée | Easing

Cloche | Hover | scale 1 → 1.06 | 150 ms | power2.out

Bouton cloche | Focus | Apparition du contour de focus | 150 ms | power2.out

Cloche | Clic | scale 0.94 → 1 | 180 ms | power2.out

Panneau notifications | Ouverture | opacity 0, y -8px → 1, 0 | 220 ms | power2.out

Notifications | Apparition | opacity 0, y 6px → 1, 0 | 200 ms | power2.out, stagger 40 ms

Ne pas animer la cloche en boucle. Si aucune notification n'est disponible, aucun indicateur animé ne doit apparaître.

4.2. Profil Kofi Mensah

Élément | Déclencheur | Animation | Durée | Easing

Avatar | Hover | scale 1 → 1.04 | 150 ms | power2.out

Bloc profil | Hover | Fond légèrement éclairci | 180 ms | power2.out

Chevron | Clic | rotation 0 → 180° | 200 ms | power2.inOut

Menu profil | Ouverture | opacity 0, y -6px → 1, 0 | 200 ms | power2.out

Menu profil | Fermeture | opacity 1 → 0, y 0 → -4px | 150 ms | power2.in

5. En-tête « Journal d'audit »
5.1. Titre et sous-titre

Élément | Déclencheur | Animation | Durée | Easing

Titre | Entrée | opacity 0, y 12px → 1, 0 | 300 ms | power3.out

Sous-titre | Entrée | opacity 0, y 6px → 1, 0 | 250 ms | power2.out

Titre | Changement de route | Sortie légère puis entrée | 200 ms | power2.out

Le titre ne doit pas être réanimé à chaque modification de filtre.

5.2. Bouton « Exporter en CSV »

Élément | Déclencheur | Animation | Durée | Easing

Bouton | Hover | Fond blanc → bleu très clair | 180 ms | power2.out

Bordure | Hover | #E2E8F0 → #93C5FD | 180 ms | power2.out

Icône download | Hover | y 0 → 2px → 0 | 220 ms | power2.out

Bouton | Clic | scale 1 → 0.98 → 1 | 180 ms | power2.out

État chargement | Début export | Texte remplacé par « Préparation… » | 150 ms | power2.out

Succès | Export terminé | Icône download remplacée par check | 200 ms | power2.out

Échec | Erreur | Apparition d'un message explicatif | 200 ms | power2.out

Le bouton ne doit jamais rester bloqué visuellement si le traitement échoue.

6. Badge d'intégrité de la chaîne

C'est l'un des éléments les plus importants de cet écran.

Le badge représente le résultat d'une vérification cryptographique ou d'intégrité des événements. Son état doit être piloté par le backend et ne doit jamais être simulé côté interface.

6.1. États du badge

Trois états sont nécessaires :

Vérification en cours.

Chaîne intègre.

Anomalie détectée ou vérification impossible.

6.2. Transitions d'état

État | Animation | Durée | Easing

Initialisation | opacity 0 → 1, scale 0.97 → 1 | 200 ms | power2.out

Vérification… | Texte et icône changent | 180 ms | power2.out

Vérification réussie | Fond vert clair, icône shield-check, texte « Chaîne intègre » | 250 ms | power2.out

Anomalie détectée | Fond ambre clair, icône alert-triangle | 250 ms | power2.out

Vérification impossible | Fond neutre, icône info | 200 ms | power2.out

Le rouge doit rester réservé aux erreurs système critiques, pas aux anomalies ordinaires du journal.

6.3. Animation de transition réussie

Lorsqu'une vérification réussit :

Le texte « Vérification… » disparaît.

L'icône de vérification est remplacée par shield-check.

Le badge adopte son fond vert clair.

Le nouveau texte apparaît avec un léger fondu.

Le compteur d'événements vérifiés apparaît sans animation spectaculaire.

Élément | Animation | Durée | Easing

Ancien texte | opacity 1 → 0, y 0 → -4px | 120 ms | power2.in

Icône | opacity 0 → 1, scale 0.85 → 1 | 200 ms | power2.out

Fond | transition vers vert clair | 250 ms | power2.out

Nouveau texte | opacity 0 → 1, y 4px → 0 | 180 ms | power2.out

Compteur | opacity 0 → 1 | 200 ms | power2.out

6.4. Gestion de l'état d'alerte

En cas d'anomalie :

Le texte devient « Anomalie détectée ».

Le badge adopte une couleur ambre.

Une explication accessible est disponible au clic ou au focus.

L'utilisateur peut consulter les détails techniques de l'incident.

Ne pas utiliser de vibration visuelle, de clignotement ou de pulsation continue.

7. Barre de filtres

La barre de filtres comprend :

Période.

Personne.

Type d'action.

Chaque filtre doit fonctionner indépendamment, tout en partageant un mécanisme commun d'application.

7.1. Micro-interactions des filtres

Élément | Déclencheur | Animation | Durée | Easing

Conteneur | Hover | Bordure légèrement bleue | 180 ms | power2.out

Conteneur | Focus | Outline bleu | 150 ms | power2.out

Chevron | Ouverture | rotation 0 → 180° | 180 ms | power2.inOut

Menu | Ouverture | opacity 0, y -6px → 1, 0 | 200 ms | power2.out

Options | Apparition | opacity 0, y 4px → 1, 0 | 160 ms | power2.out

Option | Hover | Fond neutre → bleu clair | 150 ms | power2.out

Option | Sélection | Fond bleu clair + texte bleu foncé | 180 ms | power2.out

Menu | Fermeture | opacity 1 → 0 | 150 ms | power2.in

7.2. Changement de filtre

Le changement d'un filtre déclenche une nouvelle requête de données.

Il ne faut pas animer les anciennes lignes individuellement avant de lancer la requête : cela créerait une impression de latence.

Séquence recommandée :

Étape | Animation | Durée

1. Sélection | Mise à jour visuelle de l'option | 150 ms

2. Chargement | Opacité des lignes à 0.45 | 150 ms

3. Indicateur | Apparition d'un indicateur discret | 150 ms

4. Réponse API | Remplacement des données | Selon réseau

5. Nouvelles lignes | opacity 0, y 6px → 1, 0 | 220 ms

6. Fin chargement | Retour à opacity 1 | 180 ms

Pendant le chargement :

Les filtres restent accessibles.

Le tableau ne doit pas disparaître.

Les anciennes lignes ne doivent pas être présentées comme les nouveaux résultats.

Un état de chargement doit être identifiable par les technologies d'assistance.

7.3. Synchronisation des filtres

Si plusieurs filtres changent rapidement :

Annuler ou ignorer les anciennes requêtes.

Ne rendre que la réponse correspondant à la dernière sélection.

Éviter plusieurs timelines concurrentes sur les mêmes lignes.

Ne pas réinitialiser le focus clavier.

8. Tableau du journal d'audit

Le tableau est le cœur fonctionnel de l'écran.

Il contient les colonnes :

Date et heure.

Auteur.

Action.

Objet.

Détail.

8.1. En-tête du tableau

Élément | Déclencheur | Animation | Durée | Easing

En-tête global | Entrée | opacity 0 → 1 | 200 ms | power2.out

Titres de colonnes | Entrée | y 4px → 0, opacity 0 → 1 | 200 ms | power2.out

Bordure inférieure | Entrée | width 0 → 100% | 250 ms | power2.out

L'en-tête doit rester visuellement stable pendant le chargement de nouvelles lignes.

8.2. Lignes du tableau

Élément | Déclencheur | Animation | Durée | Easing

Ligne | Entrée initiale | opacity 0, y 8px → 1, 0 | 220 ms | power2.out

Ligne | Hover | Fond blanc → #F8FAFC | 150 ms | power2.out

Ligne | Focus clavier | Outline bleu discret | 150 ms | power2.out

Ligne | Clic | Fond bleu très clair | 180 ms | power2.out

Séparateur | Entrée | opacity 0 → 1 | 180 ms | power2.out

Stagger d'entrée : 45 ms entre les lignes.

Ne pas utiliser de déplacement horizontal pour les lignes : le tableau doit conserver une lecture parfaitement alignée.

8.3. Avatar des auteurs

Élément | Déclencheur | Animation | Durée | Easing

Avatar | Entrée | opacity 0, scale 0.92 → 1, 1 | 200 ms | power2.out

Avatar | Hover | scale 1 → 1.06 | 150 ms | power2.out

Avatar | Focus | Contour bleu | 150 ms | power2.out

Les couleurs des avatars doivent rester cohérentes et ne pas changer à chaque rendu React.

8.4. Pastilles de catégories

Catégories :

Tâche.

Revue.

Manquement.

Finance.

Membres.

Paramètres.

Déclencheur | Animation | Durée | Easing

Entrée | opacity 0, scale 0.94 → 1, 1 | 200 ms | power2.out

Hover | Fond légèrement renforcé | 150 ms | power2.out

Focus | Outline bleu | 150 ms | power2.out

Changement de catégorie | Fondu entre les styles | 180 ms | power2.out

Les pastilles sont informatives. Elles ne doivent pas sembler être des boutons si elles ne sont pas interactives.

9. Dépliage d'une ligne Avant / Après
Interaction principale

Le dépliage de la ligne constitue l'interaction centrale de cet écran.

Lorsqu'un utilisateur clique sur une ligne, il découvre le détail de la modification avec deux colonnes : Avant et Après.

9.1. Ouverture de la ligne

Élément | Animation | Durée | Easing

Chevron | rotation 0 → 90° | 180 ms | power2.inOut

Fond de ligne | blanc → bleu très clair | 180 ms | power2.out

Conteneur détail | height 0 → hauteur automatique | 300 ms | power2.out

Contenu détail | opacity 0, y 8px → 1, 0 | 220 ms | power2.out

Séparateur vertical | scaleY 0 → 1 | 250 ms | power2.out

Carte Avant | opacity 0, x -6px → 1, 0 | 220 ms | power2.out

Carte Après | opacity 0, x 6px → 1, 0 | 220 ms | power2.out

Les deux cartes doivent apparaître simultanément, et non successivement.

9.2. Fermeture de la ligne

Élément | Animation | Durée | Easing

Contenu détail | opacity 1 → 0 | 120 ms | power2.in

Cartes Avant / Après | opacity 1 → 0 | 120 ms | power2.in

Conteneur | hauteur actuelle → 0 | 250 ms | power2.inOut

Chevron | rotation 90° → 0° | 180 ms | power2.inOut

Fond ligne | bleu clair → blanc | 180 ms | power2.out

La fermeture doit être aussi fluide que l'ouverture.

9.3. Gestion de la hauteur dynamique

Utiliser height: 0 pour l'état fermé et height: auto pour l'état ouvert.

Avec GSAP :

JavaScript
const toggleDetails = (element, open) => {
  gsap.to(element, {
    height: open ? "auto" : 0,
    opacity: open ? 1 : 0,
    duration: open ? 0.3 : 0.25,
    ease: open ? "power2.out" : "power2.inOut"
  });
};

Attention : il faut gérer séparément l'opacité du contenu intérieur afin d'éviter que le texte soit compressé pendant la fermeture.

9.4. Surlignage des valeurs modifiées

Les valeurs qui diffèrent entre Avant et Après doivent recevoir un traitement visuel particulier.

Exemples :

Champ | Avant | Après

Statut | En analyse | Traité

Décision | Aucune | Avertissement

Échéance de correction | — | 12 déc. 2026

L'objectif est d'attirer l'attention sur les nouvelles valeurs sans dramatiser la modification.

Animation d'apparition :

Élément | Animation | Durée | Easing

Valeur Avant | opacity 0 → 1 | 180 ms | power2.out

Valeur Après | opacity 0, y 3px → 1, 0 | 200 ms | power2.out

Fond de valeur modifiée | bleu transparent → #DBEAFE | 250 ms | power2.out

Texte modifié | couleur normale → #1D4ED8 | 200 ms | power2.out

Badge de valeur | scale 0.96 → 1 | 200 ms | power2.out

Règles importantes :

Ne surligner que les valeurs réellement modifiées.

Ne pas surligner les champs identiques.

Ne pas utiliser de clignotement.

Conserver les valeurs historiques exactement telles qu'elles ont été enregistrées.

Ne jamais utiliser l'animation pour masquer une modification.

9.5. Gestion de plusieurs lignes ouvertes

Recommandation : autoriser une seule ligne ouverte à la fois sur desktop.

Lorsqu'une nouvelle ligne est ouverte :

Fermer l'ancienne.

Ouvrir la nouvelle.

Conserver une seule zone de détail active.

Ne pas déplacer brutalement le scroll.

Si l'utilisateur ouvre une ligne située en dehors de la zone visible, le scroll doit être géré séparément, avec un déplacement doux uniquement si nécessaire.

10. Bouton « Charger plus »

Ce bouton permet de récupérer des événements supplémentaires et de les ajouter au tableau.

Il ne doit pas provoquer un rechargement complet de la page.

10.1. Micro-interactions

Déclencheur | Animation | Durée | Easing

Hover | Fond légèrement bleu | 180 ms | power2.out

Hover icône | translation Y 0 → 2px | 150 ms | power2.out

Focus | Outline bleu | 150 ms | power2.out

Clic | scale 1 → 0.98 → 1 | 180 ms | power2.out

10.2. État de chargement

Au clic :

Désactiver temporairement les clics répétés.

Remplacer le texte par « Chargement… ».

Afficher un indicateur de chargement discret.

Garder les lignes existantes visibles.

Élément | Animation | Durée | Easing

Texte | Fondu sortant | 120 ms | power2.in

Indicateur | Apparition | 150 ms | power2.out

Bouton | Ajustement largeur | 200 ms | power2.out

Fin de chargement | Retour du texte | 150 ms | power2.out

Le spinner peut tourner pendant l'attente réseau, mais il ne doit pas être lancé comme animation décorative permanente.

10.3. Apparition des nouvelles lignes

Les nouvelles lignes apparaissent sous les anciennes.

Élément | Animation | Durée | Easing

Nouvelle ligne | opacity 0, y 10px → 1, 0 | 250 ms | power2.out

Avatar | scale 0.92 → 1 | 180 ms | power2.out

Pastille | scale 0.95 → 1 | 180 ms | power2.out

Séparateur | opacity 0 → 1 | 180 ms | power2.out

Stagger : 35 ms.

Important : ne pas réanimer les lignes précédemment chargées.

10.4. États particuliers

État | Comportement

Succès | Nouvelles lignes ajoutées et bouton réactivé

Aucun résultat supplémentaire | Texte « Tous les événements sont affichés »

Erreur API | Message explicatif et possibilité de réessayer

Chargement en cours | Bouton désactivé temporairement

Dernière page | Bouton remplacé par un état de fin de liste

11. Export CSV

L'export doit être une interaction fonctionnelle, avec un feedback clair.

11.1. Déroulement

Étape | Action | Animation | Durée

1 | Clic | Scale 0.98 → 1 | 180 ms

2 | Préparation | Changement de texte | 150 ms

3 | Génération | Indicateur discret | 150 ms

4 | Téléchargement | Icône download → check | 200 ms

5 | Confirmation | Apparition d'une notification | 250 ms

11.2. Notification de succès

Texte : « Export CSV téléchargé avec succès. »

Élément | Animation | Durée | Easing

Notification | opacity 0, y 10px → 1, 0 | 250 ms | power2.out

Icône succès | scale 0.8 → 1 | 180 ms | power2.out

Texte | opacity 0 → 1 | 180 ms | power2.out

Fermeture | opacity 1 → 0, y 0 → -4px | 180 ms | power2.in

La notification ne doit pas disparaître avant que l'utilisateur ait raisonnablement le temps de la lire.

Prévoir un état d'erreur avec une explication et une action de réessai.

12. États de chargement, états vides et erreurs
12.1. Skeleton loading

Les squelettes doivent reproduire
