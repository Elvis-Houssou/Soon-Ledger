<!-- Générée par ChatGPT le 7 décembre 2026 à partir de la maquette 28_mon_compte_securite.png -->

SPÉCIFICATION MOTION — ÉCRAN 28 : MON COMPTE
React + GSAP
UX sobre et professionnelle
Desktop 1536 × 1024

Application : SOON LEDGER
Écran : Mon compte — Kofi Mensah (Admin)
Technologies : React, GSAP, @gsap/react, useGSAP
Direction artistique : animations discrètes, fluides, précises et fonctionnelles.

1. Principes généraux et configuration GSAP

L'écran doit donner une impression de stabilité, de contrôle et de sécurité. Les animations ne doivent jamais détourner l'attention de l'utilisateur ni retarder une action.

Paramètre | Spécification

Durée minimale | 150 ms

Durée standard | 200–300 ms

Durée maximale | 450 ms

Easing principal | power2.out

Easing secondaire | power3.out

Easing de fermeture | power2.in

Easing de confirmation | power2.out

Translation verticale | 8 à 16 px

Translation horizontale | 6 à 10 px

Scale d'entrée | 0.97 à 1

Opacité initiale | 0

Stagger standard | 40 à 70 ms

Animation en boucle | Interdite

Interaction bloquée par animation | Interdite

Organisation technique recommandée :

Utiliser useGSAP() pour centraliser les animations de chaque zone.

Utiliser gsap.context() via useGSAP pour assurer le nettoyage.

Utiliser gsap.matchMedia() pour gérer les préférences de mouvement.

Utiliser gsap.fromTo() lorsque les états initiaux doivent être explicites.

Utiliser gsap.timeline() pour orchestrer les séquences d'entrée.

Utiliser gsap.quickTo() pour les interactions nécessitant des transitions rapides et répétées.

Ne jamais animer directement les éléments contrôlés par React sans synchroniser leurs états.

2. Séquence d'entrée générale de la page

L'entrée doit suivre une progression naturelle : structure globale, navigation, contenu principal, puis éléments secondaires.

Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / Stagger

Fond principal | Montage | Opacité 0 → 1 | 250 ms, power2.out | 0 ms

Sidebar | Montage | x: -12px, opacity: 0 → x: 0, opacity: 1 | 300 ms, power3.out | 0 ms

Logo SOON LEDGER | Montage | opacity: 0, y: -6px → opacity: 1, y: 0 | 250 ms, power2.out | 60 ms

Éléments du menu | Montage | opacity: 0, x: -8px → valeurs finales | 220 ms, power2.out | Stagger 35 ms

Menu Paramètres actif | Montage | Fond transparent → fond navy bleuté | 250 ms, power2.out | 180 ms

Fil d'Ariane | Montage | opacity: 0, y: -5px → valeurs finales | 200 ms, power2.out | 100 ms

Titre Mon compte | Montage | opacity: 0, y: 10px → valeurs finales | 300 ms, power3.out | 130 ms

Sous-titre | Montage | opacity: 0, y: 6px → valeurs finales | 250 ms, power2.out | 170 ms

Barre supérieure droite | Montage | opacity: 0 → 1 | 250 ms, power2.out | 150 ms

Onglets | Montage | opacity: 0, y: 6px → valeurs finales | 250 ms, power2.out | 220 ms

Indicateur onglet actif | Après onglets | scaleX: 0 → 1, transform-origin: left | 250 ms, power2.out | 300 ms

Carte Profil | Montage | opacity: 0, y: 12px → valeurs finales | 350 ms, power3.out | 250 ms

Carte Double vérification | Montage | opacity: 0, y: 12px → valeurs finales | 350 ms, power3.out | 300 ms

Carte Codes de secours | Montage | opacity: 0, y: 12px → valeurs finales | 300 ms, power3.out | 380 ms

Carte Sessions | Montage | opacity: 0, y: 12px → valeurs finales | 300 ms, power3.out | 440 ms

Orchestration :

