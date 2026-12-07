SPÉCIFICATION MOTION — SOON LEDGER

Écran 17 : Dossier de manquement

React
GSAP
Desktop first
Light mode

Version : 1.0
Organisation : Émetis
Écran : Responsabilisation → Dossier
Utilisateur principal : Nadia Diallo (décideur)
Personne concernée : Awa Koné

1. Philosophie générale du mouvement

L'interface SOON LEDGER doit donner une impression de maîtrise, de précision et de sérénité.

Les animations ne doivent jamais donner l'impression d'une sanction spectaculaire, d'une urgence artificielle ou d'une interface ludique. Elles accompagnent la compréhension du dossier et les actions de l'utilisateur.

Les mouvements doivent être :

Fluides, courts et discrets.

Hiérarchisés selon l'importance des informations.

Cohérents entre les différents écrans de l'application.

Réversibles lorsque l'utilisateur change son choix.

Non bloquants : aucune animation ne doit empêcher un clic, une saisie ou une requête.

1.1. Conventions techniques

Paramètre

|  |  |

Valeur recommandée




Bibliothèque

|  |  |

GSAP 3




Orchestration

|  |  |

GSAP Timeline




Durées standards

|  |  |

200–350 ms




Durées de transition

|  |  |

250–450 ms




Confirmations

|  |  |

350–500 ms




Durée maximale

|  |  |

600 ms




Easing principal

|  |  |

power2.out




Easing secondaire

|  |  |

power3.out




Disparition

|  |  |

power2.in




Confirmation

|  |  |

back.out(1.3)




Couleur principale

|  |  |

#2563EB




Couleur retard

|  |  |

#F59E0B




Fond

|  |  |

#F8FAFC




Bordure

|  |  |

#E2E8F0

Règle fondamentale : GSAP ne doit jamais contrôler le cycle de vie d'une requête réseau. Les animations sont déclenchées en parallèle des opérations métier, et non avant ou après celles-ci de manière bloquante.

1.2. Principes de mouvement

Utiliser principalement opacity, y, x, scale et les propriétés visuelles.

Éviter les rotations importantes, les rebonds exagérés et les effets de zoom agressifs.

Privilégier les translations courtes de 8 à 24 px.

Éviter les changements brusques de dimensions des cartes.

Ne jamais faire clignoter un avertissement ou un statut.

Préserver les positions et les dimensions de l'interface pendant les animations.

Chaque animation doit pouvoir être interrompue sans laisser l'interface dans un état incohérent.

2. Séquence d'entrée orchestrée de la page
Objectif

Lorsque Nadia ouvre un dossier depuis la liste Responsabilisation, l'écran doit apparaître progressivement, avec une hiérarchie visuelle claire.

La transition doit donner l'impression que l'utilisateur passe de la liste à une vue détaillée, sans rechargement visuel brutal.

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




Conteneur principal

|  |  |

Ouverture du dossier

|  |  |

Opacité 0 → 1

|  |  |

300 ms, power2.out

|  |  |

Immédiat




Barre latérale

|  |  |

Montage de la page

|  |  |

Opacité 0, x -8 → opacité 1, x 0

|  |  |

300 ms, power2.out

|  |  |

0 ms




Barre supérieure

|  |  |

Montage

|  |  |

Opacité 0, y -8 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

40 ms




Fil d'Ariane

|  |  |

Apparition du contenu

|  |  |

Opacité 0, y -6 → opacité 1, y 0

|  |  |

200 ms, power2.out

|  |  |

80 ms




En-tête du dossier

|  |  |

Apparition

|  |  |

Opacité 0, y 14 → opacité 1, y 0

|  |  |

350 ms, power3.out

|  |  |

100 ms




Carte Faits constatés

|  |  |

Apparition

|  |  |

Opacité 0, y 16 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

160 ms




Carte Règle appliquée

|  |  |

Apparition

|  |  |

Opacité 0, y 16 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

220 ms




Carte Justification

|  |  |

Apparition

|  |  |

Opacité 0, y 16 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

280 ms




Carte Chronologie

|  |  |

Apparition

|  |  |

Opacité 0, y 16 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

340 ms




Carte Votre décision

|  |  |

Apparition

|  |  |

Opacité 0, x 12 → opacité 1, x 0

|  |  |

350 ms, power3.out

|  |  |

220 ms




Contenu interne des cartes

|  |  |

Fin de l'apparition des cartes

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

En parallèle, sans retarder les interactions

2.1. Orchestration générale

La page doit être organisée autour de deux axes :

Axe gauche : compréhension du dossier, faits, règle, justification et chronologie.

Axe droit : prise de décision.

La carte « Votre décision » doit apparaître légèrement avant la fin de la séquence des cartes de gauche. Cela permet à Nadia de comprendre rapidement où se trouve son espace d'action.

La chronologie ne doit pas commencer à se dessiner avant que sa carte soit apparue.

Important : l'animation d'entrée ne doit pas retarder le chargement des données. Si les données sont déjà disponibles, l'animation démarre immédiatement. Sinon, afficher les squelettes, puis animer le contenu à son arrivée.

3. En-tête et pastille de statut
Objectif

L'en-tête doit immédiatement communiquer la nature du dossier, la personne concernée et son état actuel.

La pastille « À examiner » doit attirer légèrement l'attention, sans être agressive.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Icône du dossier

|  |  |

Apparition de l'en-tête

|  |  |

Opacité 0, scale 0.92 → opacité 1, scale 1

|  |  |

250 ms, power2.out

|  |  |

0 ms




Titre du dossier

|  |  |

Apparition de l'en-tête

|  |  |

Opacité 0, y 8 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

40 ms




Pastille À examiner

|  |  |

Apparition de l'en-tête

|  |  |

Opacité 0, scale 0.94 → opacité 1, scale 1

|  |  |

250 ms, back.out(1.2)

|  |  |

100 ms




Personne concernée

|  |  |

Apparition

|  |  |

Opacité 0, y 5 → opacité 1, y 0

|  |  |

200 ms, power2.out

|  |  |

130 ms




Constaté par

|  |  |

Apparition

|  |  |

Opacité 0, y 5 → opacité 1, y 0

|  |  |

200 ms, power2.out

|  |  |

170 ms




Date du constat

|  |  |

Apparition

|  |  |

Opacité 0, y 5 → opacité 1, y 0

|  |  |

200 ms, power2.out

|  |  |

210 ms




Survol de la pastille

|  |  |

Souris sur la pastille

|  |  |

Couleur de fond et opacité légèrement renforcées → état normal

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Changement de statut

|  |  |

Mise à jour métier

|  |  |

Ancienne pastille : opacité 1 → 0, nouvelle pastille : opacité 0 → 1

|  |  |

250 ms, power2.out

|  |  |

Dès réception de la mise à jour

Statuts visuels

Statut

|  |  |

Traitement visuel




À examiner

|  |  |

Fond ambre très clair, texte ambre foncé




En attente

|  |  |

Fond bleu très clair, texte bleu




Décidé

|  |  |

Fond vert très clair, texte vert foncé




Classé

|  |  |

Fond gris clair, texte gris foncé




Aucune suite

|  |  |

