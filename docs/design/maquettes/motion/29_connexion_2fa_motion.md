<!-- Générée par ChatGPT le 7 décembre 2026 à partir de la maquette 29_connexion_2fa.png -->

SPÉCIFICATION MOTION — ÉCRAN 29

SOON LEDGER — Connexion / Vérification en deux étapes (2FA)

React + GSAP @gsap/react Desktop 1536 × 1024

1. Principes généraux et architecture

L'objectif est de produire une expérience de vérification fluide, rassurante et professionnelle. Les animations doivent accompagner les actions de l'utilisateur sans ralentir le processus d'authentification.

Bibliothèques :

React avec composants fonctionnels.

GSAP pour les animations.

@gsap/react pour la gestion du cycle de vie.

useGSAP() pour les animations et leur nettoyage.

gsap.context() pour isoler les animations par composant.

Paramètres globaux

Paramètre | Valeur

Durée minimale | 150 ms

Durée maximale | 450 ms

Easing standard | power2.out

Easing entrée | power3.out

Easing sortie | power2.in

Easing interaction | power2.out

Easing confirmation | power2.out

Déplacement vertical standard | 12 à 20 px

Déplacement horizontal | 4 à 10 px

Scale d'entrée | 0.97 à 1

Stagger standard | 40 à 70 ms

Boucles infinies | Interdites

Les animations doivent utiliser prioritairement transform et opacity pour préserver les performances.

2. Séquence d'entrée orchestrée de la page

L'arrivée sur l'écran doit se faire en une séquence cohérente, avec une hiérarchie visuelle claire.

Élément | Déclencheur | Animation (départ → arrivée) | Durée / easing | Délai / stagger

Fond général | Montage | Opacity 0 → 1 | 250 ms / power2.out | 0 ms

Panneau gauche | Montage | Opacity 0, x -20 → opacity 1, x 0 | 350 ms / power3.out | 0 ms

Symbole S | Montage | Opacity 0, scale 0.85 → 1 | 350 ms / back.out(1.2) | 100 ms

Logo SOON LEDGER | Montage | Opacity 0, y 12 → 1, y 0 | 300 ms / power3.out | 160 ms

Slogan | Montage | Opacity 0, y 10 → 1, y 0 | 300 ms / power2.out | 230 ms

Illustration registre | Montage | Opacity 0 → 0.65 | 400 ms / power2.out | 180 ms

Carte principale | Montage | Opacity 0, y 18, scale 0.98 → 1 | 400 ms / power3.out | 100 ms

Cercle de sécurité | Montage | Opacity 0, scale 0.8 → 1 | 300 ms / back.out(1.15) | 180 ms

Icône Shield-check | Montage | Opacity 0, scale 0.75 → 1 | 300 ms / back.out(1.2) | 220 ms

Titre | Montage | Opacity 0, y 10 → 1, y 0 | 250 ms / power2.out | 240 ms

Description | Montage | Opacity 0, y 8 → 1, y 0 | 250 ms / power2.out | 280 ms

Cases numériques | Montage | Opacity 0, y 12, scale 0.96 → 1 | 250 ms / power2.out | 310 ms, stagger 45 ms

Bouton Vérifier | Montage | Opacity 0, y 10 → 1, y 0 | 250 ms / power2.out | 450 ms

Lien code de secours | Montage | Opacity 0 → 1 | 200 ms / power2.out | 490 ms

Retour connexion | Montage | Opacity 0, y 6 → 1, y 0 | 200 ms / power2.out | 530 ms

Note 30 secondes | Montage | Opacity 0 → 1 | 250 ms / power2.out | 580 ms

Vignette code de secours | Montage | Opacity 0, x 12 → 1, x 0 | 350 ms / power2.out | 250 ms

Règle d'orchestration : la carte principale est prioritaire. La vignette secondaire ne doit jamais détourner l'attention des six cases de saisie.

La séquence complète doit rester inférieure à 900 ms.

3. Panneau de marque — Partie gauche

Le panneau navy constitue un élément visuel stable. Il ne doit pas devenir une source de distraction.

Élément | Déclencheur | Animation | Durée / easing | Délai

Fond navy | Montage | Opacity 0 → 1 | 300 ms / power2.out | 0 ms

Symbole S | Montage | Scale 0.85 → 1, opacity 0 → 1 | 350 ms / power3.out | 100 ms

Texte SOON LEDGER | Montage | Y 10 → 0, opacity 0 → 1 | 300 ms / power2.out | 160 ms

Séparateur bleu | Montage | ScaleX 0 → 1, transformOrigin left | 250 ms / power2.out | 220 ms