La séquence générale doit durer environ 750 ms. Les animations des cartes peuvent se chevaucher légèrement.

L'utilisateur doit pouvoir interagir avec les premiers éléments affichés sans attendre la fin de la séquence globale.

3. Sidebar et navigation
3.1. Éléments de navigation

Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai

Icône du menu | Survol | scale: 1 → 1.08 | 180 ms, power2.out | 0 ms

Texte du menu | Survol | opacity: 1 → 0.85 | 180 ms, power2.out | 0 ms

Fond d'un élément | Survol | transparent → navy légèrement éclairci | 200 ms, power2.out | 0 ms

Élément actif | Montage | Fond navy → bleu navy actif | 250 ms, power2.out | 0 ms

Icône active | Montage | opacity: 0.7 → 1 | 200 ms, power2.out | 0 ms

Élément au clic | Clic | scale: 1 → 0.98 → 1 | 150 ms, power2.out | 0 ms

3.2. Avatar et cloche

Élément | Déclencheur | Animation | Durée et easing

Cloche | Survol | scale: 1 → 1.08 | 180 ms, power2.out

Bouton cloche | Focus clavier | Outline bleu, opacity: 1 | 150 ms

Cloche | Clic | scale: 1 → 0.92 → 1 | 180 ms, power2.out

Avatar KM | Survol | scale: 1 → 1.04 | 180 ms

Menu utilisateur | Ouverture | opacity: 0 → 1, y: -6px → 0 | 220 ms, power2.out

Menu utilisateur | Fermeture | opacity: 1 → 0, y: 0 → -4px | 150 ms, power2.in

4. Carte Profil
4.1. Entrée des éléments

Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai

Conteneur Profil | Montage | opacity: 0, y: 12px → valeurs finales | 350 ms, power3.out | 250 ms

Titre Profil | Montage | opacity: 0, y: 5px → valeurs finales | 200 ms, power2.out | 300 ms

Bouton Modifier | Montage | opacity: 0, scale: 0.96 → valeurs finales | 200 ms, power2.out | 320 ms

Avatar KM | Montage | opacity: 0, scale: 0.85 → valeurs finales | 350 ms, back.out(1.2) | 350 ms

Nom Kofi Mensah | Montage | opacity: 0, y: 8px → valeurs finales | 250 ms, power2.out | 400 ms

Adresse e-mail | Montage | opacity: 0 → 1 | 200 ms, power2.out | 430 ms

Pastille Admin | Montage | opacity: 0, y: 5px → valeurs finales | 180 ms, power2.out | 460 ms

Pastille Décideur | Montage | opacity: 0, y: 5px → valeurs finales | 180 ms, power2.out | 500 ms

Séparateur | Montage | scaleX: 0 → 1 | 250 ms, power2.out | 520 ms

4.2. Anneau « Engagements tenus »

L'anneau doit communiquer une information de performance sans effet spectaculaire.

Valeur affichée : 92 %.

Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai

Fond de l'anneau | Montage | opacity: 0 → 1 | 200 ms, power2.out | 530 ms

Progression verte | Montage | stroke-dashoffset: valeur complète → valeur correspondant à 92 % | 900 ms, power2.out | 550 ms

Chiffre 92 | Montage | 0 → 92 | 900 ms, power2.out | 550 ms

Symbole % | Montage | opacity: 0 → 1 | 200 ms, power2.out | 800 ms

Libellé Engagements tenus | Montage | opacity: 0, x: 8px → valeurs finales | 250 ms, power2.out | 650 ms

Texte 23 tâches validées | Montage | opacity: 0, y: 5px → valeurs finales | 250 ms, power2.out | 700 ms

Implémentation technique :

Utiliser un SVG avec deux cercles superposés :

Cercle de fond : gris clair.

Cercle de progression : vert.

stroke-dasharray définit la circonférence.

stroke-dashoffset détermine le remplissage.

La valeur cible doit provenir des données réelles de l'utilisateur.

Formule :

