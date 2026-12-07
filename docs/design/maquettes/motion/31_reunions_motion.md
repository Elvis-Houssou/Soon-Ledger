<!-- Générée par ChatGPT le 7 décembre 2026 à partir de la maquette 31_reunions.png -->

## SPÉCIFICATION MOTION — ÉCRAN 31 : RÉUNIONS

Produit : SOON LEDGER
Écran : Réunions
Rôle affiché : Moussa Traoré — Manager
Stack : React + GSAP + @gsap/react (useGSAP)
Mode : Light mode
Unité de référence : millisecondes (ms)

### 1. Principes généraux d'animation

L'objectif est de rendre l'écran vivant, fluide et agréable sans ralentir les opérations de gestion des réunions.

Toutes les animations doivent respecter les règles suivantes :

| Paramètre | Valeur |
|---|---|
| Durée minimale | 150 ms |
| Durée maximale | 600 ms |
| Apparition simple | 200–350 ms |
| Transition de panneau | 250–400 ms |
| Confirmation visuelle | 250–450 ms |
| Easing standard | power2.out |
| Easing apparition | power3.out |
| Easing disparition | power2.in |
| Easing confirmation | back.out(1.3) |
| Déplacement vertical initial | 8–18 px |
| Déplacement horizontal initial | 8–12 px |
| Scale initial | 0.97–0.99 |
| Opacité initiale | 0 |
| Opacité finale | 1 |

Règle fondamentale : les animations ne doivent jamais bloquer les clics, les formulaires, les requêtes API ou les changements d'état.

#### Configuration GSAP recommandée

JavaScript
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

Organisation recommandée :

Texte brut
MeetingsPage
├── Sidebar
├── Topbar
├── PageHeader
├── MainContent
│   ├── UpcomingMeeting
│   ├── MeetingPlanning
│   │   └── MeetingCard[]
│   └── MeetingRecaps
│       └── RecapItem[]
└── RightSidebar
    ├── WeeklySummary
    └── MiniCalendar

## 2. Séquence d'entrée orchestrée de la page

L'entrée doit donner une impression de progression naturelle : navigation, contexte, contenu principal, puis informations secondaires.

#### Tableau — Animation initiale

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Fond principal | Montage | Opacité 0 → 1 | 250 ms, power2.out | 0 ms |
| Sidebar | Montage | X : -12 px, opacité 0 → X : 0, opacité 1 | 350 ms, power3.out | 0 ms |
| Logo SOON LEDGER | Sidebar visible | Opacité 0, Y : -6 px → 1, 0 | 250 ms, power2.out | 100 ms |
| Éléments du menu | Sidebar visible | Y : 8 px, opacité 0 → 0, 1 | 280 ms, power3.out | Stagger 35 ms |
| Entrée active Réunions | Menu monté | Fond bleu, scaleX 0.96 → 1 | 300 ms, power2.out | Après le menu |
| Topbar | Montage | Y : -8 px, opacité 0 → 0, 1 | 300 ms, power3.out | 80 ms |
| Sélecteur organisation | Topbar visible | Opacité 0 → 1 | 250 ms, power2.out | 120 ms |
| Profil utilisateur | Topbar visible | Scale 0.95, opacité 0 → 1 | 280 ms, power2.out | 180 ms |
| Titre Réunions | Montage | Y : 12 px, opacité 0 → 0, 1 | 350 ms, power3.out | 120 ms |
| Sous-titre | Titre visible | Y : 6 px, opacité 0 → 0, 1 | 250 ms, power2.out | 180 ms |
| Boutons d'action | En-tête visible | Y : 8 px, scale 0.98 → 0, 1 | 280 ms, power2.out | 220 ms |
| Prochaine réunion | En-tête visible | Y : 14 px, opacité 0 → 0, 1 | 400 ms, power3.out | 240 ms |
| Planning | Prochaine réunion visible | Y : 12 px, opacité 0 → 0, 1 | 350 ms, power3.out | 320 ms |
| Cartes de réunions | Planning visible | Y : 10 px, opacité 0 → 0, 1 | 280 ms, power3.out | Stagger 65 ms |
| Récapitulatifs | Planning visible | Y : 14 px, opacité 0 → 0, 1 | 350 ms, power3.out | 450 ms |
| Lignes de récapitulatifs | Section visible | Y : 8 px, opacité 0 → 0, 1 | 250 ms, power2.out | Stagger 55 ms |
| Carte Cette semaine | Montage | X : 12 px, opacité 0 → 0, 1 | 350 ms, power3.out | 300 ms |
| Calendrier | Carte hebdomadaire visible | Y : 10 px, opacité 0 → 0, 1 | 350 ms, power3.out | 400 ms |

#### Orchestration globale

La chronologie doit rester relativement courte.

Timeline indicative

0–350 ms

Apparition du fond, de la sidebar et de la topbar.

120–500 ms

Apparition de l'en-tête et de la prochaine réunion.

320–800 ms

Apparition du planning et de ses cartes.

450–900 ms

Apparition des récapitulatifs.

300–800 ms

Apparition de la colonne droite et du calendrier.

Les séquences se chevauchent volontairement. L'utilisateur peut interagir dès que les éléments concernés sont disponibles.

Alternative prefers-reduced-motion : supprimer les translations, scales et staggers. Afficher directement tous les éléments avec une transition d'opacité de 150 ms maximum, ou sans animation.

## 3. Bandeau « Prochaine réunion »

C'est l'élément prioritaire de l'écran. Il doit attirer naturellement le regard sans utiliser de clignotement ni d'animation agressive.