Slogan | Montage | Y 12 → 0, opacity 0 → 1 | 300 ms / power2.out | 260 ms

Illustration registre | Montage | Y 15 → 0, opacity 0 → 0.65 | 400 ms / power2.out | 200 ms

Micro-interactions :

Aucune animation au survol du panneau gauche. Le logo peut être cliquable pour revenir à l'accueil, mais cette navigation doit rester indépendante du processus d'authentification.

L'illustration ne doit présenter aucun mouvement permanent.

4. Carte principale — Vérification en deux étapes
4.1. Carte et icône de sécurité

Élément | Déclencheur | Animation | Durée / easing

Contour de carte | Survol | Ombre légère renforcée | 200 ms / power2.out

Carte | Perte du survol | Retour à l'ombre initiale | 200 ms / power2.out

Cercle bleu clair | Montage | Scale 0.8 → 1 | 300 ms / back.out(1.15)

Shield-check | Montage | Scale 0.8 → 1, opacity 0 → 1 | 300 ms / power2.out

Titre | Montage | Y 8 → 0, opacity 0 → 1 | 250 ms / power2.out

L'icône doit conserver une position fixe après son apparition.

4.2. Les six cases numériques

Les cases constituent le composant interactif principal.

État initial :

Les quatre premières cases contiennent les chiffres déjà saisis.

La cinquième case reçoit automatiquement le focus.

La sixième reste vide.

La case active possède une bordure bleue #2563EB.

Les autres cases possèdent une bordure #E2E8F0.

Élément | Déclencheur | Animation | Durée / easing

Case inactive | Survol | Bordure #E2E8F0 → #CBD5E1 | 150 ms / power2.out

Case active | Focus | Bordure #2563EB, ombre bleue légère | 180 ms / power2.out

Chiffre saisi | Saisie | Opacity 0, scale 0.85 → 1 | 150 ms / back.out(1.1)

Case active suivante | Passage automatique | Bordure grise → bleue | 180 ms / power2.out

Case effacée | Backspace | Chiffre opacity 1 → 0, scale 1 → 0.9 | 150 ms / power2.in

Case désactivée | Perte du focus | Bordure bleue → grise | 150 ms / power2.out

Le focus doit être visible même lorsque les animations sont désactivées.

4.3. Gestion de la saisie chiffre par chiffre

La saisie doit être entièrement pilotée par React. GSAP ne doit jamais gérer la valeur des champs.

Action utilisateur | Comportement fonctionnel | Animation

Saisie d'un chiffre | Enregistrer le chiffre dans la case active | Apparition du chiffre en 150 ms

Chiffre valide | Passer automatiquement à la case suivante | Activation de la bordure en 180 ms

Sixième chiffre saisi | Compléter le code et retirer le focus de saisie | Apparition du dernier chiffre en 150 ms

Backspace sur une case remplie | Effacer le chiffre actuel | Disparition en 150 ms

Backspace sur une case vide | Revenir à la case précédente et l'effacer | Déplacement du focus immédiat, disparition en 150 ms

Flèche gauche | Revenir à la case précédente | Focus immédiat

Flèche droite | Aller à la case suivante | Focus immédiat

Règles fonctionnelles importantes :

Accepter uniquement les caractères numériques.

Limiter chaque case à un seul chiffre.

Ne jamais accepter les caractères alphabétiques.

Ne pas déclencher automatiquement la vérification après le sixième chiffre : le bouton « Vérifier » reste l'action explicite.

Préserver le focus clavier et la navigation accessible.

4.4. Collage d'un code complet

Lorsque l'utilisateur colle un code à six chiffres :

Intercepter l'événement paste.

Extraire les caractères numériques.

Vérifier que six chiffres sont disponibles.

Distribuer les chiffres dans les six cases.

Positionner le focus sur la dernière case ou retirer le focus.

Permettre à l'utilisateur de lancer la vérification.

Élément | Animation | Durée / easing | Stagger

Chiffre 1 | Opacity 0 → 1, scale 0.85 → 1 | 150 ms / back.out(1.1) | 0 ms

Chiffre 2 | Identique | 150 ms / back.out(1.1) | 35 ms

Chiffre 3 | Identique | 150 ms / back.out(1.1) | 70 ms

Chiffre 4 | Identique | 150 ms / back.out(1.1) | 105 ms

Chiffre 5 | Identique | 150 ms / back.out(1.1) | 140 ms

Chiffre 6 | Identique | 150 ms / back.out(1.1) | 175 ms

Le collage doit fonctionner même si le code est fourni avec des espaces ou des séparateurs.