𝑜
𝑓
𝑓
𝑠
𝑒
𝑡
=
𝐶
×
(
1
−
0.92
)
offset=C×(1−0.92)

Où 
𝐶
C représente la circonférence du cercle.

Le chiffre doit être animé avec gsap.to() et une fonction onUpdate qui actualise la valeur affichée.

Règle UX : ne pas rejouer cette animation à chaque rendu React. Elle doit être déclenchée uniquement lors de la première apparition ou d'une véritable modification de la valeur.

5. Carte Double vérification

C'est la zone fonctionnelle principale de cet écran. Les transitions doivent permettre de comprendre clairement les trois étapes de configuration.

5.1. Entrée de la carte

Élément | Déclencheur | Animation | Durée et easing | Délai

Icône Shield-check | Montage | opacity: 0, scale: 0.85 → valeurs finales | 250 ms, power2.out | 320 ms

Titre Double vérification | Montage | opacity: 0, y: 6px → valeurs finales | 250 ms, power2.out | 340 ms

Sous-titre | Montage | opacity: 0 → 1 | 200 ms, power2.out | 370 ms

Bandeau bleu clair | Montage | opacity: 0, y: 6px → valeurs finales | 250 ms, power2.out | 400 ms

Texte Obligatoire pour les Admins | Montage | opacity: 0 → 1 | 200 ms, power2.out | 450 ms

Étapes 1, 2 et 3 | Montage | opacity: 0, y: 8px → valeurs finales | 280 ms, power2.out | Stagger 65 ms

5.2. Étape 1 — Installation de l'application

Élément | Déclencheur | Animation | Durée et easing

Numéro 1 | Apparition | scale: 0.8 → 1, opacity: 0 → 1 | 200 ms, power2.out

Texte explicatif | Apparition | opacity: 0, y: 5px → valeurs finales | 250 ms, power2.out

Logo Google Authenticator | Apparition | opacity: 0, scale: 0.9 → valeurs finales | 250 ms, power2.out

Logo Microsoft Authenticator | Apparition | opacity: 0, scale: 0.9 → valeurs finales | 250 ms, power2.out

Micro-interactions :

Élément | Déclencheur | Animation | Durée

Icône application | Survol | scale: 1 → 1.04 | 180 ms

Carte application | Survol | border-color: #E2E8F0 → #93C5FD | 180 ms

Carte application | Clic | scale: 1 → 0.98 → 1 | 150 ms

Carte application | Focus | Outline bleu de 2px | 150 ms

Les icônes servent à illustrer les applications compatibles. Elles ne doivent pas déclencher de redirection fictive.

5.3. Étape 2 — QR code et clé secrète

L'apparition du QR code doit être particulièrement soignée, car il représente une information de sécurité importante.

Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai

Titre Scannez ce QR code | Apparition étape 2 | opacity: 0, y: 5px → valeurs finales | 200 ms, power2.out | 0 ms

Conteneur QR | Chargement QR | opacity: 0, scale: 0.94 → valeurs finales | 300 ms, power2.out | 80 ms

QR code | Chargement terminé | opacity: 0 → 1 | 200 ms, power2.out | 100 ms

Texte clé secrète | Apparition | opacity: 0, y: 5px → valeurs finales | 200 ms, power2.out | 180 ms

Bouton Copier | Apparition | opacity: 0, scale: 0.96 → valeurs finales | 200 ms, power2.out | 220 ms

Micro-interactions du bouton Copier :

Déclencheur | Animation | Durée

Survol | Fond blanc → bleu très clair | 180 ms

Clic | scale: 1 → 0.96 → 1 | 150 ms

Copie réussie | Icône Copy → Check | 200 ms

Copie réussie | Texte Copier → Copié | 200 ms

Retour à l'état initial | Texte Copié → Copier | 250 ms

Le retour à l'état initial est déclenché après environ 1 500 ms.

Sécurité : la clé secrète et le QR code ne doivent pas être intégrés à des animations qui exposent leurs valeurs dans des attributs de diagnostic, des logs ou des outils de suivi.