#### Tableau — Animation du bandeau

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte complète | Apparition initiale | Y : 14 px, opacité 0 → 0, 1 | 400 ms, power3.out | Après l'en-tête |
| Badge Prochaine réunion | Carte visible | Scale 0.92 → 1, opacité 0 → 1 | 250 ms, back.out(1.3) | 100 ms |
| Icône calendrier | Carte visible | Scale 0.85 → 1, rotation -8° → 0° | 300 ms, power2.out | 120 ms |
| Titre de réunion | Carte visible | Y : 8 px, opacité 0 → 0, 1 | 300 ms, power3.out | 140 ms |
| Compte à rebours | Carte visible | Scale 0.94 → 1, opacité 0 → 1 | 300 ms, power2.out | 200 ms |
| Lien Google Meet | Carte visible | Opacité 0 → 1, largeur progressive | 300 ms, power2.out | 220 ms |
| Bouton Rejoindre | Carte visible | Scale 0.96 → 1 | 250 ms, power2.out | 260 ms |
| Rappels | Carte visible | Opacité 0 → 1, X : 8 px → 0 | 250 ms, power2.out | 300 ms |

#### Compte à rebours dynamique

Le compte à rebours doit être piloté par une source temporelle indépendante de GSAP.

Exemple d'affichage :

Dans 2 jours et 3 heures.

Dans 1 jour et 5 heures.

Dans 35 minutes.

Dans 5 minutes.

En cours.

Terminée.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Valeur numérique | Changement de valeur | Y : 5 px, opacité 0 → 0, 1 | 180 ms, power2.out | Immédiat |
| Unité de temps | Changement d'unité | Opacité 0.5 → 1 | 180 ms, power2.out | Simultané |
| Badge de compte à rebours | Passage sous 1 heure | Fond et texte évoluent vers une teinte ambre | 300 ms, power2.out | Immédiat |
| État En cours | Heure de début atteinte | Scale 0.95 → 1, opacité 0 → 1 | 300 ms, back.out(1.2) | Immédiat |
| État Terminée | Heure de fin atteinte | Opacité 1 → 0.6 sur le badge | 250 ms, power2.out | Immédiat |

Le compte à rebours ne doit pas être animé continuellement avec GSAP.

Il doit être recalculé à partir de l'heure réelle. GSAP ne sert qu'à animer les changements d'affichage.

#### Mise en évidence de la prochaine réunion

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bordure de la carte | Réunion imminente | Bordure neutre → bleu clair | 300 ms, power2.out | Immédiat |
| Fond du bandeau | Réunion imminente | Blanc → bleu très pâle | 350 ms, power2.out | Immédiat |
| Badge temporel | Passage sous 30 minutes | Fond neutre → ambre clair | 300 ms, power2.out | Immédiat |

Aucun effet de pulsation permanent.

Alternative reduced-motion : conserver les changements de couleur et de texte, mais supprimer les translations, rotations et scales. Les valeurs du compte à rebours sont remplacées directement.

## 4. Section Planning — Cartes des réunions

Chaque carte représente une réunion planifiée, avec son titre, sa fréquence, ses rappels, sa prochaine occurrence, son état actif et son menu de modification.

#### Tableau — Apparition des cartes

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur Planning | Montage | Y : 12 px, opacité 0 → 0, 1 | 350 ms, power3.out | Après le bandeau |
| En-tête Planning | Conteneur visible | Opacité 0 → 1 | 250 ms, power2.out | 80 ms |
| Icône calendrier | En-tête visible | Scale 0.85 → 1 | 250 ms, back.out(1.2) | 100 ms |
| Première carte | Section visible | Y : 10 px, opacité 0 → 0, 1 | 280 ms, power3.out | 100 ms |
| Cartes suivantes | Apparition de la première | Y : 8 px, opacité 0 → 0, 1 | 280 ms, power3.out | Stagger 65 ms |
| Icône de réunion | Carte visible | Scale 0.9 → 1 | 220 ms, power2.out | 60 ms |
| Titre de réunion | Carte visible | Opacité 0 → 1 | 220 ms, power2.out | 70 ms |
| Informations de récurrence | Carte visible | Y : 4 px, opacité 0 → 1 | 220 ms, power2.out | 100 ms |
| Pastilles de rappel | Carte visible | Scale 0.92 → 1 | 220 ms, back.out(1.2) | 130 ms |
| Prochaine occurrence | Carte visible | Opacité 0 → 1 | 250 ms, power2.out | 140 ms |
| Interrupteur Active | Carte visible | Fond gris → bleu, curseur X : 0 → 16 px | 250 ms, power2.out | 160 ms |
| Bouton Modifier | Carte visible | Opacité 0 → 1 | 220 ms, power2.out | 180 ms |

#### Prochaine occurrence

La prochaine occurrence mérite une attention particulière, car elle dépend de la récurrence et des modifications du calendrier.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Date | Chargement des données | Opacité 0 → 1 | 200 ms, power2.out | Immédiat |
| Icône calendrier | Chargement des données | Scale 0.9 → 1 | 200 ms, power2.out | 30 ms |
| Date après modification | Mise à jour de récurrence | Opacité 0 → 1, Y : 4 px → 0 | 250 ms, power2.out | Dès réception des nouvelles données |
| Date après désactivation | Désactivation de la réunion | Opacité 1 → 0.5 | 250 ms, power2.out | Immédiat |
| Date après réactivation | Réactivation de la réunion | Opacité 0.5 → 1 | 250 ms, power2.out | Immédiat |

Le calcul de la prochaine occurrence doit être effectué par la logique métier, pas par GSAP.

#### Réunion désactivée

La réunion désactivée doit rester identifiable tout en étant visuellement secondaire.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte complète | Désactivation confirmée | Opacité 1 → 0.55 | 250 ms, power2.out | Immédiat |
| Icône | Désactivation confirmée | Couleur normale → gris | 250 ms, power2.out | Simultané |
| Titre | Désactivation confirmée | Couleur principale → secondaire | 250 ms, power2.out | Simultané |
| Interrupteur | Désactivation | Curseur X : 16 → 0 px | 250 ms, power2.out | Immédiat |
| Badge Désactivée | Désactivation confirmée | Scale 0.9 → 1, opacité 0 → 1 | 250 ms, back.out(1.2) | 80 ms |

