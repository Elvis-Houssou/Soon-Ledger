<!-- Générée par ChatGPT le 7 décembre 2026 à partir de la maquette 30_parametres_general.png -->

SPÉCIFICATION MOTION — ÉCRAN 30

SOON LEDGER — Paramètres / Général

React
GSAP
@gsap/react
Desktop 1536 × 1024
Light mode
1. Principes généraux et configuration

L'objectif est de donner à cet écran une sensation de fluidité, de précision et de stabilité. Les animations doivent accompagner les actions de configuration sans ralentir la manipulation des paramètres.

Paramètre | Spécification

Bibliothèque | GSAP 3 + @gsap/react

Hook principal | useGSAP()

Durée minimale | 150 ms

Durée maximale | 450 ms

Easing standard | power2.out

Easing entrée | power3.out

Easing sortie | power2.in

Easing interaction | power2.out

Easing confirmation | back.out(1.4)

Stagger standard | 35 à 60 ms

Transform privilégié | y, scale, autoAlpha

Performance | Priorité à transform et opacity

Boucles | Aucune animation en boucle

Défilement | Aucun déplacement automatique de page

Règles fondamentales :

Ne jamais animer les dimensions des éléments lorsque transform peut suffire.

Ne jamais bloquer une interaction pendant une animation.

Ne pas rejouer toute la séquence d'entrée après une modification.

Les animations doivent être interrompables et compatibles avec les changements rapides d'état.

Les animations d'interface ne doivent jamais être responsables de la logique métier.

2. Séquence d'entrée orchestrée de la page

À l'ouverture de l'écran, l'interface doit apparaître progressivement, avec une hiérarchie visuelle claire.

Élément | Animation (départ → arrivée) | Durée | Easing | Délai / Stagger

Fond principal | autoAlpha: 0 → 1 | 200 ms | power2.out | 0 ms

Sidebar | x: -16 → 0, autoAlpha: 0 → 1 | 350 ms | power3.out | 0 ms

Logo SOON LEDGER | y: -6 → 0, autoAlpha: 0 → 1 | 250 ms | power2.out | 100 ms

Menu sidebar | x: -8 → 0, autoAlpha: 0 → 1 | 250 ms | power2.out | 120 ms

Items du menu | y: 6 → 0, autoAlpha: 0 → 1 | 220 ms | power2.out | Stagger 35 ms

Header supérieur | y: -8 → 0, autoAlpha: 0 → 1 | 250 ms | power2.out | 80 ms

Icône Paramètres | scale: 0.88 → 1, autoAlpha: 0 → 1 | 300 ms | back.out(1.3) | 100 ms

Titre et description | y: 12 → 0, autoAlpha: 0 → 1 | 300 ms | power3.out | 130 ms

Onglets | y: 8 → 0, autoAlpha: 0 → 1 | 250 ms | power2.out | 190 ms

Carte Organisation | y: 14 → 0, autoAlpha: 0 → 1 | 350 ms | power3.out | 230 ms

Carte Calendrier | y: 14 → 0, autoAlpha: 0 → 1 | 350 ms | power3.out | 280 ms

Carte Jours fériés | y: 14 → 0, autoAlpha: 0 → 1 | 350 ms | power3.out | 330 ms

Les champs internes ne doivent pas tous apparaître avec une animation indépendante trop visible. Leur apparition doit rester discrète.

2.1. Apparition des champs

Élément | Animation | Durée | Easing | Délai

Labels | autoAlpha: 0 → 1 | 180 ms | power2.out | 300 ms

Inputs | y: 5 → 0, autoAlpha: 0 → 1 | 220 ms | power2.out | 320 ms

Textes d'aide | autoAlpha: 0 → 1 | 180 ms | power2.out | 380 ms

Pastilles des jours | scale: 0.92 → 1, autoAlpha: 0 → 1 | 200 ms | power2.out | Stagger 30 ms

Lignes des jours fériés | x: 8 → 0, autoAlpha: 0 → 1 | 220 ms | power2.out | Stagger 35 ms

Contrôle d'ajout | y: 6 → 0, autoAlpha: 0 → 1 | 220 ms | power2.out | 420 ms

2.2. Barre de navigation latérale

Élément | Déclencheur | Animation | Durée | Easing

Item menu | Survol | Fond légèrement éclairci | 180 ms | power2.out

Icône | Survol | x: 0 → 2 | 180 ms | power2.out