Le QR code ne doit être révélé qu'après sa génération côté serveur.

5.4. Étape 3 — Saisie du code à 6 chiffres

Les six champs doivent être traités comme un seul composant logique.

État initial : trois chiffres renseignés et trois cases restantes.

Élément | Déclencheur | Animation | Durée et easing

Première case | Apparition | opacity: 0, y: 5px → valeurs finales | 180 ms

Cases suivantes | Apparition | opacity: 0, y: 5px → valeurs finales | 180 ms

Cases 1 à 6 | Apparition | Stagger de 35 ms | 180 ms, power2.out

Case active | Focus | Bordure #2563EB, légère ombre bleue | 150 ms

Case inactive | Blur | Bordure #E2E8F0 | 150 ms

Chiffre saisi | Saisie | opacity: 0, y: 4px → valeurs finales | 150 ms

Chiffre supprimé | Backspace | opacity: 1 → 0 | 120 ms

Case suivante | Saisie valide | Focus automatique | Immédiat

Comportement fonctionnel :

Accepter uniquement les chiffres.

Déplacer automatiquement le focus vers la case suivante.

Gérer le retour arrière.

Permettre le collage d'un code complet à six chiffres.

Gérer la navigation clavier.

Ne pas bloquer les interactions pendant les animations.

Validation du code :

État | Animation | Durée

Vérification en cours | Bouton Activer : texte → indicateur de chargement | 200 ms

Code valide | Bordures des cases → vert discret | 200 ms

Code invalide | Bordures → couleur d'erreur sobre | 180 ms

Code invalide | Translation horizontale du groupe : 0 → -4 → 4 → 0 | 220 ms

Message d'erreur | opacity: 0, y: -4px → valeurs finales | 180 ms

Le mouvement horizontal doit rester léger et ne pas se transformer en effet de secousse répétitif.

5.5. Bouton Activer

Déclencheur | Animation | Durée et easing

Survol | Bleu #2563EB → bleu légèrement foncé | 180 ms, power2.out

Survol | scale: 1 → 1.01 | 180 ms

Clic | scale: 1 → 0.98 → 1 | 150 ms

Chargement | Apparition du spinner | 180 ms

Succès | Spinner → Check | 200 ms

Succès | Fond bleu → vert discret | 250 ms

Succès | Texte Activer → Activée | 200 ms

5.6. Transition vers l'état « Activée »

Après validation effective du code par le serveur :

Élément | Animation | Durée et easing | Délai

Bouton Activer | Transformation en état Activée | 250 ms, power2.out | 0 ms

Icône de validation | Scale: 0.7 → 1, opacity: 0 → 1 | 200 ms, back.out(1.2) | 80 ms

Texte Activée | opacity: 0 → 1 | 200 ms, power2.out | 100 ms

Bandeau de sécurité | Fond bleu clair → vert très clair | 250 ms | 120 ms

Message de confirmation | opacity: 0, y: 6px → valeurs finales | 250 ms | 150 ms

L'état final doit afficher clairement :

Double vérification activée

Important : l'état visuel « Activée » ne doit jamais être affiché avant la confirmation du serveur.

6. Carte Codes de secours

Les codes de secours constituent une zone sensible. Leur apparition doit être progressive, mais suffisamment rapide pour ne pas ralentir l'utilisateur.

6.1. Apparition de la carte

Élément | Déclencheur | Animation | Durée et easing | Délai

Conteneur Codes de secours | Montage | opacity: 0, y: 12px → valeurs finales | 300 ms, power3.out | 380 ms

Icône | Montage | scale: 0.85 → 1 | 200 ms, power2.out | 430 ms

Titre | Montage | opacity: 0, y: 5px → valeurs finales | 200 ms | 450 ms

Description | Montage | opacity: 0 → 1 | 200 ms | 470 ms

Bandeau ambre | Montage | opacity: 0, y: 5px → valeurs finales | 220 ms | 500 ms