L'état désactivé doit être conservé même après un rechargement de page.

Alternative reduced-motion : apparition immédiate des cartes, sans stagger. Les changements d'état se font par modification directe des couleurs et de l'opacité, sans translation ni scale.

## 5. Micro-interactions des cartes de réunions

#### Survol et focus

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte active | Survol | Y : 0 → -2 px, ombre légère renforcée | 200 ms, power2.out | Immédiat |
| Bordure | Survol | #E2E8F0 → #CBD5E1 | 180 ms, power2.out | Simultané |
| Icône calendrier | Survol | Fond bleu pâle légèrement renforcé | 180 ms, power2.out | Simultané |
| Titre | Survol | Couleur #0F172A → bleu foncé | 180 ms, power2.out | Simultané |
| Carte | Fin du survol | Y : -2 → 0 px, ombre normale | 200 ms, power2.out | Immédiat |
| Carte | Focus clavier | Bordure bleue et outline visible | 180 ms, power2.out | Immédiat |
| Bouton Modifier | Survol | Fond blanc → bleu très pâle | 180 ms, power2.out | Immédiat |
| Bouton Modifier | Clic | Scale 1 → 0.97 → 1 | 180 ms, power2.out | Immédiat |

#### Interrupteur Active

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Track | Clic | Gris → bleu | 250 ms, power2.out | Immédiat |
| Curseur | Clic | X : 0 → 16 px | 250 ms, power2.out | Simultané |
| Curseur | Confirmation | Scale 0.9 → 1 | 180 ms, back.out(1.3) | 80 ms |
| Libellé | Changement d'état | Opacité 0.5 → 1 | 180 ms, power2.out | Simultané |

Important : l'état visuel optimiste peut changer immédiatement, sans attendre la réponse API. En cas d'échec, restaurer l'état précédent et afficher un toast explicatif.

Alternative reduced-motion : transition directe du track et du curseur, sans effet de rebond.

## 6. Menus « Modifier » et panneaux latéraux

L'action Modifier ouvre un panneau latéral permettant de modifier une réunion.

#### Tableau — Ouverture et fermeture

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Overlay | Clic Modifier | Opacité 0 → 0.4 | 200 ms, power2.out | Immédiat |
| Panneau latéral | Clic Modifier | X : 40 px → 0, opacité 0 → 1 | 350 ms, power3.out | Immédiat |
| En-tête du panneau | Panneau visible | Y : 8 px → 0 | 250 ms, power2.out | 80 ms |
| Champs du formulaire | Panneau visible | Y : 8 px, opacité 0 → 0, 1 | 250 ms, power2.out | Stagger 35 ms |
| Boutons d'action | Formulaire visible | Opacité 0 → 1 | 250 ms, power2.out | 180 ms |
| Overlay | Fermeture | Opacité 0.4 → 0 | 200 ms, power2.in | Immédiat |
| Panneau latéral | Fermeture | X : 0 → 40 px, opacité 1 → 0 | 250 ms, power2.in | Immédiat |

#### Menu contextuel

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Menu | Clic sur chevron | Y : -6 px, scale 0.97 → 0, 1 | 180 ms, power2.out | Immédiat |
| Options | Menu visible | Opacité 0 → 1 | 150 ms, power2.out | 30 ms |
| Option survolée | Survol | Fond blanc → bleu très pâle | 150 ms, power2.out | Immédiat |
| Menu | Clic extérieur | Opacité 1 → 0, Y : 0 → -4 px | 150 ms, power2.in | Immédiat |

Alternative reduced-motion : le panneau apparaît sans translation, avec une transition d'opacité de 150 ms. Les menus s'affichent sans scale.

## 7. Section Récapitulatifs

Cette section affiche chronologiquement les comptes rendus publiés.

Elle comprend :

Un champ de recherche.

Des regroupements mensuels.

Les dates de publication.

Le titre de la réunion.

La réunion associée.

La source du récapitulatif.

L'auteur.

Un aperçu du contenu.

Un lien Enregistrement.

#### Tableau — Apparition des récapitulatifs

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur Récapitulatifs | Montage | Y : 12 px, opacité 0 → 0, 1 | 350 ms, power3.out | Après Planning |
| En-tête | Conteneur visible | Opacité 0 → 1 | 220 ms, power2.out | 60 ms |
| Champ recherche | En-tête visible | X : 8 px, opacité 0 → 0, 1 | 250 ms, power2.out | 100 ms |
| Groupe Décembre 2026 | Chargement | Y : 6 px, opacité 0 → 0, 1 | 250 ms, power2.out | 120 ms |
| Première ligne | Groupe visible | Y : 8 px, opacité 0 → 0, 1 | 250 ms, power3.out | 160 ms |
| Lignes suivantes | Première ligne visible | Y : 6 px, opacité 0 → 0, 1 | 250 ms, power2.out | Stagger 55 ms |
| Badge Google Meet | Ligne visible | Scale 0.94 → 1 | 200 ms, power2.out | 80 ms |
| Badge Fireflies | Ligne visible | Scale 0.94 → 1 | 200 ms, power2.out | 80 ms |
| Avatar auteur | Ligne visible | Scale 0.85 → 1 | 250 ms, back.out(1.2) | 100 ms |
| Aperçu du contenu | Ligne visible | Opacité 0 → 1 | 250 ms, power2.out | 110 ms |
| Lien Enregistrement | Ligne visible | Opacité 0 → 1 | 220 ms, power2.out | 140 ms |
| Groupe Novembre 2026 | Groupe précédent visible | Y : 8 px, opacité 0 → 0, 1 | 250 ms, power2.out | 180 ms |