Fond gris clair, texte gris foncé

Préférence de mouvement réduit : tous les éléments apparaissent directement dans leur position finale, sans translation ni changement d'échelle. Les changements de statut sont instantanés.

4. Carte « Faits constatés »
Objectif

Permettre à Nadia de comprendre rapidement ce qui a été constaté et quelle tâche est concernée.

La carte ne doit pas se comporter comme une alerte. Elle est informative.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Conteneur de la carte

|  |  |

Entrée dans la page

|  |  |

Opacité 0, y 16 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

Séquence principale




Icône et titre

|  |  |

Apparition de la carte

|  |  |

Opacité 0, x -5 → opacité 1, x 0

|  |  |

250 ms, power2.out

|  |  |

40 ms




Texte descriptif

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

250 ms, power2.out

|  |  |

80 ms




Bloc Tâche liée

|  |  |

Apparition

|  |  |

Opacité 0, y 6 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

120 ms




Échéance

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

150 ms




Badge 4 jours ouvrés

|  |  |

Apparition

|  |  |

Opacité 0, scale 0.95 → opacité 1, scale 1

|  |  |

250 ms, back.out(1.1)

|  |  |

180 ms




Survol de la tâche

|  |  |

Survol souris

|  |  |

Bordure #E2E8F0 → bleu clair, fond légèrement bleuté

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Clic sur la tâche

|  |  |

Clic utilisateur

|  |  |

État actif : scale 1 → 0.99 → 1

|  |  |

150 ms, power2.out

|  |  |

Immédiat

La tâche liée doit être clairement identifiable comme un lien interne vers la fiche de tâche.

Préférence de mouvement réduit : apparition directe, sans translation, et modification immédiate de la bordure au survol.

5. Carte « Règle appliquée »
Objectif

Mettre en évidence la règle applicable, sa gravité et sa conséquence prévue, sans dramatiser le montant.

Le montant de 5 000 FCFA doit rester lisible et stable.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Conteneur

|  |  |

Entrée dans la page

|  |  |

Opacité 0, y 16 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

Séquence principale




Icône et titre

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

220 ms, power2.out

|  |  |

40 ms




Catégorie Retard

|  |  |

Apparition

|  |  |

Opacité 0, y 5 → opacité 1, y 0

|  |  |

220 ms, power2.out

|  |  |

80 ms




Gravité Modérée

|  |  |

Apparition

|  |  |

Opacité 0, y 5 → opacité 1, y 0

|  |  |

220 ms, power2.out

|  |  |

120 ms




Description de la règle

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

250 ms, power2.out

|  |  |

150 ms




Conséquence prévue

|  |  |

Apparition

|  |  |

Opacité 0, scale 0.96 → opacité 1, scale 1

|  |  |

250 ms, power2.out

|  |  |

190 ms




Référence au règlement

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

220 ms, power2.out

|  |  |

220 ms




Avertissement de non-rétroactivité

|  |  |

Apparition

|  |  |

Opacité 0, y 5 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

250 ms




Survol du montant

|  |  |

Survol souris

|  |  |

Fond bleu clair légèrement renforcé → état normal

|  |  |

180 ms, power2.out

|  |  |

Immédiat

Interaction particulière

Au clic sur « Règlement v1 », ouvrir une fenêtre latérale ou un panneau de consultation du règlement.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Panneau du règlement

|  |  |

Clic sur la référence

|  |  |

x 24, opacité 0 → x 0, opacité 1

|  |  |

300 ms, power3.out

|  |  |

Immédiat




Fond de superposition

|  |  |

Ouverture du panneau

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

Simultané




Fermeture du panneau

|  |  |

Clic sur fermer ou Échap

|  |  |

x 0 → x 24, opacité 1 → 0

|  |  |

250 ms, power2.in

|  |  |

Immédiat

Préférence de mouvement réduit : les panneaux s'affichent directement, sans déplacement. Les valeurs financières ne sont jamais animées de manière à modifier leur compréhension.

6. Carte « Justification d'Awa Koné »
Objectif

Présenter la réponse de la personne concernée et sa pièce jointe dans un espace neutre.

L'ouverture du document doit être une action explicite.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Conteneur

|  |  |

Entrée dans la page

|  |  |

Opacité 0, y 16 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

Séquence principale




Icône et titre

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

220 ms, power2.out

|  |  |

40 ms




Texte de justification

|  |  |

Apparition

|  |  |

Opacité 0, y 5 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

80 ms




Date de réception

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

110 ms




Carte PDF

|  |  |

Apparition

|  |  |

Opacité 0, y 6 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

140 ms




Survol du PDF

|  |  |

Survol souris

|  |  |

Fond blanc → fond bleu très clair, bordure renforcée

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Icône de téléchargement

|  |  |

Survol

|  |  |

Opacité 0.7 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Ouverture du PDF

|  |  |

Clic utilisateur

|  |  |

Ouverture d'une visionneuse avec fondu

|  |  |

250 ms, power2.out

|  |  |

Immédiat

Visionneuse PDF

La visionneuse doit apparaître dans un panneau modal ou latéral.

Elle comporte :

Le nom du document.

La taille du fichier.

Une commande de téléchargement.

Une commande de fermeture.

Un aperçu du document si le navigateur le permet.

L'ouverture du PDF ne doit pas dépendre de la fin de l'animation de la carte.

Préférence de mouvement réduit : tous les contenus apparaissent immédiatement. La visionneuse s'ouvre sans déplacement, avec un simple changement d'état visuel instantané.

7. Carte « Chronologie »
Objectif

C'est l'un des éléments visuels les plus importants de l'écran.

La chronologie doit permettre de comprendre le déroulement du dossier, étape par étape, depuis le constat jusqu'à la deuxième décision.

Elle ne doit pas se comporter comme une animation décorative. Elle représente une succession d'événements métier réels.

7.1. Dessin de la ligne verticale

La ligne doit apparaître avant les points.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Conteneur de chronologie

|  |  |

Entrée dans la page

|  |  |

Opacité 0, y 12 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

Séquence principale




Titre Chronologie

|  |  |

Apparition de la carte

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

40 ms




Ligne verticale

|  |  |

Titre affiché

|  |  |

scaleY 0 → scaleY 1, transform-origin top

|  |  |

500 ms, power2.out

|  |  |

100 ms




Premier point

|  |  |

Ligne visible

|  |  |

Scale 0.6, opacité 0 → scale 1, opacité 1

|  |  |

250 ms, back.out(1.2)

|  |  |

Après dessin de la ligne




Points suivants

|  |  |

Progression de la chronologie

|  |  |

Scale 0.6, opacité 0 → scale 1, opacité 1

|  |  |

250 ms, back.out(1.2)

|  |  |

90 ms entre les points

7.2. Apparition des événements

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Événement Constat

|  |  |

Premier point affiché

|  |  |

Opacité 0, x 8 → opacité 1, x 0

|  |  |

250 ms, power2.out

|  |  |

0 ms




Date du constat

|  |  |

Apparition de l'événement

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

30 ms




Événement Notification

|  |  |

Point suivant

|  |  |

Opacité 0, x 8 → opacité 1, x 0