Texte | Survol | Couleur secondaire vers blanc | 180 ms | power2.out

Paramètres actif | Chargement | Fond bleu et opacité 1 | 250 ms | power2.out

Item menu | Clic | Navigation vers écran correspondant | 200 ms | power2.out

L'élément actif ne doit pas subir de mouvement permanent. Son état est indiqué par sa couleur et son fond bleu.

3. Header et navigation des onglets
3.1. Header supérieur

Élément | Déclencheur | Animation | Durée | Easing

Cloche | Survol | scale: 1 → 1.06 | 180 ms | power2.out

Cloche | Clic | scale: 1 → 0.94 → 1 | 200 ms | power2.out

Avatar | Survol | scale: 1 → 1.04 | 180 ms | power2.out

Menu utilisateur | Clic | autoAlpha: 0 → 1, y: -5 → 0 | 200 ms | power2.out

Menu utilisateur | Fermeture | autoAlpha: 1 → 0, y: 0 → -4 | 150 ms | power2.in

3.2. Onglets Général, Membres, Responsabilisation et Finance

Élément | Déclencheur | Animation | Durée | Easing

Onglet | Survol | Fond gris bleuté léger | 150 ms | power2.out

Onglet actif | Clic | Fond bleu, texte blanc | 200 ms | power2.out

Indicateur actif | Changement d'onglet | Translation vers le nouvel onglet | 250 ms | power2.out

Contenu | Changement d'onglet | y: 6 → 0, autoAlpha: 0 → 1 | 220 ms | power2.out

Ancien contenu | Changement | autoAlpha: 1 → 0 | 150 ms | power2.in

Règle : un changement d'onglet ne doit pas provoquer une animation de rechargement de toute la page.

Les modifications non enregistrées doivent être conservées lors d'un changement d'onglet, tant que l'utilisateur ne les annule pas.

4. Section Organisation
4.1. Champs Nom et Identifiant

Élément | Déclencheur | Animation | Durée | Easing

Input Nom | Survol | Bordure légèrement renforcée | 150 ms | power2.out

Input Nom | Focus | Bordure bleue + halo discret | 180 ms | power2.out

Input Nom | Saisie | Aucune animation du champ | — | —

Input Identifiant | Survol | Bordure inchangée ou légère variation | 150 ms | power2.out

Input Identifiant | Clic | Aucun changement | — | —

Texte d'aide | Apparition | autoAlpha: 0 → 1 | 180 ms | power2.out

Le champ Identifiant est désactivé.

Il ne doit présenter ni curseur de saisie ni état de focus bleu. Son apparence grisée reste constante.

4.2. Détection des modifications

Lorsqu'une valeur change dans le champ Nom :

Comparer la valeur avec la valeur initiale.

Détecter si elle est différente.

Actualiser l'état global des modifications.

Faire apparaître le pied de page collant si nécessaire.

Aucune animation de rebond ne doit être appliquée à la saisie.

5. Section Calendrier
5.1. Sélecteur de fuseau horaire et devise

Élément | Déclencheur | Animation | Durée | Easing

Sélecteur | Survol | Bordure légèrement renforcée | 150 ms | power2.out

Sélecteur | Focus | Bordure bleue et halo | 180 ms | power2.out

Liste déroulante | Ouverture | y: -5 → 0, autoAlpha: 0 → 1 | 200 ms | power2.out

Options | Survol | Fond bleu très clair | 150 ms | power2.out

Option sélectionnée | Validation | Fond bleu clair et coche | 180 ms | power2.out

Liste déroulante | Fermeture | autoAlpha: 1 → 0 | 150 ms | power2.in

Les valeurs sélectionnées doivent être immédiatement visibles dans le champ.

5.2. Pastilles des jours ouvrés

Les sept pastilles représentent les jours de la semaine.

Bleu #2563EB : jour ouvré actif.

Gris clair : jour non ouvré.

Texte blanc : actif.

Texte navy : inactif.

Élément | Déclencheur | Animation | Durée | Easing

Pastille | Survol | scale: 1 → 1.05 | 150 ms | power2.out

Pastille | Sortie du survol | scale: 1.05 → 1 | 150 ms | power2.out

Pastille inactive | Clic | Fond gris → bleu | 220 ms | power2.out

Pastille active | Clic | Fond bleu → gris | 220 ms | power2.out

Texte | Changement | Couleur navy ↔ blanc | 180 ms | power2.out