#### Survol des lignes

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Ligne complète | Survol | Fond blanc → #F8FAFC | 180 ms, power2.out | Immédiat |
| Bordure inférieure | Survol | #E2E8F0 → #CBD5E1 | 180 ms, power2.out | Simultané |
| Titre | Survol | Couleur principale → bleu | 180 ms, power2.out | Immédiat |
| Avatar | Survol | Scale 1 → 1.04 | 180 ms, power2.out | Immédiat |
| Lien Enregistrement | Survol | X : 0 → 3 px | 180 ms, power2.out | Immédiat |
| Ligne | Fin du survol | Retour à l'état initial | 180 ms, power2.out | Immédiat |

#### Dépliage d'un récapitulatif

Au clic sur une ligne ou une commande dédiée, le contenu complet du récapitulatif apparaît directement sous la ligne concernée.

Le contenu peut comprendre :

Les points abordés.

Les décisions prises.

Les actions attribuées.

Les échéances.

Les participants.

Le lien vers l'enregistrement externe.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur du détail | Clic sur une ligne | Hauteur 0 → hauteur calculée, opacité 0 → 1 | 350 ms, power2.out | Immédiat |
| Séparateur | Dépliage | Largeur 0 → 100 % | 250 ms, power2.out | 50 ms |
| Points abordés | Détail visible | Y : 6 px, opacité 0 → 0, 1 | 250 ms, power2.out | 70 ms |
| Décisions | Contenu visible | Y : 6 px, opacité 0 → 0, 1 | 250 ms, power2.out | 110 ms |
| Actions attribuées | Contenu visible | Y : 6 px, opacité 0 → 0, 1 | 250 ms, power2.out | 150 ms |
| Échéances | Contenu visible | Opacité 0 → 1 | 200 ms, power2.out | 190 ms |
| Chevron | Dépliage | Rotation 0° → 180° | 220 ms, power2.out | Immédiat |
| Conteneur du détail | Repliage | Hauteur calculée → 0, opacité 1 → 0 | 250 ms, power2.in | Immédiat |
| Chevron | Repliage | Rotation 180° → 0° | 220 ms, power2.out | Immédiat |

Implémentation : utiliser gsap.fromTo() sur un conteneur mesuré avec height: auto à l'arrivée. Éviter de laisser une hauteur fixe qui pourrait couper le contenu.

Pour des raisons d'accessibilité, l'état développé doit aussi être reflété par aria-expanded.

Alternative reduced-motion : afficher et masquer directement le contenu avec une transition d'opacité de 150 ms maximum, sans animation de hauteur.

## 8. Recherche et filtres

La recherche doit être instantanément utilisable et ne jamais être bloquée par une animation.

#### Tableau — Champ de recherche

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champ | Focus | Bordure #E2E8F0 → #2563EB | 180 ms, power2.out | Immédiat |
| Anneau de focus | Focus clavier | Opacité 0 → 1 | 150 ms, power2.out | Immédiat |
| Icône loupe | Focus | Couleur secondaire → bleu | 180 ms, power2.out | Immédiat |
| Texte saisi | Saisie | Aucun déplacement ; mise à jour immédiate | 0 ms | Immédiat |
| Icône effacer | Valeur non vide | Scale 0.8 → 1, opacité 0 → 1 | 180 ms, power2.out | Immédiat |
| Résultats | Recherche validée | Anciennes lignes opacité 1 → 0.4 | 150 ms, power2.out | Immédiat |
| Nouveaux résultats | Réponse API | Y : 6 px, opacité 0 → 0, 1 | 250 ms, power2.out | Dès réception |
| Aucun résultat | Résultat vide | Opacité 0 → 1, Y : 6 px → 0 | 250 ms, power2.out | Immédiat |
| Effacement | Clic sur effacer | Valeur et résultats réinitialisés | 150 ms, power2.out | Immédiat |

#### Filtres de réunion

Les filtres peuvent inclure :

Toutes les réunions.

Réunions actives.

Réunions désactivées.

Réunions récurrentes.

Réunions ponctuelles.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton filtre | Survol | Fond blanc → bleu pâle | 180 ms, power2.out | Immédiat |
| Chevron | Ouverture | Rotation 0° → 180° | 180 ms, power2.out | Immédiat |
| Liste des options | Ouverture | Y : -5 px, scale 0.98 → 0, 1 | 180 ms, power2.out | Immédiat |
| Option sélectionnée | Sélection | Fond neutre → bleu pâle | 180 ms, power2.out | Immédiat |
| Indicateur de sélection | Sélection | Scale 0 → 1 | 180 ms, back.out(1.2) | 30 ms |
| Cartes filtrées | Réponse du filtre | Opacité 0 → 1, Y : 5 px → 0 | 250 ms, power2.out | Dès actualisation |
| Nombre de résultats | Mise à jour | Opacité 0.5 → 1 | 180 ms, power2.out | Simultané |

#### Tri des réunions

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Menu de tri | Clic | Y : -5 px → 0 | 180 ms, power2.out | Immédiat |
| Cartes | Changement de tri | Transition FLIP de leur position | 350 ms, power2.out | Après tri des données |
| Indicateur de tri | Sélection | Opacité 0 → 1 | 180 ms, power2.out | Immédiat |

Pour le tri, privilégier gsap.flip avec le plugin Flip, en conservant les identifiants stables des cartes.

Alternative reduced-motion : afficher les résultats directement, sans animation des lignes ni transition FLIP. Les états sélectionnés restent identifiables par leur couleur et leur contour.

## 9. Colonne droite — Carte « Cette semaine »

Cette carte présente les statistiques de la semaine.

3 réunions.

2 récapitulatifs publiés.