|  |  |

250 ms, power2.out

|  |  |

90 ms




Événement Justification reçue

|  |  |

Point suivant

|  |  |

Opacité 0, x 8 → opacité 1, x 0

|  |  |

250 ms, power2.out

|  |  |

180 ms




Événement Première décision

|  |  |

Point suivant

|  |  |

Opacité 0, x 8 → opacité 1, x 0

|  |  |

250 ms, power2.out

|  |  |

270 ms




Badge Kofi Mensah — Avertissement

|  |  |

Apparition de la décision

|  |  |

Opacité 0, scale 0.95 → opacité 1, scale 1

|  |  |

250 ms, back.out(1.1)

|  |  |

320 ms




Événement Deuxième décision

|  |  |

Dernière étape

|  |  |

Opacité 0, x 8 → opacité 1, x 0

|  |  |

250 ms, power2.out

|  |  |

360 ms




Badge En attente

|  |  |

Apparition de la dernière étape

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

400 ms

7.3. États de la chronologie

État

|  |  |

Apparence




Événement terminé

|  |  |

Point bleu plein avec coche




Événement en attente

|  |  |

Point blanc avec contour gris




Événement actuel

|  |  |

Point bleu avec contour légèrement renforcé




Événement annulé ou sans suite

|  |  |

Point gris neutre

Il ne faut jamais utiliser un rouge dominant pour indiquer un événement en attente.

7.4. Mise à jour dynamique

Lorsqu'une deuxième décision est enregistrée, la dernière étape change d'état.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Point de deuxième décision

|  |  |

Réception de la décision

|  |  |

Contour gris → fond bleu, scale 0.9 → 1

|  |  |

250 ms, back.out(1.2)

|  |  |

Dès réception




Badge En attente

|  |  |

Décision enregistrée

|  |  |

Opacité 1 → 0

|  |  |

180 ms, power2.in

|  |  |

Immédiat




Nouveau statut

|  |  |

Badge précédent masqué

|  |  |

Opacité 0, y 4 → opacité 1, y 0

|  |  |

220 ms, power2.out

|  |  |

80 ms




Ligne de progression

|  |  |

Mise à jour

|  |  |

Couleur neutre → couleur bleue sur le segment concerné

|  |  |

300 ms, power2.out

|  |  |

Simultané

Préférence de mouvement réduit : la ligne est affichée entièrement dès le départ, les points sont visibles immédiatement et les événements sont présentés dans leur ordre chronologique sans animation séquentielle.

8. Carte « Votre décision »

C'est la zone d'interaction principale de Nadia Diallo.

Elle doit être particulièrement soignée : les choix doivent être faciles à comprendre, les changements d'état explicites et les confirmations rassurantes.

Aucune animation ne doit empêcher Nadia de sélectionner une option ou de soumettre sa décision.

8.1. Apparition de la carte et des informations de politique

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Conteneur Votre décision

|  |  |

Entrée dans la page

|  |  |

Opacité 0, x 12 → opacité 1, x 0

|  |  |

350 ms, power3.out

|  |  |

Séquence principale




Icône et titre

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

40 ms




Information Politique Strict

|  |  |

Apparition

|  |  |

Opacité 0, y 6 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

80 ms




Information Aucun avertissement actif

|  |  |

Apparition

|  |  |

Opacité 0, y 6 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

130 ms




Libellé Décision à prendre

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

170 ms

8.2. Bascule entre les options de décision

Trois options sont présentées :

Aucune suite.

Avertissement.

Amende.

L'option sélectionnée est visuellement mise en évidence.

L'état initial de cet écran correspond à la sélection « Avertissement ».

Animation des cartes radio

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Carte Aucune suite

|  |  |

Apparition

|  |  |

Opacité 0, y 6 → opacité 1, y 0

|  |  |

220 ms, power2.out

|  |  |

200 ms




Carte Avertissement

|  |  |

Apparition

|  |  |

Opacité 0, y 6 → opacité 1, y 0

|  |  |

220 ms, power2.out

|  |  |

240 ms




Carte Amende

|  |  |

Apparition

|  |  |

Opacité 0, y 6 → opacité 1, y 0

|  |  |

220 ms, power2.out

|  |  |

280 ms




Cercle radio sélectionné

|  |  |

Sélection d'une option

|  |  |

scale 0.75, opacité 0 → scale 1, opacité 1

|  |  |

200 ms, back.out(1.2)

|  |  |

Immédiat




Carte précédemment sélectionnée

|  |  |

Changement d'option

|  |  |

Bordure ambre → bordure neutre, fond ambre → blanc

|  |  |

220 ms, power2.out

|  |  |

Immédiat




Nouvelle carte sélectionnée

|  |  |

Changement d'option

|  |  |

Bordure neutre → ambre, fond blanc → ambre clair

|  |  |

250 ms, power2.out

|  |  |

Simultané




Texte de description

|  |  |

Changement d'option

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

Simultané




Indicateur de sélection

|  |  |

Changement d'option

|  |  |

Opacité 0, scale 0.8 → opacité 1, scale 1

|  |  |

180 ms, back.out(1.2)

|  |  |

Simultané

Comportement attendu

Lorsque Nadia sélectionne « Aucune suite » :

La carte Aucune suite devient active.

La carte Avertissement redevient neutre.

La couleur ambre disparaît.

Le motif reste disponible et obligatoire.

Le montant prévu par la règle ne doit pas être présenté comme une somme automatiquement due.

Lorsque Nadia sélectionne « Avertissement » :

La carte Avertissement devient active.

La bordure et le fond prennent une teinte ambre.

Le cercle radio devient ambre.

La carte Aucune suite redevient neutre.

Lorsque Nadia sélectionne « Amende » alors que l'option est désactivée :

Aucun changement de sélection.

Aucun changement de statut.

Aucun envoi de requête.

Affichage de l'explication au survol ou au focus clavier.

Préférence de mouvement réduit : les états des cartes changent immédiatement, sans scale ni translation. Les bordures et couleurs peuvent changer instantanément.

8.3. Option Amende désactivée et info-bulle

L'option Amende est visible, mais désactivée tant qu'aucun avertissement actif n'est disponible.

L'explication doit être accessible à la souris et au clavier.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Carte Amende désactivée

|  |  |

Affichage initial

|  |  |

Opacité 0 → opacité 1, style désactivé

|  |  |

220 ms, power2.out

|  |  |

Séquence des options




Icône information

|  |  |

Survol ou focus clavier

|  |  |

Opacité 0.6 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Info-bulle

|  |  |

Survol ou focus

|  |  |

Opacité 0, y 5, scale 0.97 → opacité 1, y 0, scale 1

|  |  |

200 ms, power2.out

|  |  |

Après 100 ms de survol




Info-bulle

|  |  |

Sortie du survol ou perte de focus

|  |  |

Opacité 1, y 0 → opacité 0, y 3

|  |  |

150 ms, power2.in

|  |  |

Immédiat




Carte Amende

|  |  |

Survol

|  |  |

Fond gris clair légèrement renforcé → état initial

|  |  |

180 ms, power2.out

|  |  |

Immédiat

Texte exact de l'info-bulle :