Pastille | Validation | scale: 1 → 0.96 → 1 | 220 ms | back.out(1.2)

5.3. Logique de bascule

Lorsqu'un utilisateur clique sur une pastille :

Modifier immédiatement son état visuel.

Mettre à jour le tableau des jours ouvrés.

Recalculer l'état des modifications non enregistrées.

Actualiser le pied de page si nécessaire.

L'animation doit être réversible et permettre plusieurs clics successifs.

Attention : la sélection des jours ouvrés est une donnée métier. Le compteur des modifications ne doit pas augmenter à chaque clic, mais représenter le nombre de paramètres distincts modifiés.

5.4. Texte d'aide

Déclencheur | Animation | Durée

Chargement | Apparition en fondu | 180 ms

Modification d'un jour | Aucune animation | —

Changement de texte | Fondu léger | 180 ms

Le texte « Les délais de justification et les retards se comptent en jours ouvrés. » reste visible.

6. Section Jours fériés

Cette section nécessite une attention particulière, car les ajouts et retraits doivent être visuellement compréhensibles.

6.1. Lignes des jours fériés

Élément | Déclencheur | Animation | Durée | Easing

Ligne | Survol | Fond légèrement bleuté | 150 ms | power2.out

Icône calendrier | Survol | Couleur légèrement renforcée | 150 ms | power2.out

Bouton retirer | Survol | Fond gris bleuté | 150 ms | power2.out

Bouton retirer | Clic | scale: 1 → 0.9 → 1 | 180 ms | power2.out

Ligne | Apparition | x: 10 → 0, autoAlpha: 0 → 1 | 250 ms | power2.out

Ligne | Retrait | x: 8 → -8, autoAlpha: 1 → 0 | 180 ms | power2.in

6.2. Ajout d'un jour férié

Au clic sur « Ajouter » :

Vérifier que la date est renseignée.

Vérifier qu'elle n'existe pas déjà.

Ajouter la date dans les données.

Trier les dates par ordre chronologique.

Insérer la nouvelle ligne à sa position correcte.

Animation d'insertion :

Élément | Animation | Durée | Easing

Nouvelle ligne | autoAlpha: 0 → 1, y: 8 → 0 | 250 ms | power3.out

Lignes suivantes | Déplacement vers leur nouvelle position | 250 ms | power2.out

Bouton Ajouter | scale: 1 → 0.96 → 1 | 180 ms | power2.out

Champ date | Retour à l'état vide | 180 ms | power2.out

Pour les déplacements des lignes, privilégier GSAP Flip afin de conserver une transition spatiale naturelle.

Cas particulier : si la date existe déjà, afficher un message de validation discret sous le champ, sans insérer de ligne.

6.3. Retrait d'un jour férié

Au clic sur le bouton X :

Élément | Animation | Durée | Easing

Ligne concernée | x: 0 → 10, autoAlpha: 1 → 0 | 180 ms | power2.in

Lignes suivantes | Repositionnement vertical | 250 ms | power2.out

Conteneur | Ajustement naturel de hauteur | 250 ms | power2.out

Le retrait doit être immédiat du point de vue de l'interaction.

Il ne doit pas y avoir de boîte de confirmation pour une opération simple et réversible tant que les modifications ne sont pas enregistrées.

6.4. Gestion des erreurs

Situation | Comportement visuel

Date vide | Bordure d'erreur légère

Date déjà présente | Message sous le champ

Format invalide | Message de validation

Erreur serveur | Notification d'erreur discrète

Date valide | Insertion chronologique

Les erreurs ne doivent pas provoquer de secousse répétitive ou d'animation agressive.

6.5. Message d'aide des jours fériés

Le message « Un jour férié ne compte jamais comme jour ouvré. » reste statique.

Il peut uniquement bénéficier d'un léger changement d'opacité lors du chargement initial.

7. Pied de page collant — Gestion des modifications

C'est l'un des éléments les plus importants de cet écran.

Le pied de page est initialement absent visuellement. Il apparaît dès la première modification effective d'un paramètre.

7.1. Apparition du pied de page

Élément | Déclencheur | Animation | Durée | Easing

Conteneur | Première modification | y: 16 → 0, autoAlpha: 0 → 1 | 280 ms | power3.out

Message | Apparition | x: -6 → 0, autoAlpha: 0 → 1 | 220 ms | power2.out

Icône information | Apparition | scale: 0.85 → 1 | 200 ms | back.out(1.3)