#### Tableau — Apparition et compteurs

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte complète | Montage | X : 12 px, opacité 0 → 0, 1 | 350 ms, power3.out | 300 ms |
| Titre | Carte visible | Opacité 0 → 1 | 220 ms, power2.out | 80 ms |
| Carte KPI Réunions | Titre visible | Y : 8 px, opacité 0 → 0, 1 | 280 ms, power2.out | 100 ms |
| Carte KPI Récapitulatifs | KPI précédente visible | Y : 8 px, opacité 0 → 0, 1 | 280 ms, power2.out | 70 ms |
| Icône calendrier | KPI visible | Scale 0.85 → 1 | 250 ms, back.out(1.2) | 80 ms |
| Icône document | KPI visible | Scale 0.85 → 1 | 250 ms, back.out(1.2) | 100 ms |
| Chiffre 3 | Données chargées | Compteur 0 → 3 | 450 ms, power2.out | 100 ms |
| Chiffre 2 | Données chargées | Compteur 0 → 2 | 450 ms, power2.out | 150 ms |
| Libellés | Chiffres visibles | Opacité 0 → 1 | 200 ms, power2.out | 180 ms |
| Liste des réunions | KPI visibles | Y : 8 px, opacité 0 → 0, 1 | 250 ms, power2.out | 220 ms |

#### Liste des réunions de la semaine

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Première ligne | Chargement | Opacité 0 → 1, Y : 6 px → 0 | 250 ms, power2.out | 100 ms |
| Lignes suivantes | Première ligne visible | Y : 6 px → 0 | 220 ms, power2.out | Stagger 50 ms |
| Icône calendrier | Ligne visible | Scale 0.9 → 1 | 200 ms, power2.out | 50 ms |
| Indicateur de statut | Ligne visible | Scale 0.85 → 1 | 220 ms, back.out(1.2) | 100 ms |
| Ligne survolée | Survol | Fond transparent → #F8FAFC | 180 ms, power2.out | Immédiat |

Alternative reduced-motion : les KPI apparaissent sans translation, les chiffres sont affichés directement à leur valeur finale et les lignes apparaissent sans stagger.

## 10. Calendrier mensuel compact

Le calendrier permet de visualiser les jours comportant une réunion.

Il doit présenter une interaction discrète et précise.

#### Tableau — Apparition du calendrier

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Carte calendrier | Montage | Y : 10 px, opacité 0 → 0, 1 | 350 ms, power3.out | Après la carte hebdomadaire |
| Titre Calendrier | Carte visible | Opacité 0 → 1 | 220 ms, power2.out | 80 ms |
| Sélecteur de mois | Titre visible | Scale 0.97 → 1 | 220 ms, power2.out | 120 ms |
| Jours de la semaine | Calendrier visible | Opacité 0 → 1 | 200 ms, power2.out | 160 ms |
| Cases des dates | Jours visibles | Opacité 0 → 1, Y : 4 px → 0 | 220 ms, power2.out | Stagger 12 ms |
| Points bleus | Dates visibles | Scale 0 → 1 | 220 ms, back.out(1.2) | 250 ms |
| Jour sélectionné | Sélection | Fond transparent → bleu pâle, scale 0.95 → 1 | 220 ms, power2.out | Immédiat |

#### Navigation entre les mois

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Flèche précédente | Clic | Scale 1 → 0.9 → 1 | 180 ms, power2.out | Immédiat |
| Flèche suivante | Clic | Scale 1 → 0.9 → 1 | 180 ms, power2.out | Immédiat |
| Nom du mois | Navigation | Opacité 0.4 → 1, Y : 4 px → 0 | 200 ms, power2.out | Immédiat |
| Grille précédente | Changement de mois | Opacité 1 → 0 | 150 ms, power2.in | Immédiat |
| Nouvelle grille | Données disponibles | Opacité 0 → 1, Y : 5 px → 0 | 250 ms, power2.out | Après mise à jour |
| Points de réunion | Nouvelle grille visible | Scale 0 → 1 | 200 ms, back.out(1.2) | 100 ms |

#### Interaction avec un jour

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Case du jour | Survol | Fond transparent → #EFF6FF | 150 ms, power2.out | Immédiat |
| Numéro du jour | Survol | Couleur principale → bleu | 150 ms, power2.out | Simultané |
| Jour sélectionné | Clic | Fond bleu pâle, scale 0.95 → 1 | 200 ms, power2.out | Immédiat |
| Liste associée au jour | Sélection | Opacité 0 → 1 | 250 ms, power2.out | Après sélection |

Alternative reduced-motion : afficher les cases directement. Lors du changement de mois, remplacer uniquement les données et les libellés, sans transition spatiale.

## 11. Boutons d'action principaux

Deux actions importantes sont présentes dans l'en-tête :

Publier un récapitulatif.

Planifier une réunion.

#### Tableau — Micro-interactions

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Bouton secondaire | Survol | Fond blanc → #F1F5F9 | 180 ms, power2.out | Immédiat |
| Bouton primaire | Survol | Bleu #2563EB → #1D4ED8 | 180 ms, power2.out | Immédiat |
| Icône du bouton | Survol | Translation X : 0 → 2 px | 180 ms, power2.out | Simultané |
| Bouton | Clic | Scale 1 → 0.97 → 1 | 180 ms, power2.out | Immédiat |
| Bouton en chargement | Requête en cours | Opacité 1 → 0.8 | 180 ms, power2.out | Immédiat |
| Bouton après succès | Succès API | Retour à l'état normal | 200 ms, power2.out | Immédiat |
| Bouton désactivé | Validation invalide | Opacité 1 → 0.5 | 180 ms, power2.out | Immédiat |

La requête doit partir immédiatement au clic. Le feedback visuel accompagne la requête, sans attendre la fin d'une animation.

Alternative reduced-motion : supprimer les transformations d'échelle et de translation. Conserver uniquement les changements de couleur.

## 12. Formulaire « Planifier une réunion »

Le panneau de création doit permettre de définir une réunion récurrente ou ponctuelle.

Champs concernés :

Titre.

Description.

Type de réunion.