Si le contenu ne comporte pas exactement six chiffres, appliquer une politique de validation cohérente : ne remplir que les chiffres valides disponibles et afficher une erreur uniquement si nécessaire.

5. Bouton primaire « Vérifier »

Le bouton est l'élément d'action principal.

État | Déclencheur | Animation | Durée / easing

Normal | État initial | Opacity 1, scale 1 | —

Survol | Mouse enter | Légère variation de luminosité, scale 1 → 1.01 | 180 ms / power2.out

Sortie survol | Mouse leave | Retour à l'état initial | 180 ms / power2.out

Pression | Mouse down | Scale 1 → 0.98 | 120 ms / power2.out

Relâchement | Mouse up | Scale 0.98 → 1 | 150 ms / power2.out

Focus clavier | Focus | Outline bleu visible | 150 ms / power2.out

Chargement | Soumission | Texte remplacé par un spinner discret | 200 ms / power2.out

Succès | Validation positive | Fond bleu → bleu légèrement plus sombre | 200 ms / power2.out

Erreur | Validation négative | Bouton conserve sa couleur initiale | 150 ms / power2.out

Pendant le chargement :

Désactiver le bouton.

Empêcher les doubles soumissions.

Conserver les six chiffres visibles.

Afficher un spinner de 16 à 18 px.

Afficher le texte « Vérification... ».

Ne pas lancer d'animation infinie sur le bouton.

Le spinner peut tourner pendant la requête, car il représente un état fonctionnel de chargement. Il doit s'arrêter dès la réponse du serveur.

6. Transitions d'état — Vérification incorrecte

Un code incorrect doit produire un retour visuel immédiatement compréhensible, sans agressivité.

Séquence :

Le serveur retourne une erreur.

Le bouton quitte son état de chargement.

La carte indique que le code est incorrect.

Les six cases adoptent une bordure d'erreur.

La carte effectue une légère secousse horizontale.

Le message d'erreur apparaît sous les cases.

Élément | Animation (départ → arrivée) | Durée / easing

Bouton | Chargement → état normal | 180 ms / power2.out

Cases | Bordure normale → bordure erreur | 180 ms / power2.out

Carte | x 0 → -6 → 6 → -4 → 4 → 0 | 350 ms / power2.out

Message erreur | Opacity 0, y -5 → 1, y 0 | 200 ms / power2.out

Chiffres | Conservés jusqu'à la prochaine saisie | —

Message proposé :

« Code incorrect ou expiré. Veuillez réessayer. »

Règles :

Ne pas utiliser de secousse verticale.

Ne pas faire clignoter la carte.

Ne pas appliquer de rouge dominant à l'interface.

Utiliser une couleur d'erreur uniquement sur les bordures et le message.

Ne pas effacer automatiquement le code sans raison fonctionnelle.

Si l'utilisateur modifie un chiffre après une erreur, retirer progressivement l'état d'erreur en 180 ms.

7. Transitions d'état — Vérification réussie

La réussite doit donner une sensation de confirmation et de transition naturelle vers l'application.

Séquence d'animation :

Élément | Animation | Durée / easing | Délai

Bouton | Fond bleu → vert doux ou bleu de confirmation | 180 ms / power2.out | 0 ms

Texte bouton | « Vérification... » → « Vérifié » | 180 ms / power2.out | 0 ms

Shield-check | Scale 1 → 1.08 → 1 | 250 ms / power2.out | 50 ms

Cases | Opacity 1 → 0.7 | 180 ms / power2.out | 100 ms

Carte principale | Scale 1 → 0.98, opacity 1 → 0 | 300 ms / power2.in | 250 ms

Panneau gauche | Opacity 1 → 0.8 | 250 ms / power2.in | 200 ms

Écran complet | Transition vers le dashboard | 350 ms / power2.inOut | Après confirmation

Comportement fonctionnel :

Attendre impérativement la confirmation réelle du serveur.

Enregistrer la session authentifiée de manière sécurisée.

Charger les informations nécessaires à l'utilisateur.

Effectuer la navigation vers le tableau de bord.

Ne jamais considérer une animation réussie comme une authentification réussie.

La navigation ne doit pas être bloquée par une animation si le chargement du dashboard est déjà terminé.

8. Bascule vers « Code de secours »

Cette interaction doit être traitée comme une transition entre deux modes d'authentification.

8.1. Passage vers le code de secours

Au clic sur « Utiliser un code de secours » :

Élément | Animation | Durée / easing | Délai

Carte 2FA | Opacity 1 → 0, x 0 → -12 | 180 ms / power2.in | 0 ms

Vignette secours | Scale 0.98 → 1, opacity 0 → 1 | 250 ms / power3.out | 100 ms