Bouton Annuler | Apparition | y: 5 → 0, autoAlpha: 0 → 1 | 220 ms | power2.out

Bouton Enregistrer | Apparition | y: 5 → 0, autoAlpha: 0 → 1 | 220 ms | power2.out

Le pied de page doit rester collé au bas de la zone de contenu, sans masquer les champs.

7.2. Compteur de modifications

Le texte initial devient :

« 2 modifications non enregistrées »

Le compteur représente le nombre de paramètres distincts modifiés par rapport à l'état initial.

Déclencheur | Animation | Durée | Easing

Première modification | Apparition du nombre | 200 ms | power2.out

Compteur augmente | scale: 0.85 → 1 | 180 ms | back.out(1.3)

Compteur diminue | scale: 1.1 → 1 | 180 ms | power2.out

Compteur revient à zéro | Fondu du pied de page | 200 ms | power2.in

Le compteur ne doit pas être incrémenté pour chaque frappe clavier.

Exemple : modifier le nom de l'organisation de « Émetis » à « Émetis SARL » représente une seule modification, même si plusieurs caractères ont été saisis.

7.3. Bouton Annuler

Au clic :

Restaurer les valeurs initiales.

Restaurer les jours ouvrés initiaux.

Restaurer la liste des jours fériés initiale.

Recalculer le compteur.

Masquer le pied de page.

Élément | Animation | Durée | Easing

Champs modifiés | Transition visuelle vers les valeurs initiales | 180 ms | power2.out

Pastilles | Transition des couleurs | 180 ms | power2.out

Liste des jours fériés | Réorganisation avec GSAP Flip | 250 ms | power2.out

Compteur | Disparition | 150 ms | power2.in

Pied de page | y: 0 → 10, autoAlpha: 1 → 0 | 200 ms | power2.in

Le bouton Annuler ne doit pas déclencher une requête serveur. Il restaure uniquement le dernier état initial chargé ou enregistré.

7.4. Bouton Enregistrer

Au clic :

Désactiver temporairement le bouton.

Afficher un indicateur de chargement.

Empêcher les doubles soumissions.

Conserver les données saisies.

État | Animation | Durée | Easing

Normal → Chargement | Apparition du spinner | 180 ms | power2.out

Chargement | Texte « Enregistrement… » | 150 ms | power2.out

Succès | Spinner remplacé par une coche | 220 ms | back.out(1.3)

Succès | Texte « Enregistré » | 180 ms | power2.out

Succès | Retour à l'état normal | 300 ms | power2.out

En cas de réussite :

Actualiser la référence des valeurs initiales avec les valeurs enregistrées.

Réinitialiser le compteur.

Masquer progressivement le pied de page.

Afficher une notification de confirmation.

7.5. Notification de succès

Élément | Animation | Durée | Easing

Notification | y: 12 → 0, autoAlpha: 0 → 1 | 250 ms | power3.out

Icône coche | scale: 0.8 → 1 | 180 ms | back.out(1.3)

Notification | autoAlpha: 1 → 0, y: 0 → -5 | 200 ms | power2.in

Texte recommandé :

« Les paramètres ont été enregistrés avec succès. »

La notification doit disparaître après quelques secondes. Aucun effet de pulsation ou de clignotement.

7.6. Enregistrement échoué

En cas d'erreur serveur :

Le pied de page reste visible.

Les modifications restent présentes.

Le compteur conserve sa valeur.

Le bouton retrouve son état normal.

Une notification explique l'échec.

Ne jamais effacer les modifications après un échec d'enregistrement.

8. États globaux et transitions

État | Déclencheur | Comportement

Initial | Ouverture | Pied de page masqué

Modified | Première modification | Pied de page visible

Modified | Modification supplémentaire | Compteur recalculé

Modified | Retour aux valeurs initiales | Pied de page masqué si aucune modification restante

Saving | Clic Enregistrer | Bouton désactivé et spinner

Saved | Réponse serveur positive | Réinitialisation du compteur

Error | Réponse serveur négative | Conservation des modifications

Cancelled | Clic Annuler | Restauration des valeurs initiales

Important : utiliser une comparaison entre les données actuelles et leur snapshot initial pour déterminer l'état Modified.

Il ne faut pas uniquement utiliser un booléen isDirty déclenché au premier changement : si l'utilisateur revient à sa valeur initiale, l'écran doit retrouver son état propre.