Jours de récurrence.

Date.

Heure.

Durée.

Lieu ou lien de visioconférence.

Rappels.

Destinataires.

Publication.

#### Tableau — Ouverture du formulaire

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Overlay | Clic Planifier | Opacité 0 → 0.4 | 200 ms, power2.out | 0 ms |
| Panneau | Clic Planifier | X : 40 px → 0, opacité 0 → 1 | 350 ms, power3.out | 0 ms |
| Titre | Panneau visible | Y : 8 px → 0 | 250 ms, power2.out | 80 ms |
| Champs | Panneau visible | Y : 8 px, opacité 0 → 0, 1 | 250 ms, power2.out | Stagger 35 ms |
| Bouton de validation | Formulaire visible | Scale 0.97 → 1 | 220 ms, power2.out | 250 ms |

#### Bascule récurrente / ponctuelle

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Onglet récurrent | Clic | Fond neutre → bleu pâle | 180 ms, power2.out | Immédiat |
| Onglet ponctuel | Clic | Fond neutre → bleu pâle | 180 ms, power2.out | Immédiat |
| Champ jours | Choix récurrent | Opacité 0 → 1, Y : 6 px → 0 | 250 ms, power2.out | Immédiat |
| Champ date | Choix ponctuel | Opacité 0 → 1, Y : 6 px → 0 | 250 ms, power2.out | Immédiat |
| Champs non concernés | Changement de type | Opacité 1 → 0 | 150 ms, power2.in | Immédiat |

Les champs ne doivent pas être simplement cachés visuellement : leur état doit également être géré correctement dans React.

#### Sélection des jours

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Jour non sélectionné | Clic | Fond gris → bleu pâle | 180 ms, power2.out | Immédiat |
| Jour sélectionné | Clic | Fond bleu pâle → bleu | 180 ms, power2.out | Immédiat |
| Libellé du jour | Sélection | Couleur secondaire → bleu | 180 ms, power2.out | Simultané |
| Indicateur de sélection | Sélection | Scale 0 → 1 | 180 ms, back.out(1.2) | Immédiat |

#### Rappels et notifications

Les rappels doivent être envoyés à toute l'équipe, dans l'application et par e-mail.

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Option de rappel | Activation | Fond neutre → bleu pâle | 180 ms, power2.out | Immédiat |
| Case cochée | Activation | Scale 0.8 → 1 | 180 ms, back.out(1.2) | Immédiat |
| Libellé | Activation | Opacité 0.7 → 1 | 180 ms, power2.out | Simultané |
| Groupe destinataires | Ouverture | Y : 6 px, opacité 0 → 0, 1 | 220 ms, power2.out | 50 ms |

#### Validation et confirmation

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Champs invalides | Validation | Bordure neutre → ambre ou couleur d'erreur adaptée | 180 ms, power2.out | Immédiat |
| Message d'erreur | Validation | Y : -4 px → 0, opacité 0 → 1 | 200 ms, power2.out | 30 ms |
| Bouton Enregistrer | Clic valide | Scale 1 → 0.97 → 1 | 180 ms, power2.out | Immédiat |
| Indicateur chargement | Requête | Opacité 0 → 1 | 180 ms, power2.out | Immédiat |
| Confirmation | Succès | Icône scale 0.7 → 1, opacité 0 → 1 | 300 ms, back.out(1.3) | Immédiat |
| Fermeture du panneau | Succès | X : 0 → 40 px, opacité 1 → 0 | 250 ms, power2.in | Après confirmation |
| Nouvelle carte | Succès | Y : 8 px, opacité 0 → 0, 1 | 300 ms, power3.out | Après actualisation |

Alternative reduced-motion : tous les champs changent d'état sans déplacement. Les confirmations utilisent uniquement une transition d'opacité.

## 13. Formulaire « Publier un récapitulatif »

SOON LEDGER ne réalise pas l'enregistrement des réunions. L'utilisateur colle un récapitulatif provenant d'un outil externe.

Sources possibles :

Google Meet.

Zoom.

Fireflies.

Otter.

Le formulaire doit permettre de sélectionner la réunion associée, la source, l'auteur, puis de coller le contenu.

#### Tableau — Ouverture et saisie

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Overlay | Clic Publier | Opacité 0 → 0.4 | 200 ms, power2.out | Immédiat |
| Panneau | Clic Publier | X : 40 px → 0 | 350 ms, power3.out | Immédiat |
| Sélecteur réunion | Panneau visible | Opacité 0 → 1 | 220 ms, power2.out | 80 ms |
| Sélecteur source | Réunion sélectionnée | Y : 6 px → 0 | 220 ms, power2.out | 100 ms |
| Zone de texte | Panneau visible | Opacité 0 → 1 | 250 ms, power2.out | 130 ms |
| Zone de texte focus | Focus | Bordure grise → bleue | 180 ms, power2.out | Immédiat |
| Texte collé | Collage | Aucun déplacement, affichage immédiat | 0 ms | Immédiat |
| Compteur de caractères | Saisie | Mise à jour numérique directe | 0 ms | Immédiat |
| Bouton Publier | Validation réussie | Scale 0.97 → 1 | 200 ms, power2.out | Immédiat |
| Confirmation | Succès API | Scale 0.8 → 1, opacité 0 → 1 | 300 ms, back.out(1.3) | Immédiat |

#### Sélection de la source

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Badge Google Meet | Sélection | Fond neutre → bleu pâle | 180 ms, power2.out | Immédiat |
| Badge Zoom | Sélection | Fond neutre → bleu pâle | 180 ms, power2.out | Immédiat |
| Badge Fireflies | Sélection | Fond neutre → bleu pâle | 180 ms, power2.out | Immédiat |
| Badge Otter | Sélection | Fond neutre → bleu pâle | 180 ms, power2.out | Immédiat |
| Indicateur actif | Sélection | Scale 0 → 1 | 180 ms, back.out(1.2) | Simultané |