6.2. Révélation en cascade des 10 codes

Chaque code doit apparaître individuellement.

Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Stagger

Code 1 | Apparition | opacity: 0, y: 6px → valeurs finales | 180 ms, power2.out | 0 ms

Code 2 | Apparition | opacity: 0, y: 6px → valeurs finales | 180 ms, power2.out | 35 ms

Code 3 | Apparition | opacity: 0, y: 6px → valeurs finales | 180 ms, power2.out | 70 ms

Code 4 | Apparition | opacity: 0, y: 6px → valeurs finales | 180 ms, power2.out | 105 ms

Code 5 | Apparition | opacity: 0, y: 6px → valeurs finales | 180 ms, power2.out | 140 ms

Code 6 | Apparition | opacity: 0, y: 6px → valeurs finales | 180 ms, power2.out | 175 ms

Code 7 | Apparition | opacity: 0, y: 6px → valeurs finales | 180 ms, power2.out | 210 ms

Code 8 | Apparition | opacity: 0, y: 6px → valeurs finales | 180 ms, power2.out | 245 ms

Code 9 | Apparition | opacity: 0, y: 6px → valeurs finales | 180 ms, power2.out | 280 ms

Code 10 | Apparition | opacity: 0, y: 6px → valeurs finales | 180 ms, power2.out | 315 ms

Recommandation : utiliser un stagger: 0.035 dans GSAP plutôt que de créer dix animations indépendantes.

6.3. Micro-interactions des codes

Déclencheur | Animation | Durée

Survol d'un code | Fond gris clair → bleu très clair | 150 ms

Survol d'un code | Bordure transparente → #BFDBFE | 150 ms

Clic sur un code | scale: 1 → 0.98 → 1 | 150 ms

Code utilisé | Opacité 1 → 0.55, barré | 200 ms

Focus clavier | Outline bleu discret | 150 ms

6.4. Bouton Copier

Déclencheur | Animation | Durée

Survol | Fond → bleu clair | 180 ms

Clic | scale: 1 → 0.97 → 1 | 150 ms

Copie réussie | Icône Copy → Check | 180 ms

Confirmation | Texte Copier → Copié | 180 ms

Retour initial | Copié → Copier | 200 ms

Le bouton doit copier uniquement les codes encore disponibles.

6.5. Bouton Télécharger

Déclencheur | Animation | Durée

Survol | Fond → bleu clair | 180 ms

Clic | scale: 1 → 0.97 → 1 | 150 ms

Préparation du fichier | Icône Download → Loader | 180 ms

Téléchargement terminé | Loader → Check | 180 ms

Confirmation | Apparition d'un message discret | 200 ms

Le téléchargement doit générer un fichier contenant les codes de secours réels, sans exposer les données dans les journaux applicatifs.

Sécurité : les codes doivent être générés et stockés de manière sécurisée côté serveur. Ne pas conserver les codes en clair dans un stockage persistant du navigateur.

7. Désactivation de la double vérification

La désactivation doit être considérée comme une action sensible.

Elle nécessite une confirmation explicite et, selon la politique de sécurité, une nouvelle authentification.

7.1. Ouverture de la confirmation

Élément | Déclencheur | Animation | Durée

Fond de la fenêtre | Ouverture | opacity: 0 → 0.55 | 180 ms

Modal | Ouverture | opacity: 0, scale: 0.96, y: 8px → valeurs finales | 250 ms, power2.out

Titre | Ouverture | opacity: 0, y: 5px → valeurs finales | 180 ms

Description | Ouverture | opacity: 0 → 1 | 180 ms

Boutons | Ouverture | opacity: 0, y: 5px → valeurs finales | 200 ms

7.2. Confirmation de désactivation

La fenêtre doit présenter :

Le titre « Désactiver la double vérification ? »

Une explication des conséquences.

Une demande de confirmation d'identité si nécessaire.

Un bouton secondaire « Annuler ».

Un bouton d'action « Désactiver ».

Déclencheur | Animation | Durée