9. Architecture technique React + GSAP
9.1. Organisation des composants

Composant | Responsabilité

SettingsPage | Orchestration globale

SettingsSidebar | Navigation latérale

SettingsHeader | Header supérieur

SettingsTabs | Navigation des onglets

OrganizationSection | Informations organisationnelles

CalendarSection | Fuseau horaire, devise et jours ouvrés

WorkingDaysSelector | Gestion des pastilles

HolidaysSection | Gestion des jours fériés

HolidayRow | Ligne individuelle

StickySaveBar | Gestion des modifications

SaveNotification | Confirmation ou erreur

9.2. Hooks et références

Référence | Utilisation

pageRef | Conteneur principal

sidebarRef | Sidebar

headerRef | Header

titleRef | Titre

tabsRef | Onglets

organizationRef | Carte Organisation

calendarRef | Carte Calendrier

holidaysRef | Carte Jours fériés

saveBarRef | Pied de page

notificationRef | Notifications

Utiliser useGSAP() pour les animations initiales et les animations déclenchées par les changements d'état.

Pour les animations des listes, privilégier gsap.context() ou useGSAP() avec des références correctement isolées.

9.3. Gestion des animations dynamiques

Recommandations :

Utiliser gsap.to() pour les interactions.

Utiliser gsap.fromTo() pour les apparitions.

Utiliser gsap.set() pour les états initiaux.

Utiliser gsap.killTweensOf() pour éviter les conflits lors des clics rapides.

Utiliser GSAP Flip pour les insertions, suppressions et réorganisations.

Utiliser contextSafe() pour les callbacks déclenchés après le montage.

Ne pas recréer toute la timeline de la page à chaque changement de state React.

10. Accessibilité — prefers-reduced-motion

Respecter impérativement la préférence système prefers-reduced-motion: reduce.

Animation | Comportement normal | Reduced motion

Entrée des cartes | Translation + fondu | Fondu seul, 100 ms

Sidebar | Translation latérale | Apparition immédiate

Onglets | Translation de l'indicateur | Changement immédiat

Pastilles | Scale + couleur | Changement de couleur immédiat

Ajout jour férié | Translation + fondu | Apparition immédiate

Retrait jour férié | Translation + fondu | Disparition immédiate

Compteur | Scale | Changement numérique immédiat

Pied de page | Translation + fondu | Fondu de 100 ms

Notification | Translation + fondu | Fondu de 100 ms

Boutons | Scale | Changement de couleur uniquement

Implémentation recommandée :

JavaScript
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const duration = prefersReducedMotion ? 0 : 0.25;

En production, utiliser également une écoute de matchMedia pour prendre en compte une modification de préférence pendant la session.

Ne jamais supprimer les retours visuels essentiels : focus, sélection, validation, erreurs et confirmation doivent rester perceptibles même sans mouvement.

11. Chronologie globale recommandée

SÉQUENCE D'OUVERTURE — TEMPS INDICATIFS

01 · Fond et navigation latérale

0–350 ms

02 · Header et identité de page

80–430 ms

03 · Onglets

190–440 ms

04 · Cartes principales

230–680 ms

05 · Champs et contrôles

300–720 ms

06 · Pastilles et jours fériés

400–850 ms

Les séquences peuvent se chevaucher. L'interface doit rester utilisable avant la fin de toutes les animations.
12. Critères de validation pour le développeur

Test | Résultat attendu

Ouverture de la page | Entrée fluide et hiérarchisée

Survol d'un bouton | Retour visuel immédiat

Focus d'un champ | Bordure bleue visible

Modification du nom | Apparition du pied de page

Bascule d'un jour | Changement immédiat et fluide

Ajout d'un jour férié | Insertion chronologique animée

Retrait d'une date | Suppression fluide sans saut visuel

Modification de plusieurs champs | Compteur cohérent

Retour aux valeurs initiales | Pied de page masqué

Annulation | Restauration exacte des valeurs

Enregistrement réussi | Confirmation et réinitialisation

Enregistrement échoué | Conservation des modifications

Clics rapides | Aucune animation conflictuelle

Reduced motion | Animations réduites ou supprimées

Livrable attendu : un écran entièrement animé, mais sobre, avec des transitions cohérentes entre les états. La priorité reste la lisibilité, la rapidité d'exécution des actions et la stabilité de l'interface. GSAP doit enrichir l'expérience de SOON LEDGER, jamais devenir une contrainte pour son utilisation.