Alternative reduced-motion : tous les états de sélection sont appliqués immédiatement, sans transition de scale ou de déplacement.

## 14. Notifications Toast

Les toasts doivent communiquer immédiatement le résultat d'une action.

Ils apparaissent en haut à droite de l'écran, sous la topbar, sans masquer les actions importantes.

#### Types de notifications

Réunion créée.

Réunion modifiée.

Réunion désactivée.

Réunion réactivée.

Récapitulatif publié.

Échec de publication.

Erreur de connexion.

Rappels programmés.

#### Tableau — Animations des toasts

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Conteneur toast | Succès API | X : 20 px, Y : -4 px, opacité 0 → 0, 1 | 300 ms, power3.out | Immédiat |
| Icône de succès | Toast visible | Scale 0.7 → 1 | 250 ms, back.out(1.3) | 80 ms |
| Titre | Toast visible | Opacité 0 → 1 | 180 ms, power2.out | 50 ms |
| Description | Toast visible | Y : 4 px → 0, opacité 0 → 1 | 200 ms, power2.out | 80 ms |
| Barre de progression | Apparition | ScaleX 1 → 0 | Selon durée de vie du toast | Immédiat |
| Toast | Fermeture manuelle | X : 0 → 20 px, opacité 1 → 0 | 200 ms, power2.in | Immédiat |
| Toast | Expiration | Opacité 1 → 0, Y : 0 → -4 px | 200 ms, power2.in | Après délai d'affichage |

#### Durées d'affichage

| Type | Durée indicative |
|---|---|
| Succès simple | 3 000 ms |
| Modification | 3 000 ms |
| Publication | 3 500 ms |
| Avertissement | 4 000 ms |
| Erreur | 5 000 ms |

Une erreur importante ne doit pas disparaître avant que l'utilisateur ait eu le temps de la lire.

Les toasts doivent :

Pouvoir être fermés manuellement.

Être accessibles au clavier.

Utiliser aria-live.

Ne pas empêcher l'interaction avec l'écran.

Être empilés proprement si plusieurs événements arrivent simultanément.

Alternative reduced-motion : apparition et disparition par fondu de 150 ms, sans translation ni rebond.

## 15. Micro-interactions globales

#### Sidebar

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Élément de menu | Survol | Fond transparent → navy plus clair | 180 ms, power2.out | Immédiat |
| Icône | Survol | Couleur secondaire → blanc | 180 ms, power2.out | Simultané |
| Entrée active | Survol | Fond bleu → bleu légèrement plus clair | 180 ms, power2.out | Immédiat |
| Texte | Survol | Opacité 0.85 → 1 | 180 ms, power2.out | Immédiat |

#### Topbar

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Cloche | Survol | Fond neutre → bleu pâle | 180 ms, power2.out | Immédiat |
| Badge notification | Nouvelle notification | Scale 0.8 → 1 | 220 ms, back.out(1.3) | Immédiat |
| Avatar | Survol | Scale 1 → 1.04 | 180 ms, power2.out | Immédiat |
| Menu profil | Ouverture | Y : -5 px → 0, opacité 0 → 1 | 200 ms, power2.out | Immédiat |

#### Liens et icônes

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Lien textuel | Survol | Couleur secondaire → bleu | 150 ms, power2.out | Immédiat |
| Icône de lien | Survol | X : 0 → 2 px | 150 ms, power2.out | Simultané |
| Bouton icône | Survol | Fond transparent → gris clair | 180 ms, power2.out | Immédiat |
| Bouton icône | Clic | Scale 1 → 0.92 → 1 | 180 ms, power2.out | Immédiat |

#### États de chargement

| Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement |
|---|---|---|---|---|
| Skeleton planning | Chargement API | Opacité 0.6 → 1 → 0.6 | 600 ms, power2.inOut | Répétition pendant chargement |
| Skeleton récapitulatifs | Chargement API | Opacité 0.6 → 1 → 0.6 | 600 ms, power2.inOut | Répétition pendant chargement |
| Contenu chargé | Réponse API | Opacité 0 → 1 | 250 ms, power2.out | Immédiat |
| Erreur de chargement | Échec API | Opacité 0 → 1, Y : 5 px → 0 | 250 ms, power2.out | Immédiat |

Alternative reduced-motion : skeleton statique, sans animation de pulsation. Afficher directement le contenu dès réception des données.

## 16. Gestion de prefers-reduced-motion

Il faut centraliser la détection de cette préférence pour éviter de disperser les conditions dans tous les composants.

Exemple :

JavaScript
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

Avec GSAP :

JavaScript
useGSAP(() => {
  const mm = gsap.matchMedia();

  mm.add(
    "(prefers-reduced-motion: no-preference)",
    () => {
      gsap.from(".meeting-card", {
        opacity: 0,
        y: 10,
        duration: 0.28,
        stagger: 0.065,
        ease: "power3.out",
      });
    }
  );

  mm.add(
    "(prefers-reduced-motion: reduce)",
    () => {
      gsap.set(".meeting-card", {
        opacity: 1,
        y: 0,
        clearProps: "transform",
      });
    }
  );

  return () => mm.revert();
});

Les tableaux précédents définissent déjà les alternatives reduced-motion pour chaque catégorie d'animation.

Principes complémentaires :

Ne jamais supprimer une information uniquement parce que l'utilisateur préfère réduire les animations.

Conserver les changements de couleur et les états visuels utiles.

Supprimer les mouvements décoratifs.

Supprimer les compteurs animés.

Supprimer les staggers.

Conserver les transitions de visibilité essentielles, avec une durée réduite.

Respecter les changements de préférence pendant que l'application est ouverte.

## 17. Architecture technique React + GSAP

#### Organisation des composants