Survol Annuler | Fond → gris clair | 150 ms

Survol Désactiver | Fond → nuance plus foncée | 150 ms

Clic Annuler | Modal : opacity 1 → 0, scale 1 → 0.98 | 180 ms

Clic Désactiver | Bouton → état chargement | 180 ms

Désactivation confirmée | Modal → fermeture | 200 ms

État de sécurité | Activée → Désactivée | 250 ms

En cas d'échec serveur, conserver l'état Activée et afficher un message explicatif.

Important : ne jamais désactiver localement la protection avant la confirmation effective du serveur.

8. Carte Sessions
8.1. Entrée

Élément | Déclencheur | Animation | Durée et easing | Délai

Carte Sessions | Montage | opacity: 0, y: 12px → valeurs finales | 300 ms, power3.out | 440 ms

Icône ordinateur | Montage | opacity: 0, scale: 0.9 → valeurs finales | 200 ms | 480 ms

Titre Sessions | Montage | opacity: 0, y: 5px → valeurs finales | 200 ms | 500 ms

Description | Montage | opacity: 0 → 1 | 180 ms | 520 ms

Ligne appareil | Montage | opacity: 0, y: 6px → valeurs finales | 250 ms | 550 ms

Indicateur vert | Montage | scale: 0.7 → 1 | 180 ms | 600 ms

Texte Connecté sur cet appareil | Montage | opacity: 0 → 1 | 180 ms | 620 ms

Bouton déconnexion | Montage | opacity: 0, scale: 0.97 → valeurs finales | 200 ms | 650 ms

8.2. Micro-interactions

Élément | Déclencheur | Animation | Durée

Ligne appareil | Survol | Fond blanc → gris très clair | 180 ms

Bouton déconnexion | Survol | Fond blanc → gris clair | 180 ms

Bouton déconnexion | Focus | Outline bleu | 150 ms

Bouton déconnexion | Clic | scale: 1 → 0.98 → 1 | 150 ms

8.3. Déconnexion de tous les appareils

L'action doit être confirmée avant son exécution.

Modal de confirmation :

Titre : « Déconnecter tous les appareils ? »

Description : « Toutes les sessions ouvertes seront fermées, y compris celle-ci. Vous devrez vous reconnecter pour accéder à SOON LEDGER. »

Boutons :

Annuler

Déconnecter tous les appareils

Élément | Déclencheur | Animation | Durée

Overlay | Ouverture | opacity: 0 → 0.55 | 180 ms

Modal | Ouverture | opacity: 0, scale: 0.96, y: 8px → valeurs finales | 250 ms

Boutons | Ouverture | opacity: 0, y: 5px → valeurs finales | 200 ms

Bouton confirmation | Clic | Apparition du loader | 180 ms

Confirmation serveur | Succès | Icône Loader → Check | 200 ms

Message final | Succès | opacity: 0, y: 5px → valeurs finales | 200 ms

Modal | Succès | opacity: 1 → 0 | 180 ms

La redirection vers la page de connexion doit être déclenchée après confirmation du serveur, et non par une simple animation GSAP.

9. Gestion des états de chargement et des erreurs

Les animations doivent également accompagner les états réseau sans créer de mouvements excessifs.

9.1. Skeleton loaders

Élément | Animation | Durée

Avatar | Fond neutre → avatar chargé | 200 ms

Nom et e-mail | Skeleton → texte réel | 200 ms

Anneau de progression | Fond neutre → progression | 250 ms

QR code | Placeholder → QR réel | 250 ms

Codes de secours | Skeleton → codes disponibles | 250 ms

Session | Placeholder → informations réelles | 200 ms

Éviter les animations de shimmer en boucle. Utiliser un état statique légèrement contrasté pendant le chargement.

9.2. Messages de retour

État | Animation | Durée

Succès | opacity: 0, y: 8px → valeurs finales | 220 ms

Erreur | opacity: 0, y: -5px → valeurs finales | 200 ms

Information | opacity: 0 → 1 | 180 ms