« Possible seulement après un avertissement actif. »

L'info-bulle doit être positionnée de manière à ne pas sortir du viewport.

Elle ne doit pas être déclenchée uniquement par la souris : le focus clavier doit permettre d'accéder à la même explication.

Préférence de mouvement réduit : affichage immédiat de l'info-bulle, sans déplacement ni mise à l'échelle.

8.4. Champ « Motif de la décision »

Le motif est obligatoire pour toute décision.

Le champ doit présenter un comportement visuel discret, professionnel et cohérent avec le reste de l'application.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Label du champ

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

Après les options




Champ de texte

|  |  |

Apparition

|  |  |

Opacité 0, y 5 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

40 ms




Focus du champ

|  |  |

Clic ou tabulation

|  |  |

Bordure grise → bordure bleue, halo bleu léger

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Placeholder

|  |  |

Première saisie

|  |  |

Opacité 1 → opacité 0

|  |  |

150 ms, power2.in

|  |  |

Immédiat




Compteur de caractères

|  |  |

Saisie

|  |  |

Changement de valeur sans déplacement

|  |  |

150 ms, power2.out

|  |  |

À chaque saisie




Compteur proche de la limite

|  |  |

Seuil défini atteint

|  |  |

Texte secondaire → ambre

|  |  |

180 ms, power2.out

|  |  |

À partir de 450 caractères




Champ invalide

|  |  |

Tentative d'envoi vide

|  |  |

Bordure neutre → bordure d'erreur discrète

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Message d'erreur

|  |  |

Validation échouée

|  |  |

Opacité 0, y -3 → opacité 1, y 0

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Correction du champ

|  |  |

Saisie valide

|  |  |

Bordure d'erreur → bordure normale

|  |  |

180 ms, power2.out

|  |  |

Immédiat

Règles UX

Afficher clairement l'astérisque du caractère obligatoire.

Conserver le texte saisi si une erreur survient.

Ne jamais effacer automatiquement le motif.

Ne pas afficher une erreur avant une première tentative de soumission.

Déplacer le focus sur le champ invalide lors d'une validation échouée.

Le compteur doit rester discret.

Préférence de mouvement réduit : aucune translation du champ ou du message d'erreur. Les changements de bordure et d'opacité sont instantanés.

8.5. Bouton « Rendre ma décision »

Le bouton primaire représente l'action métier la plus importante de cet écran.

Il doit avoir des états bien distincts :

Normal.

Survolé.

Pressé.

Chargement.

Succès.

Erreur.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Bouton normal

|  |  |

Apparition

|  |  |

Opacité 0, y 5 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

Après le champ




Survol

|  |  |

Souris sur le bouton

|  |  |

Bleu normal → bleu légèrement plus foncé

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Pression

|  |  |

Pointer down

|  |  |

scale 1 → 0.985

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Relâchement

|  |  |

Pointer up

|  |  |

scale 0.985 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Chargement

|  |  |

Soumission valide

|  |  |

Texte du bouton remplacé par un indicateur de chargement

|  |  |

200 ms, power2.out

|  |  |

Dès la soumission




Succès

|  |  |

Réponse serveur positive

|  |  |

Icône de validation et texte de confirmation apparaissent

|  |  |

250 ms, back.out(1.2)

|  |  |

Dès réception




Échec

|  |  |

Réponse serveur négative

|  |  |

Texte initial rétabli, état d'erreur discret

|  |  |

200 ms, power2.out

|  |  |

Dès réception




Retour à l'état normal

|  |  |

Erreur corrigée ou nouvel essai

|  |  |

État d'erreur → état normal

|  |  |

200 ms, power2.out

|  |  |

À la prochaine interaction

Règles impératives

La requête doit partir immédiatement après la validation locale.

Il ne faut pas attendre :

La fin de l'animation du bouton.

La fin de l'animation du spinner.

L'apparition d'un toast.

La fin d'une transition de couleur.

Pendant la requête, empêcher les doubles soumissions, mais ne pas désactiver les autres zones de lecture du dossier.

En cas d'échec réseau, le bouton redevient immédiatement utilisable.

8.6. Confirmation après soumission

Après validation serveur, le système doit présenter une confirmation claire.

La confirmation ne doit pas être confondue avec la décision définitive du dossier.

Dans ce scénario, Nadia rend sa deuxième décision. La décision définitive dépend du résultat de la comparaison entre les deux décideurs.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Icône de confirmation

|  |  |

Succès serveur

|  |  |

Scale 0.7, opacité 0 → scale 1, opacité 1

|  |  |

350 ms, back.out(1.3)

|  |  |

Immédiat




Message de confirmation

|  |  |

Succès serveur

|  |  |

Opacité 0, y 8 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

50 ms




Carte Votre décision

|  |  |

Décision enregistrée

|  |  |

État actif → état consultation, opacité maintenue

|  |  |

250 ms, power2.out

|  |  |

Après confirmation




Bouton Rendre ma décision

|  |  |

Succès serveur

|  |  |

Opacité 1 → opacité 0

|  |  |

200 ms, power2.in

|  |  |

100 ms




Récapitulatif de la décision

|  |  |

Succès serveur

|  |  |

Opacité 0, y 6 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

150 ms




Toast de succès

|  |  |

Succès serveur

|  |  |

Opacité 0, y -8 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

Immédiat

Message proposé :

« Votre décision a bien été enregistrée. »

Si les deux décisions sont différentes, afficher également :

« Les deux décisions étant différentes, le dossier est classé sans suite. »

8.7. Passage de « 1 / 2 décideurs » à « Décidé » ou « Classé »

Le système doit distinguer trois états métier :

État

|  |  |

Signification




1 / 2 décideurs

|  |  |

Une seule décision enregistrée




Décidé

|  |  |

Deux décisions concordantes enregistrées




Classé

|  |  |

Deux décisions différentes, classement sans suite

Transitions

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Compteur 1 / 2 décideurs

|  |  |

Première décision enregistrée

|  |  |

Opacité 0 → opacité 1

|  |  |

250 ms, power2.out

|  |  |

Réponse serveur




Progression du compteur

|  |  |

Deuxième décision concordante

|  |  |

1 / 2 → 2 / 2

|  |  |

350 ms, power2.out

|  |  |

Réponse serveur




Badge Décidé

|  |  |

Deux décisions concordantes

|  |  |

Opacité 0, scale 0.94 → opacité 1, scale 1

|  |  |

350 ms, back.out(1.2)

|  |  |

Après actualisation




Badge Classé

|  |  |

Deux décisions différentes

|  |  |

Opacité 0, scale 0.94 → opacité 1, scale 1

|  |  |

350 ms, back.out(1.2)

|  |  |

Après actualisation




Ancien badge À examiner

|  |  |

Changement de statut

|  |  |

Opacité 1 → 0

|  |  |

180 ms, power2.in

|  |  |

Immédiat




Nouveau badge

|  |  |

Changement de statut

|  |  |

Opacité 0 → 1

|  |  |

250 ms, power2.out

|  |  |

Après disparition de l'ancien




Carte de décision

|  |  |

Dossier finalisé

|  |  |

Passage en lecture seule, conservation des informations