Texte brut
src/
└── features/
    └── meetings/
        ├── components/
        │   ├── MeetingsHeader.jsx
        │   ├── UpcomingMeeting.jsx
        │   ├── MeetingPlanning.jsx
        │   ├── MeetingCard.jsx
        │   ├── MeetingFilters.jsx
        │   ├── MeetingRecaps.jsx
        │   ├── RecapItem.jsx
        │   ├── WeeklySummary.jsx
        │   ├── MiniCalendar.jsx
        │   ├── MeetingForm.jsx
        │   ├── RecapForm.jsx
        │   └── MeetingToast.jsx
        ├── hooks/
        │   ├── useMeetingCountdown.js
        │   ├── useMeetingAnimations.js
        │   ├── useRecapAnimations.js
        │   └── useReducedMotion.js
        └── animations/
            ├── meetingAnimations.js
            ├── recapAnimations.js
            └── panelAnimations.js

#### Exemple : animation des cartes

JavaScript
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function MeetingPlanning({ meetings }) {
  const container = useRef(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray(".meeting-card");

      gsap.fromTo(
        cards,
        {
          opacity: 0,
          y: 10,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          stagger: 0.065,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    },
    {
      scope: container,
      dependencies: [meetings],
      revertOnUpdate: true,
    }
  );

  return (
    <section ref={container}>
      {meetings.map((meeting) => (
        <MeetingCard
          key={meeting.id}
          meeting={meeting}
        />
      ))}
    </section>
  );
}

Attention : dans une implémentation réelle, ne pas relancer toute l'animation à chaque modification d'une propriété de réunion. Il faut distinguer le premier chargement, l'ajout d'une carte et la mise à jour d'une carte existante.

#### Exemple : animation de survol

JavaScript
const handleMouseEnter = (element) => {
  gsap.to(element, {
    y: -2,
    duration: 0.2,
    ease: "power2.out",
  });
};

const handleMouseLeave = (element) => {
  gsap.to(element, {
    y: 0,
    duration: 0.2,
    ease: "power2.out",
  });
};

Utiliser également onFocus et onBlur pour les interactions clavier, sans rendre le survol indispensable à la compréhension de l'interface.

#### Exemple : animation du panneau latéral

JavaScript
const openPanel = (panel) => {
  gsap.to(panel, {
    x: 0,
    opacity: 1,
    duration: 0.35,
    ease: "power3.out",
  });
};

const closePanel = (panel) => {
  gsap.to(panel, {
    x: 40,
    opacity: 0,
    duration: 0.25,
    ease: "power2.in",
  });
};

Les fonctions d'ouverture et de fermeture doivent rester indépendantes des fonctions de requêtes API.

## 18. Gestion des performances et des interactions

Quelques règles techniques sont particulièrement importantes pour cet écran.

| Élément | Recommandation |
|---|---|
| Propriétés animées | Privilégier transform et opacity |
| Dimensions | Animer height uniquement pour les dépliages nécessaires |
| Listes | Utiliser des clés React stables |
| Cartes | Utiliser GSAP Flip pour les changements d'ordre |
| Compte à rebours | Calcul indépendant de GSAP |
| API | Ne jamais attendre une animation pour déclencher une requête |
| Formulaires | Ne jamais bloquer la saisie |
| Toasts | Utiliser une file d'affichage |
| Nettoyage | Utiliser le contexte et le nettoyage automatique de useGSAP |
| Survol | Éviter les animations simultanées inutiles |
| Accessibilité | Conserver focus, clavier et attributs ARIA |
| Chargement | Éviter les animations de contenu non encore disponible |

Attention aux listes dynamiques : lorsqu'une réunion est ajoutée, modifiée ou supprimée, ne pas rejouer l'animation d'entrée de toutes les cartes. Animer uniquement l'élément concerné et, si nécessaire, ses voisins avec Flip.

## 19. Synthèse des priorités motion

Voici l'ordre d'importance recommandé pour le développement.

Priorité 1 — Essentielle

À implémenter

Séquence d'entrée de la page.

Apparition des cartes de réunions.

Mise en évidence de la prochaine réunion.

Compte à rebours dynamique.

Ouverture et fermeture des panneaux.

Dépliage des récapitulatifs.

Retours d'action et toasts.

Priorité 2 — Importante

À implémenter

Transitions des filtres.

Changement de mois du calendrier.

Interrupteurs Active / Désactivée.

Compteurs de statistiques.

Transitions des dates de prochaine occurrence.

Priorité 3 — Finition

Polissage

Survol des cartes.

Micro-interactions des icônes.

Transitions des badges de source.

Animations des boutons.

Effets de focus.

### 20. Critères de validation finale

Avant de considérer l'écran terminé, vérifier les points suivants :

L'écran apparaît sans flash ni déplacement brutal.
Les animations d'entrée ne dépassent pas 600 ms individuellement.
Les cartes apparaissent avec un stagger régulier.
Le compte à rebours affiche toujours une valeur calculée à partir de l'heure réelle.
Les réunions récurrentes calculent correctement leur prochaine occurrence.
Les réunions désactivées sont visuellement différenciées.
Les récapitulatifs peuvent être dépliés et repliés sans saut de mise en page.
Les filtres fonctionnent immédiatement.
Le calendrier change de mois sans bloquer les interactions.
Les toasts ne masquent pas les boutons importants.
Les animations ne bloquent aucune requête.
Les interactions sont accessibles au clavier.
prefers-reduced-motion est respecté sur toutes les zones.
Aucun mouvement permanent ou clignotement inutile n'est présent.
Les animations restent fluides sur des listes contenant plusieurs dizaines de réunions.

Résultat attendu : un écran Réunions qui possède une identité motion cohérente avec SOON LEDGER : animations discrètes, transitions fluides, retours visuels précis et hiérarchie claire. L'interface doit donner une sensation de maîtrise et de réactivité, sans transformer la gestion des réunions en expérience visuellement bruyante.