Icône clé | Scale 0.85 → 1 | 250 ms / back.out(1.1) | 120 ms

Champ unique | Opacity 0, y 8 → 1, y 0 | 200 ms / power2.out | 180 ms

Bouton Vérifier | Opacity 0 → 1 | 200 ms / power2.out | 220 ms

Lien retour | Opacity 0 → 1 | 180 ms / power2.out | 250 ms

Le focus doit automatiquement passer au champ du code de secours.

8.2. Champ « Code de secours »

Le champ accepte un code au format :

xxxxx-xxxxx

État | Animation | Durée / easing

Normal | Bordure #E2E8F0 | —

Survol | Bordure #CBD5E1 | 150 ms / power2.out

Focus | Bordure #2563EB + halo léger | 180 ms / power2.out

Saisie | Apparition progressive du texte | 150 ms / power2.out

Erreur | Bordure d'erreur + message | 180 ms / power2.out

Validation réussie | Champ verrouillé temporairement | 180 ms / power2.out

Comportement de saisie :

Utiliser une police monospace.

Accepter les caractères alphanumériques autorisés.

Normaliser la saisie en majuscules si le format des codes le prévoit.

Insérer automatiquement le tiret après le cinquième caractère.

Permettre le collage complet.

Supprimer les espaces inutiles.

Limiter la longueur au format attendu.

8.3. Retour à la vérification 2FA

Au clic sur « Retour à la vérification » :

Élément | Animation | Durée / easing

Carte secours | Opacity 1 → 0, x 0 → 12 | 180 ms / power2.in

Carte principale | Opacity 0 → 1, x -12 → 0 | 250 ms / power3.out

Cases numériques | Opacity 0 → 1 | 200 ms / power2.out

Bouton | Apparition | 200 ms / power2.out

Le focus revient à la première case vide.

Les données de saisie du code de secours doivent être effacées lorsque l'utilisateur quitte ce mode.

9. Vignette secondaire — Code de secours

La vignette présente dans la maquette est une représentation secondaire du mode de récupération.

Élément | Déclencheur | Animation | Durée / easing

Conteneur | Montage | Opacity 0, y 12 → 1, y 0 | 300 ms / power2.out

Cercle de l'icône | Montage | Scale 0.85 → 1 | 250 ms / back.out(1.1)

Icône clé | Montage | Opacity 0 → 1 | 200 ms / power2.out

Titre | Montage | Opacity 0, y 6 → 1, y 0 | 200 ms / power2.out

Champ | Montage | Opacity 0 → 1 | 200 ms / power2.out

Bouton | Montage | Opacity 0, y 6 → 1, y 0 | 200 ms / power2.out

Lien retour | Montage | Opacity 0 → 1 | 180 ms / power2.out

Important : si la vignette est uniquement illustrative, elle ne doit pas être interactive. Si elle constitue un véritable aperçu fonctionnel, elle doit partager le même état que le mode de secours et ne jamais créer une seconde instance d'authentification.

10. Transitions globales et états particuliers

État | Comportement visuel | Durée

Chargement initial | Apparition orchestrée | 800 à 900 ms

Requête en cours | Spinner et bouton désactivé | Selon réponse serveur

Code incorrect | Secousse horizontale et message | 350 ms

Code expiré | Message d'erreur et possibilité de nouvelle saisie | 200 ms

Trop de tentatives | Affichage d'un message de restriction | 200 ms

Session expirée | Transition vers la connexion | 300 ms

Vérification réussie | Confirmation puis navigation | 300 à 350 ms

Erreur réseau | Message discret et possibilité de réessayer | 200 ms

Les animations ne doivent jamais masquer les messages importants.

11. Gestion de prefers-reduced-motion

Le respect des préférences d'accessibilité est obligatoire.

Détecter la préférence avec :

JavaScript
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

Avec useGSAP, prévoir une configuration spécifique pour les utilisateurs qui demandent une réduction des animations.

Élément | Animation standard | prefers-reduced-motion

Apparition des cartes | Fade + déplacement | Fade uniquement

Logo | Scale + fade | Fade uniquement

Illustration | Fade | Affichage immédiat

Cases numériques | Scale + fade | Affichage immédiat

Stagger | 35 à 70 ms | 0 ms

Focus | Transition de bordure | Changement immédiat

Saisie | Scale + fade | Apparition immédiate

Erreur | Secousse horizontale | Bordure et message uniquement

Succès | Scale + fade | Changement d'état immédiat

Bascule 2FA/secours | Slide + fade | Fade court ou remplacement immédiat

Navigation | Transition globale | Navigation immédiate