Disparition du message | opacity: 1 → 0, y: -4px | 180 ms

Les messages doivent rester accessibles aux lecteurs d'écran avec les attributs ARIA adaptés (role="status" ou role="alert").

10. Transitions globales et micro-interactions

Les boutons de l'écran doivent partager un langage d'interaction commun.

Type de composant | Survol | Clic | Focus

Bouton primaire bleu | Assombrissement léger | Scale 0.98 | Outline bleu

Bouton secondaire | Fond gris clair | Scale 0.98 | Outline bleu

Bouton Copier | Fond bleu très clair | Icône Check | Outline bleu

Bouton Télécharger | Fond bleu très clair | Icône Loader puis Check | Outline bleu

Pastille de rôle | Aucun changement significatif | Aucun | Aucun

Champ de saisie | Aucun changement | Aucun | Bordure bleue

Carte | Bordure légèrement bleue si interactive | Aucun | Outline si interactive

Onglet | Fond bleu très clair | Indicateur animé | Outline bleu

Règles générales :

Aucun effet de rebond important.

Aucun zoom excessif.

Aucun effet de parallaxe.

Aucun mouvement décoratif permanent.

Aucun effet lumineux répétitif.

Les animations ne doivent jamais modifier la disposition du contenu de manière brusque.

11. Accessibilité — prefers-reduced-motion

La préférence système prefers-reduced-motion: reduce doit être respectée sur l'ensemble de l'écran.

Cette règle ne doit pas supprimer les retours fonctionnels indispensables, mais doit éliminer les mouvements non nécessaires.

Élément | Mode normal | Mode reduced-motion

Sidebar | Translation + opacité | Opacité uniquement

Cartes | Translation + opacité | Apparition immédiate

Avatar | Scale + opacité | Opacité uniquement

Menu | Translation + opacité | Opacité uniquement

Anneau | Remplissage progressif | Valeur finale immédiate

Compteur 92 % | Comptage animé | Affichage direct de 92 %

QR code | Apparition progressive | Affichage immédiat

Champs OTP | Apparition en cascade | Affichage immédiat

Bouton Activer | Transition animée | Changement instantané

Codes de secours | Cascade de 10 éléments | Affichage simultané

Modal | Scale + translation | Opacité uniquement

Confirmation | Icône animée | Icône statique

Messages | Translation + opacité | Opacité uniquement

Hover | Transition de couleur | Transition de couleur courte

Implémentation recommandée :

JavaScript
const mm = gsap.matchMedia();

useGSAP(() => {
  mm.add(
    {
      reduceMotion: "(prefers-reduced-motion: reduce)",
      normalMotion: "(prefers-reduced-motion: no-preference)",
    },
    (context) => {
      const { reduceMotion } = context.conditions;

      if (reduceMotion) {
        gsap.set(".profile-card, .security-card, .sessions-card", {
          opacity: 1,
          y: 0,
          scale: 1,
        });

        gsap.set(".backup-code", {
          opacity: 1,
          y: 0,
        });

        return;
      }

      gsap.from(".profile-card", {
        opacity: 0,
        y: 12,
        duration: 0.35,
        ease: "power3.out",
      });

      gsap.from(".security-card", {
        opacity: 0,
        y: 12,
        duration: 0.35,
        delay: 0.05,
        ease: "power3.out",
      });

      gsap.from(".sessions-card", {
        opacity: 0,
        y: 12,
        duration: 0.3,
        delay: 0.15,
        ease: "power3.out",
      });
    }
  );

  return () => mm.revert();
}, { scope: containerRef });

Dans une implémentation réelle, le matchMedia doit être correctement intégré au cycle de vie de useGSAP, sans créer de gestionnaire persistant non nettoyé.

12. Architecture React recommandée

Pour éviter un composant monolithique, diviser l'écran en composants autonomes.

Composant React | Responsabilité motion

AccountPage | Orchestration générale de la page

AccountSidebar | Navigation et états actifs

AccountHeader | Fil d'Ariane, cloche et profil