|  |  |

250 ms, power2.out

|  |  |

Simultané




Historique des décisions

|  |  |

Dossier finalisé

|  |  |

Nouvelle entrée intégrée à la chronologie

|  |  |

300 ms, power2.out

|  |  |

Après réception des données

Cas particulier : décision concordante

Si Kofi Mensah et Nadia Diallo choisissent tous les deux Avertissement :

Le dossier passe à « Décidé ».

La deuxième décision est ajoutée à la chronologie.

La carte Votre décision passe en lecture seule.

Le résultat définitif est présenté dans un récapitulatif.

Cas particulier : décision divergente

Si Kofi Mensah choisit Avertissement et Nadia Diallo choisit Aucune suite :

Le dossier passe à « Classé ».

Le résultat est présenté comme « Aucune suite ».

Aucune amende n'est appliquée.

Le motif des deux décisions reste consultable.

La chronologie conserve les deux décisions.

Préférence de mouvement réduit : changement immédiat des badges, compteurs et états. Aucune animation de progression.

9. Consultation par la personne concernée : Awa Koné

Cette section décrit une variante du même écran, avec des permissions et des interactions différentes.

Lorsque Awa consulte son dossier, elle ne voit pas les commandes réservées aux décideurs.

Son interface doit privilégier :

La compréhension du constat.

La consultation de la règle appliquée.

La consultation de l'historique autorisé.

La transmission d'une justification.

La consultation de la confirmation d'envoi.

Elle ne doit jamais pouvoir accéder à la commande « Rendre ma décision ».

9.1. Apparition de la vue membre

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




En-tête du dossier

|  |  |

Ouverture par Awa

|  |  |

Opacité 0, y 12 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

0 ms




Informations du constat

|  |  |

Apparition

|  |  |

Opacité 0, y 8 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

80 ms




Carte règle appliquée

|  |  |

Apparition

|  |  |

Opacité 0, y 10 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

140 ms




Carte historique

|  |  |

Apparition

|  |  |

Opacité 0, y 10 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

200 ms




Carte justification

|  |  |

Apparition

|  |  |

Opacité 0, y 10 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

260 ms

9.2. Formulaire de justification

Le formulaire doit être accessible tant que la période de justification est ouverte et que le dossier accepte une réponse.

Il comporte :

Un champ de texte.

Une zone de dépôt de fichier.

Un bouton de suppression de pièce jointe.

Un bouton Envoyer ma justification.

Une indication du nombre de caractères autorisés.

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




Titre du formulaire

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

0 ms




Champ de justification

|  |  |

Apparition

|  |  |

Opacité 0, y 8 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

40 ms




Focus du champ

|  |  |

Clic ou tabulation

|  |  |

Bordure neutre → bordure bleue

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Zone de dépôt

|  |  |

Apparition

|  |  |

Opacité 0, y 6 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

100 ms




Survol de la zone

|  |  |

Souris sur la zone

|  |  |

Bordure neutre → bordure bleue claire

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Glisser-déposer

|  |  |

Fichier sur la zone

|  |  |

Fond blanc → fond bleu très clair

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Sélection du fichier

|  |  |

Fichier sélectionné

|  |  |

Opacité 0, scale 0.97 → opacité 1, scale 1

|  |  |

250 ms, back.out(1.1)

|  |  |

Immédiat




Icône PDF

|  |  |

Fichier sélectionné

|  |  |

Scale 0.8 → scale 1

|  |  |

200 ms, back.out(1.2)

|  |  |

50 ms




Suppression du fichier

|  |  |

Clic sur supprimer

|  |  |

Opacité 1, x 0 → opacité 0, x 6

|  |  |

180 ms, power2.in

|  |  |

Immédiat




Bouton Envoyer

|  |  |

Apparition

|  |  |

Opacité 0, y 5 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

Après le formulaire

9.3. Gestion des pièces jointes

La sélection d'un fichier doit immédiatement afficher son nom, son extension et sa taille.

Lors de l'upload :

Afficher une barre de progression.

Mettre à jour la progression selon les données réelles de transfert.

Permettre l'annulation si le service d'upload le permet.

Ne pas afficher 100 % avant la confirmation réelle du transfert.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Barre de progression

|  |  |

Upload démarré

|  |  |

scaleX 0 → progression réelle

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Pourcentage

|  |  |

Progression réelle

|  |  |

Valeur précédente → nouvelle valeur

|  |  |

180 ms, power2.out

|  |  |

À chaque mise à jour




Indicateur de succès

|  |  |

Upload terminé

|  |  |

Scale 0.7, opacité 0 → scale 1, opacité 1

|  |  |

300 ms, back.out(1.2)

|  |  |

Après confirmation




Message d'erreur

|  |  |

Upload échoué

|  |  |

Opacité 0, y 4 → opacité 1, y 0

|  |  |

200 ms, power2.out

|  |  |

Dès réception

9.4. Envoi de la justification

La requête d'envoi démarre immédiatement après validation du formulaire.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Bouton Envoyer

|  |  |

Soumission

|  |  |

État normal → état chargement

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Texte du bouton

|  |  |

Chargement

|  |  |

Texte initial → Envoi en cours

|  |  |

180 ms, power2.out

|  |  |

Simultané




Spinner

|  |  |

Chargement

|  |  |

Opacité 0 → opacité 1, rotation continue

|  |  |

200 ms, linear

|  |  |

Simultané




Confirmation

|  |  |

Succès serveur

|  |  |

Opacité 0, scale 0.94 → opacité 1, scale 1

|  |  |

350 ms, back.out(1.2)

|  |  |

Réponse serveur




Formulaire

|  |  |

Succès serveur

|  |  |

Opacité 1 → opacité 0

|  |  |

200 ms, power2.in

|  |  |

Après confirmation




Carte de justification envoyée

|  |  |

Succès serveur

|  |  |

Opacité 0, y 8 → opacité 1, y 0

|  |  |

300 ms, power2.out

|  |  |

100 ms




Historique

|  |  |

Justification enregistrée

|  |  |

Nouvelle étape intégrée à la chronologie

|  |  |

300 ms, power2.out

|  |  |

Après actualisation

Message de confirmation :

« Votre justification a bien été transmise. »

Sous-message :

« Elle est désormais accessible aux décideurs chargés de l'examen du dossier. »

Le formulaire ne doit pas réapparaître automatiquement après un envoi réussi.

Préférence de mouvement réduit : formulaire et confirmation changent directement d'état, sans translation, sans zoom et sans progression décorative.

10. Gestion des erreurs

Les erreurs doivent être compréhensibles, localisées et non agressives.

Le rouge est réservé aux erreurs système et aux problèmes réels de validation ou de transmission. Il ne doit jamais être utilisé pour qualifier la personne concernée.

10.1. Erreurs de formulaire

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Bordure du champ motif

|  |  |

Champ vide à l'envoi

|  |  |

Gris → rouge d'erreur

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Message obligatoire

|  |  |

Validation échouée

|  |  |

Opacité 0, y -3 → opacité 1, y 0

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Focus automatique

|  |  |

Validation échouée

|  |  |

Focus vers le premier champ invalide

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Message de correction