Contraintes supplémentaires :

Ne jamais supprimer les indicateurs de focus.

Ne jamais supprimer les messages de validation.

Ne jamais désactiver les retours visuels fonctionnels.

Ne jamais imposer de mouvement pour communiquer une erreur ou une réussite.

Respecter également les changements de préférence pendant que la page est ouverte.

12. Architecture React recommandée

Découper l'écran en composants indépendants pour faciliter la maintenance et éviter les conflits entre timelines GSAP.

Composant | Responsabilité | Animation

TwoFactorPage | Orchestration générale | Timeline principale

BrandPanel | Logo, slogan, illustration | Entrée du panneau

TwoFactorCard | Carte principale | Apparition et sortie

SecurityIcon | Icône de protection | Scale et confirmation

OtpInput | Gestion des six chiffres | Focus, saisie, erreur

OtpDigit | Une case individuelle | Apparition du chiffre

VerifyButton | Soumission | Hover, press, loading, success

BackupCodeCard | Mode code de secours | Transition de mode

BackupCodeInput | Champ de secours | Focus, saisie, erreur

AuthFeedback | Messages d'erreur et de succès | Apparition et disparition

AuthFooter | Note et navigation | Fade

12.1. Gestion de l'état React

Prévoir les états suivants :

JavaScript
const [mode, setMode] = useState("totp");

const [otp, setOtp] = useState([
  "8", "4", "7", "2", "", ""
]);

const [backupCode, setBackupCode] = useState("");

const [status, setStatus] = useState("idle");

const [error, setError] = useState(null);

const [activeIndex, setActiveIndex] = useState(4);

Valeurs possibles pour mode :

totp

backup

Valeurs possibles pour status :

idle

loading

success

error

locked

L'état React reste la source de vérité. GSAP ne doit jamais modifier directement les données d'authentification.

12.2. Exemple d'initialisation GSAP
JavaScript
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function TwoFactorCard() {
  const containerRef = useRef(null);

  useGSAP(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power3.out"
      }
    });

    tl.from(".security-icon", {
      opacity: 0,
      scale: 0.8,
      duration: 0.3
    })
    .from(".card-title", {
      opacity: 0,
      y: 10,
      duration: 0.25
    }, "-=0.1")
    .from(".otp-digit", {
      opacity: 0,
      y: 12,
      scale: 0.96,
      duration: 0.25,
      stagger: 0.045
    }, "-=0.05")
    .from(".verify-button", {
      opacity: 0,
      y: 8,
      duration: 0.25
    }, "-=0.05");

  }, {
    scope: containerRef
  });

  return (
    <div ref={containerRef}>
      {/* Contenu de la carte */}
    </div>
  );
}

Cet exemple constitue uniquement la timeline d'entrée. Les interactions, les transitions de mode et les retours de validation doivent être gérés dans des animations indépendantes.

13. Bonnes pratiques d'implémentation et critères de validation

Critère | Exigence

Performance | Privilégier transform et opacity

Nettoyage | Nettoyer les timelines au démontage

React Strict Mode | Éviter les animations dupliquées

Focus | Géré par React et les références DOM

Authentification | Gérée exclusivement par le backend

Saisie | Compatible clavier et presse-papiers

Responsive | Conserver la hiérarchie sur petits écrans

Accessibilité | Labels, aria-live, focus visible

Réseau | Gérer les erreurs et délais de réponse

Sécurité | Ne jamais journaliser les codes OTP ou de secours

Réduction des mouvements | Respecter prefers-reduced-motion

Checklist finale de recette
L'entrée de page est orchestrée et ne dépasse pas 900 ms.
Le focus initial est positionné sur la cinquième case.
La saisie passe automatiquement d'une case à l'autre.
Le retour arrière fonctionne correctement.
Le collage de six chiffres remplit les cases.
Les caractères non numériques sont rejetés.
Le bouton est protégé contre les doubles soumissions.
Le chargement est visuellement identifiable.
Un code incorrect déclenche un retour visuel sobre.
Un code expiré est correctement signalé.
Un code valide déclenche la transition vers l'application.
La bascule vers le code de secours fonctionne.
Le format du code de secours est automatiquement respecté.
Le retour vers la vérification 2FA fonctionne.
Les animations sont nettoyées au démontage.
Aucune animation décorative ne tourne en boucle.
prefers-reduced-motion est intégralement pris en charge.

Résultat attendu : un écran d'authentification élégant, rapide et rassurant, dans lequel GSAP enrichit l'expérience sans jamais prendre le contrôle de la logique fonctionnelle. L'utilisateur doit toujours avoir la sensation de maîtriser le processus de connexion.