ProfileCard | Avatar, informations et rôles

EngagementRing | Animation de l'anneau et du compteur

TwoFactorCard | Orchestration de la configuration

AuthenticatorStep | Étape 1

QRCodeStep | Étape 2 et clé secrète

OTPInput | Saisie et validation des six chiffres

TwoFactorActivation | Activation et désactivation

BackupCodesCard | Révélation des dix codes

BackupCodeItem | Micro-interactions individuelles

SessionsCard | Gestion des sessions

ConfirmationModal | Confirmation des actions sensibles

FeedbackToast | Messages de succès et d'erreur

12.1. Organisation des timelines

Timeline | Responsabilité

pageIntroTimeline | Entrée générale

profileTimeline | Carte Profil

engagementTimeline | Anneau et compteur

securityTimeline | Carte Double vérification

qrTimeline | Apparition du QR code

otpTimeline | États des six cases

activationTimeline | Activation réussie

backupTimeline | Révélation des codes

sessionTimeline | Carte Sessions

modalTimeline | Ouverture et fermeture des confirmations

Chaque timeline doit être indépendante et pouvoir être interrompue ou remplacée sans affecter les autres composants.

13. États fonctionnels à prévoir

L'implémentation doit prévoir les états suivants pour garantir des transitions cohérentes.

Composant | État | Comportement

Double vérification | not_configured | Affichage des trois étapes

Double vérification | qr_loading | Chargement du QR code

Double vérification | awaiting_code | Saisie du code OTP

Double vérification | verifying | Validation serveur

Double vérification | enabled | Affichage de l'état Activée

Double vérification | disabling | Confirmation et traitement

Double vérification | disabled | Protection désactivée

OTP | empty | Six cases vides

OTP | partial | Saisie partielle

OTP | complete | Six chiffres renseignés

OTP | invalid | Message d'erreur

Codes secours | loading | Chargement

Codes secours | revealing | Apparition progressive

Codes secours | available | Codes disponibles

Codes secours | partially_used | Certains codes utilisés

Codes secours | regenerating | Renouvellement en cours

Sessions | active | Session courante affichée

Sessions | disconnecting | Déconnexion en cours

Sessions | disconnected | Session terminée

14. Critères de validation pour le développeur

Checklist de recette motion

0 / 15 critères validés

0 %
La page s'affiche avec une séquence d'entrée fluide et cohérente.
La navigation conserve un état actif visible.
L'anneau atteint exactement 92 % et le compteur affiche 92.
Les animations ne se rejouent pas à chaque rendu React.
Le QR code apparaît après sa génération effective.
Les six champs OTP gèrent saisie, collage et retour arrière.
L'activation n'est confirmée qu'après réponse positive du serveur.
Les dix codes de secours apparaissent en cascade.
La copie et le téléchargement disposent de retours visuels.
La désactivation exige une confirmation explicite.
La déconnexion de tous les appareils exige une confirmation.
Les erreurs réseau conservent les états de sécurité corrects.
Toutes les interactions restent possibles pendant les animations.
Le mode prefers-reduced-motion est entièrement fonctionnel.
Toutes les timelines sont correctement nettoyées au démontage.
15. Recommandations finales d'implémentation

Trois exigences sont particulièrement importantes pour cet écran :

1. Priorité à la sécurité : les animations ne doivent jamais simuler une activation, une désactivation ou une déconnexion qui n'a pas été confirmée par le backend.

2. Priorité à la fluidité : les animations doivent être courtes, indépendantes et non bloquantes. Les opérations réseau ne doivent pas être conditionnées par la fin d'une timeline.

3. Priorité à la cohérence : tous les composants doivent respecter le même langage motion, avec des transitions discrètes, des durées homogènes et des retours visuels prévisibles.

Résultat attendu : un écran de gestion de compte qui inspire confiance, dont les interactions sont précises, dont les changements d'état sont immédiatement compréhensibles et qui conserve l'identité visuelle professionnelle de SOON LEDGER.