|  |  |

Saisie valide

|  |  |

Opacité 0 → opacité 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Bordure après correction

|  |  |

Valeur valide

|  |  |

Rouge → gris ou bleu selon le focus

|  |  |

180 ms, power2.out

|  |  |

Simultané

10.2. Erreurs réseau et serveur

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Toast d'erreur

|  |  |

Requête échouée

|  |  |

Opacité 0, y -8 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

Dès réception




Icône d'erreur

|  |  |

Affichage du toast

|  |  |

Scale 0.8 → scale 1

|  |  |

200 ms, back.out(1.1)

|  |  |

Simultané




Message d'erreur

|  |  |

Affichage du toast

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

40 ms




Bouton réessayer

|  |  |

Erreur récupérable

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

80 ms




Fermeture du toast

|  |  |

Clic ou expiration

|  |  |

Opacité 1, y 0 → opacité 0, y -5

|  |  |

180 ms, power2.in

|  |  |

Immédiat

Messages d'erreur recommandés

Situation

|  |  |

Message




Réseau indisponible

|  |  |

Impossible de contacter le serveur. Vérifiez votre connexion et réessayez.




Erreur serveur

|  |  |

Une erreur est survenue lors de l'enregistrement. Votre saisie a été conservée.




Session expirée

|  |  |

Votre session a expiré. Veuillez vous reconnecter.




Fichier trop volumineux

|  |  |

Ce fichier dépasse la taille maximale autorisée.




Format non autorisé

|  |  |

Ce format de fichier n'est pas accepté.




Décision déjà enregistrée

|  |  |

Une décision a déjà été enregistrée pour ce dossier.




Permission insuffisante

|  |  |

Vous ne disposez pas des droits nécessaires pour effectuer cette action.




Dossier déjà finalisé

|  |  |

Ce dossier a déjà été finalisé et ne peut plus recevoir de décision.

Préférence de mouvement réduit : les erreurs apparaissent directement, sans déplacement ni effet de secousse.

11. Squelettes de chargement (Skeletons)

Les squelettes sont indispensables pour éviter les écrans vides pendant les chargements.

Ils doivent conserver les proportions et les dimensions des cartes définitives afin d'éviter les déplacements de mise en page.

11.1. Squelettes de l'écran

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Skeleton de l'en-tête

|  |  |

Données en attente

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Skeleton Faits constatés

|  |  |

Données en attente

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

40 ms




Skeleton Règle appliquée

|  |  |

Données en attente

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

80 ms




Skeleton Justification

|  |  |

Données en attente

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

120 ms




Skeleton Chronologie

|  |  |

Données en attente

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

160 ms




Skeleton Votre décision

|  |  |

Données en attente

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

80 ms




Skeleton de texte

|  |  |

Chargement des contenus

|  |  |

Largeur simulée → largeur définitive

|  |  |

300 ms, power2.inOut

|  |  |

Animation continue




Skeleton de badge

|  |  |

Chargement du statut

|  |  |

Fond neutre → fond neutre animé

|  |  |

300 ms, power2.inOut

|  |  |

Animation continue

11.2. Effet de chargement

Le skeleton utilise un effet de luminosité discret sur un fond gris très clair.

Il ne doit pas clignoter.

L'animation doit être lente et régulière, sans donner l'impression d'une alerte.

Lorsqu'une carte reçoit ses données :

Le skeleton disparaît.

Le contenu définitif apparaît.

Les dimensions de la carte restent identiques.

Les animations de révélation ne doivent pas être rejouées à chaque actualisation de données.

11.3. Fin de chargement

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Skeleton

|  |  |

Données reçues

|  |  |

Opacité 1 → opacité 0

|  |  |

180 ms, power2.in

|  |  |

Immédiat




Contenu définitif

|  |  |

Données reçues

|  |  |

Opacité 0, y 4 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

Simultané




Badge de statut

|  |  |

Statut reçu

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

Simultané

Préférence de mouvement réduit : supprimer le mouvement de luminosité continu. Les squelettes restent statiques et sont remplacés directement par les données.

12. Retours d'action : Toasts et notifications

Les toasts doivent être homogènes dans toute l'application SOON LEDGER.

Ils sont positionnés en haut à droite ou en bas à droite selon le système global de notifications. Pour cet écran, je recommande le haut à droite, sous la barre supérieure, afin de ne pas masquer le bouton principal.

12.1. Apparition et disparition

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

Événement métier

|  |  |

Opacité 0, y -10 → opacité 1, y 0

|  |  |

250 ms, power2.out

|  |  |

Immédiat




Icône

|  |  |

Apparition

|  |  |

Scale 0.8 → scale 1

|  |  |

200 ms, back.out(1.2)

|  |  |

Simultané




Texte

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

40 ms




Bouton de fermeture

|  |  |

Apparition

|  |  |

Opacité 0 → opacité 1

|  |  |

180 ms, power2.out

|  |  |

60 ms




Fermeture automatique

|  |  |

Fin de durée d'affichage

|  |  |

Opacité 1, y 0 → opacité 0, y -6

|  |  |

180 ms, power2.in

|  |  |

Après 4 secondes




Fermeture manuelle

|  |  |

Clic sur fermer

|  |  |

Opacité 1 → opacité 0

|  |  |

180 ms, power2.in

|  |  |

Immédiat




Toast suivant

|  |  |

Nouvelle notification

|  |  |

Ancien toast conservé, nouveau toast ajouté

|  |  |

250 ms, power2.out

|  |  |

Empilement progressif

12.2. Catégories de toasts

Type

|  |  |

Couleur

|  |  |

Exemple




Succès

|  |  |

Vert doux

|  |  |

Votre décision a bien été enregistrée.




Information

|  |  |

Bleu

|  |  |

Le dossier a été actualisé.




Attention

|  |  |

Ambre

|  |  |

Une justification est toujours attendue.




Erreur

|  |  |

Rouge discret

|  |  |

Impossible d'enregistrer votre décision.

Règles

Une notification ne doit jamais bloquer l'écran.

Les toasts ne doivent pas déplacer les cartes principales.

Un toast doit pouvoir être fermé manuellement.

Une notification importante ne doit pas disparaître avant que l'utilisateur ait pu la lire.

Les notifications successives doivent être regroupées lorsque cela est pertinent.

Utiliser aria-live="polite" pour les messages informatifs et aria-live="assertive" uniquement pour les erreurs critiques nécessitant une attention immédiate.

Préférence de mouvement réduit : apparition et disparition instantanées, sans translation.

13. Micro-interactions générales

Les micro-interactions doivent donner une impression de finition et de qualité sans multiplier les animations inutiles.

13.1. Boutons et éléments cliquables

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

Bleu normal → bleu plus foncé

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Bouton secondaire

|  |  |

Survol

|  |  |

Fond blanc → fond gris clair

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Bouton

|  |  |

Pression

|  |  |

scale 1 → 0.985

|  |  |

150 ms, power2.out

|  |  |

Immédiat




Bouton

|  |  |

Relâchement

|  |  |

scale 0.985 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Icône du bouton

|  |  |

Survol

|  |  |

Opacité 0.8 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Lien interne

|  |  |

Survol

|  |  |

Couleur secondaire → bleu

|  |  |

180 ms, power2.out

|  |  |

Immédiat

13.2. Cartes

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Carte interactive

|  |  |

Survol

|  |  |

Bordure neutre → bordure bleue claire

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Carte interactive

|  |  |

Survol

|  |  |

Ombre légère → ombre légèrement renforcée

|  |  |

200 ms, power2.out

|  |  |

Simultané




Carte interactive

|  |  |

Clic

|  |  |

Scale 1 → 0.995 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Carte non interactive

|  |  |

Survol

|  |  |

Aucun changement de position ou d'échelle

|  |  |

Aucun

|  |  |

—




Carte sélectionnée

|  |  |

Changement de sélection

|  |  |

Bordure neutre → bordure ambre

|  |  |

220 ms, power2.out

|  |  |

Immédiat

13.3. Icônes

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Icône information

|  |  |

Survol

|  |  |

Opacité 0.7 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Icône téléchargement

|  |  |

Survol

|  |  |

Opacité 0.7 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Icône fermeture

|  |  |

Survol

|  |  |

Opacité 0.7 → 1

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Icône validation

|  |  |

Confirmation

|  |  |

Scale 0.8 → 1

|  |  |

250 ms, back.out(1.2)

|  |  |

Immédiat




Icône navigation

|  |  |

Survol

|  |  |

Couleur secondaire → bleu

|  |  |

180 ms, power2.out

|  |  |

Immédiat

13.4. Navigation et interactions secondaires

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Menu Responsabilisation

|  |  |

Survol

|  |  |

Fond navy → bleu légèrement plus clair

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Menu actif

|  |  |

Navigation vers la section

|  |  |

Opacité et fond neutres → fond bleu actif

|  |  |

250 ms, power2.out

|  |  |

Immédiat




Fil d'Ariane

|  |  |

Survol d'un lien

|  |  |

Couleur secondaire → bleu

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Menu profil

|  |  |

Ouverture

|  |  |

Opacité 0, y -5 → opacité 1, y 0

|  |  |

200 ms, power2.out

|  |  |

Immédiat




Menu profil

|  |  |

Fermeture

|  |  |

Opacité 1 → opacité 0

|  |  |

150 ms, power2.in

|  |  |

Immédiat

Préférence de mouvement réduit : tous les changements d'état sont instantanés, sans mouvement, rebond ou zoom.

14. Transitions entre les écrans

Les transitions doivent préserver la continuité de navigation.

Lorsqu'un utilisateur quitte la liste Responsabilisation pour ouvrir un dossier, le changement doit être fluide. Lorsqu'il revient à la liste, il doit retrouver son contexte de navigation.

Élément

|  |  |

Déclencheur

|  |  |

Animation (départ → arrivée)

|  |  |

Durée et easing

|  |  |

Délai / enchaînement




Écran de liste

|  |  |

Ouverture du dossier

|  |  |

Opacité 1 → 0.7

|  |  |

180 ms, power2.out

|  |  |

Immédiat




Écran de détail

|  |  |

Ouverture du dossier

|  |  |

Opacité 0, x 12 → opacité 1, x 0

|  |  |

300 ms, power3.out

|  |  |

Simultané




Fil d'Ariane

|  |  |

Retour à la liste

|  |  |

Opacité 0 → opacité 1

|  |  |

200 ms, power2.out

|  |  |

50 ms




Liste

|  |  |

Retour depuis le dossier

|  |  |

Opacité 0.7 → 1

|  |  |

250 ms, power2.out

|  |  |

Simultané




Dossier

|  |  |

Retour à la liste

|  |  |

Opacité 1 → 0

|  |  |

180 ms, power2.in

|  |  |

Immédiat

La navigation ne doit jamais être conditionnée par la fin d'une timeline GSAP.

Préférence de mouvement réduit : changement instantané de vue, sans translation ni fondu.

15. Architecture technique React + GSAP

Je recommande une architecture dans laquelle chaque zone possède ses propres animations, tout en conservant une orchestration globale.

L'objectif est d'éviter un composant React gigantesque contenant toutes les animations de l'écran.

15.1. Découpage des composants
Texte brut

DossierDetailPage/
│
├── DossierDetailPage.jsx
│
├── components/
│   ├── DossierHeader.jsx
│   ├── DossierStatusBadge.jsx
│   ├── Breadcrumb.jsx
│   │
│   ├── FaitsConstatesCard.jsx
│   ├── RegleAppliqueeCard.jsx
│   ├── JustificationCard.jsx
│   ├── ChronologieCard.jsx
│   │
│   ├── TimelineEvent.jsx
│   ├── DecisionPanel.jsx
│   ├── DecisionOption.jsx
│   ├── DecisionMotifField.jsx
│   ├── DecisionConfirmation.jsx
│   │
│   ├── MemberJustificationForm.jsx
│   ├── FileUpload.jsx
│   ├── PdfViewer.jsx
│   │
│   ├── Skeleton/
│   ├── Toast/
│   └── Tooltip/
│
├── hooks/
│   ├── usePageEntrance.js
│   ├── useCardReveal.js
│   ├── useTimelineAnimation.js
│   ├── useDecisionAnimation.js
│   ├── useReducedMotion.js
│   └── useToastAnimation.js
│
└── animations/
    ├── motion.config.js
    ├── page.timeline.js
    ├── cards.timeline.js
    ├── decision.timeline.js
    └── transitions.js

15.2. Configuration centralisée

Toutes les durées et courbes d'accélération doivent être centralisées.

Cela permettra d'assurer une cohérence entre SOON LEDGER et les futurs écrans de l'application.

JavaScript

export const motionConfig = {
  duration: {
    fast: 0.15,
    normal: 0.22,
    medium: 0.3,
    slow: 0.4,
    emphasis: 0.5,
  },

  ease: {
    standard: "power2.out",
    entrance: "power3.out",
    exit: "power2.in",
    smooth: "power2.inOut",
    confirmation: "back.out(1.2)",
  },

  distance: {
    small: 4,
    normal: 8,
    medium: 16,
    large: 24,
  },

  stagger: {
    compact: 0.04,
    normal: 0.07,
    relaxed: 0.1,
  },
};


Les durées sont exprimées en secondes dans GSAP. Elles correspondent aux valeurs en millisecondes définies dans les tableaux.

15.3. Gestion de prefers-reduced-motion

Le système doit respecter la préférence du système d'exploitation.

Je recommande d'utiliser gsap.matchMedia() pour gérer les deux modes.

JavaScript

import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

export function usePageEntrance(containerRef) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const timeline = gsap.timeline();

          timeline
            .from(".page-header", {
              opacity: 0,
              y: 12,
              duration: 0.3,
              ease: "power3.out",
            })
            .from(
              ".dossier-card",
              {
                opacity: 0,
                y: 16,
                duration: 0.3,
                stagger: 0.07,
                ease: "power2.out",
              },
              "-=0.1"
            )
            .from(
              ".decision-panel",
              {
                opacity: 0,
                x: 12,
                duration: 0.35,
                ease: "power3.out",
              },
              "-=0.25"
            );
        }
      );

      mm.add(
        "(prefers-reduced-motion: reduce)",
        () => {
          gsap.set(
            [
              ".page-header",
              ".dossier-card",
              ".decision-panel",
            ],
            {
              clearProps: "all",
            }
          );
        }
      );

      return () => mm.revert();
    },
    {
      scope: containerRef,
      dependencies: [],
      revertOnUpdate: true,
    }
  );
}


Il faut également appliquer cette préférence aux animations CSS, aux tooltips, aux toasts et aux transitions de navigation.

La désactivation du mouvement ne doit jamais supprimer une information ou une interaction.

15.4. Orchestration sans blocage métier

Il faut impérativement séparer trois responsabilités :

L'état métier : React et les données serveur.

L'état visuel : GSAP.

Les requêtes : services API.

Exemple de logique de soumission :

JavaScript

async function submitDecision() {
  if (!motif.trim()) {
    setError("Le motif est obligatoire.");
    return;
  }

  if (isSubmitting) return;

  setIsSubmitting(true);
  setError(null);

  // L'animation est indépendante de la requête.
  gsap.to(".decision-submit", {
    duration: 0.2,
    opacity: 0.85,
    ease: "power2.out",
  });

  try {
    const result = await decisionService.submit({
      dossierId,
      decision,
      motif,
    });

    setDossier(result.dossier);
    setSubmissionSuccess(true);

  } catch (error) {
    setError(
      "Impossible d'enregistrer votre décision."
    );

  } finally {
    setIsSubmitting(false);
  }
}


L'exemple est illustratif : les contrôles de permission, la gestion des réponses serveur et la validation métier doivent être assurés par les services appropriés.

Règles techniques supplémentaires

Utiliser useGSAP pour gérer le nettoyage des animations.

Utiliser gsap.context() ou le contexte fourni par useGSAP.

Ne jamais multiplier les timelines à chaque rendu React.

Nettoyer les animations lors du démontage des composants.

Éviter les animations qui modifient directement des propriétés contrôlées par React.

Utiliser des sélecteurs limités au conteneur du composant.

Ne pas utiliser setTimeout pour synchroniser les requêtes métier avec GSAP.

Utiliser les états React pour les transitions métier.

Utiliser AbortController lorsque les requêtes peuvent être annulées.

Prévoir une gestion des animations interrompues lors d'une navigation rapide.

16. Matrice des états métier et animations

Cette matrice est importante pour éviter que l'interface présente un comportement différent selon les chemins de navigation.

Situation

|  |  |

État métier

|  |  |

État visuel

|  |  |

Action autorisée




Dossier nouvellement ouvert

|  |  |

À examiner

|  |  |

Pastille ambre

|  |  |

Examiner




Première décision enregistrée

|  |  |

1 / 2 décideurs

|  |  |

Compteur de progression

|  |  |

Attendre la deuxième décision




Deux décisions concordantes

|  |  |

Décidé

|  |  |

Badge vert

|  |  |

Consultation




Deux décisions différentes

|  |  |

Classé

|  |  |

Badge gris

|  |  |

Consultation




Justification attendue

|  |  |

En attente de justification

|  |  |

Indication informative

|  |  |

Envoyer une justification




Justification reçue

|  |  |

Justification transmise

|  |  |

Événement dans la chronologie

|  |  |

Consultation




Enregistrement en cours

|  |  |

Requête en cours

|  |  |

Bouton avec spinner

|  |  |

Aucune double soumission




Enregistrement réussi

|  |  |

Données actualisées

|  |  |

Confirmation

|  |  |

Consultation




Erreur de transmission

|  |  |

Données non enregistrées

|  |  |

Toast d'erreur

|  |  |

Réessayer

Attention : « 1 / 2 décideurs » n'est pas un statut de décision définitive. C'est un état de progression du processus.

17. Règles de qualité et critères de validation

Avant de considérer l'écran comme terminé, les critères suivants doivent être vérifiés.

Checklist de recette Motion

0/16 validés

Entrée de page

Les cartes apparaissent dans le bon ordre et sans déplacement brutal.

Hiérarchie

L'en-tête et la carte décision sont immédiatement identifiables.

Chronologie

La ligne apparaît avant les points et les événements.

Décisions

Les trois options ont des états cohérents et distincts.

Amende

L'option désactivée explique clairement sa condition.

Motif

Le champ obligatoire est validé avant soumission.

Envoi

La requête démarre sans attendre la fin d'une animation.

Confirmation

Le succès visuel dépend exclusivement de la réponse serveur.

Deux décideurs

Les états Décidé et Classé sont correctement distingués.

Vue membre

Awa peut transmettre une justification et une pièce jointe.

Erreurs

Les erreurs sont compréhensibles et les saisies conservées.

Skeletons

Les squelettes préservent les dimensions des cartes.

Toasts

Les notifications ne bloquent pas les interactions.

Accessibilité

Navigation clavier, focus et lecteurs d'écran fonctionnels.

Reduced motion

Chaque animation possède une alternative sans mouvement.

Performance

Aucune timeline inutile ou animation persistante après démontage.

Réinitialiser
18. Synthèse des exigences non négociables

Domaine

|  |  |

Exigence




Durées

|  |  |

Entre 150 et 600 ms pour les animations de mouvement




Easing

|  |  |

Principalement power2.out et power3.out




Confirmations

|  |  |

Back léger, jamais de rebond excessif




Navigation

|  |  |

Transitions fluides et non bloquantes




Chronologie

|  |  |

Ligne verticale avant les points




Décision

|  |  |

Sélection immédiatement interactive




Amende

|  |  |

Désactivée avec explication accessible




Formulaire

|  |  |

Validation locale avant requête




Requête

|  |  |

Aucun délai artificiel imposé par GSAP




Confirmation

|  |  |

Uniquement après succès serveur




Divergence

|  |  |

Classement sans suite




Erreurs

|  |  |

Rouge discret réservé aux erreurs réelles




Retards

|  |  |

Ambre, jamais rouge




Chargement

|  |  |

Skeletons sans déplacement de mise en page




Accessibilité

|  |  |

Clavier, focus et lecteurs d'écran




Reduced motion

|  |  |

Alternative pour chaque animation

19. Résultat attendu

L'expérience finale doit donner cette impression :

À l'ouverture : le dossier se construit visuellement, progressivement et sans lenteur artificielle.

À la lecture : les informations sont hiérarchisées et la chronologie facilite la compréhension.

À la décision : les choix sont explicites, les contraintes sont compréhensibles et le motif est facile à renseigner.

À la soumission : le retour est immédiat, mais la confirmation dépend du serveur.

À la finalisation : le passage à « Décidé » ou « Classé » est clair et traçable.

Pour Awa : transmettre une justification est simple, accessible et rassurant.

Ma recommandation d'implémentation : commencer par la séquence d'entrée, les cartes et la chronologie, puis développer séparément le moteur d'interaction de la carte « Votre décision ». Ce sont les deux piliers visuels et fonctionnels de cet écran.

L'ensemble doit rester sobre : SOON LEDGER doit inspirer la rigueur par la qualité de son interface, pas par l'intensité de ses animations.