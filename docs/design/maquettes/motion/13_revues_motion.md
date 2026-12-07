# **SPÉCIFICATION MOTION — ÉCRAN 13 : REVUES**

**Projet :** SOON LEDGER\
**Écran :** 13 — Revues\
**Framework :** React + GSAP\
**Plugins GSAP :** `ScrollTrigger` (si nécessaire), `Flip`\
**Approche :** animations orchestrées, interactions réactives, transitions fluides et discrètes.

# **1. Principes généraux du Motion Design**

L'écran Revues est une interface de travail destinée au Manager qui doit examiner les tâches soumises, vérifier leurs preuves et prendre des décisions.

L'animation doit renforcer trois sensations :

- **Clarté :** les informations apparaissent dans un ordre logique.
- **Réactivité :** chaque interaction reçoit un retour visuel immédiat.
- **Maîtrise :** les changements d'état sont perceptibles, sans distraire le reviewer.

### **1.1. Configuration générale**

| Propriété                     | Valeur          |
| ----------------------------- | --------------- |
| Bibliothèque                  | GSAP 3          |
| Plugin de réorganisation      | GSAP Flip       |
| Durée minimale                | 150 ms          |
| Durée maximale                | 600 ms          |
| Easing principal              | `power2.out`    |
| Easing secondaire             | `power3.out`    |
| Easing de sortie              | `power2.in`     |
| Easing de confirmation        | `back.out(1.3)` |
| Déplacement vertical standard | 12 à 24 px      |
| Déplacement horizontal        | 8 à 16 px       |
| Scale d'apparition            | 0.97 à 1        |
| Opacité initiale              | 0               |
| Opacité finale                | 1               |

### **1.2. Règles fondamentales**

1. Les animations ne doivent jamais bloquer une action utilisateur.
2. Les requêtes API sont déclenchées immédiatement, indépendamment des animations.
3. Les animations ne doivent pas dépendre de la durée des réponses réseau.
4. Une animation interrompue doit pouvoir être nettoyée proprement.
5. Les éléments supprimés doivent disparaître sans provoquer de saut visuel.
6. Les états de chargement et les erreurs doivent être indépendants des timelines d'entrée.
7. Toutes les animations doivent respecter `prefers-reduced-motion`.
8. Les animations ne doivent jamais modifier artificiellement les données métier.

### **1.3. Architecture des timelines**

Prévoir trois catégories de timelines :

| Timeline                  | Responsabilité                           | Déclenchement                     |
| ------------------------- | ---------------------------------------- | --------------------------------- |
| `pageIntroTimeline`       | Orchestration de l'entrée initiale       | Montage de la page                |
| `interactionTimeline`     | Animations des interactions locales      | Clic, survol, focus               |
| `stateTransitionTimeline` | Changements de données et de disposition | Succès API, filtrage, suppression |

Les timelines doivent rester indépendantes. Une interaction utilisateur ne doit jamais attendre la fin de `pageIntroTimeline`.

# **2. Séquence d'entrée orchestrée de la page**

L'entrée doit donner une impression de construction progressive de l'espace de travail.

L'ordre d'apparition est :

1. Structure principale.
2. Barre latérale.
3. Barre supérieure.
4. En-tête de la page.
5. Onglets.
6. Barre de recherche et filtre.
7. Les quatre lignes de tâches.
8. Carte des alternatives proposées.
9. Colonne « Cette semaine ».

La séquence complète doit durer environ 1,3 à 1,6 seconde.

### **Tableau — Animation d'entrée**

| Élément                | Déclencheur         | Animation (départ → arrivée)                  | Durée et easing         | Délai / enchaînement |
| ---------------------- | ------------------- | --------------------------------------------- | ----------------------- | -------------------- |
| Conteneur principal    | Montage             | Opacité 0 → 1                                 | 250 ms, `power2.out`    | 0 ms                 |
| Sidebar                | Montage             | Opacité 0, translation X -12 px → 0           | 350 ms, `power3.out`    | 0 ms                 |
| Logo SOON LEDGER       | Montage             | Opacité 0, scale 0.94 → 1                     | 350 ms, `back.out(1.2)` | 80 ms                |
| Éléments de navigation | Montage             | Opacité 0, X -8 px → 0                        | 250 ms, `power2.out`    | Stagger 35 ms        |
| Élément Revues actif   | Montage             | Fond transparent → fond bleu, opacité 0 → 1   | 300 ms, `power2.out`    | Après navigation     |
| Barre supérieure       | Montage             | Opacité 0, Y -8 px → 0                        | 300 ms, `power2.out`    | 80 ms                |
| Avatar utilisateur     | Montage             | Scale 0.85 → 1, opacité 0 → 1                 | 300 ms, `back.out(1.3)` | 150 ms               |
| Titre Revues           | Montage             | Opacité 0, Y 14 px → 0                        | 400 ms, `power3.out`    | 150 ms               |
| Compteur 6             | Apparition du titre | Scale 0.8 → 1, opacité 0 → 1                  | 350 ms, `back.out(1.4)` | 220 ms               |
| Sous-titre             | Montage             | Opacité 0, Y 8 px → 0                         | 300 ms, `power2.out`    | 240 ms               |
| Onglets                | Montage             | Opacité 0, Y 10 px → 0                        | 300 ms, `power2.out`    | 300 ms               |
| Indicateur actif       | Montage             | ScaleX 0 → 1                                  | 350 ms, `power3.out`    | Après les onglets    |
| Recherche et filtre    | Montage             | Opacité 0, Y 10 px → 0                        | 300 ms, `power2.out`    | 380 ms               |
| Première ligne         | Montage             | Opacité 0, Y 16 px, scale 0.985 → état normal | 400 ms, `power3.out`    | 450 ms               |
| Deuxième ligne         | Montage             | Même animation                                | 400 ms, `power3.out`    | 510 ms               |
| Troisième ligne        | Montage             | Même animation                                | 400 ms, `power3.out`    | 570 ms               |
| Quatrième ligne        | Montage             | Même animation                                | 400 ms, `power3.out`    | 630 ms               |
| Carte alternative      | Montage             | Opacité 0, Y 14 px → 0                        | 400 ms, `power3.out`    | 750 ms               |
| Colonne Cette semaine  | Montage             | Opacité 0, X 12 px → 0                        | 400 ms, `power3.out`    | 450 ms               |
| Cartes statistiques    | Montage             | Opacité 0, Y 8 px, scale 0.98 → 1             | 300 ms, `power2.out`    | Stagger 70 ms        |

**Important :** les animations de la colonne droite et de la liste principale doivent être parallèles. Elles ne doivent pas attendre l'une après l'autre.

### **2.1. Comportement au premier chargement**

Les valeurs des compteurs peuvent être animées après leur apparition, mais uniquement lorsque les données sont disponibles.

Ne pas afficher artificiellement les valeurs finales avant la réponse API.

# **3. Navigation par onglets**

Trois onglets sont disponibles :

- À revoir (4)
- Alternatives proposées (2)
- Traitées

L'élément le plus important est l'indicateur bleu souligné qui accompagne le changement d'onglet.

### **3.1. Indicateur glissant**

Utiliser un élément indépendant positionné sous l'onglet actif.

La position et la largeur sont calculées à partir des dimensions réelles de l'onglet.

| Élément                | Déclencheur         | Animation (départ → arrivée)                                                   | Durée et easing         | Délai / enchaînement                 |
| ---------------------- | ------------------- | ------------------------------------------------------------------------------ | ----------------------- | ------------------------------------ |
| Texte onglet actif     | Clic                | Couleur secondaire → bleu #2563EB                                              | 200 ms, `power2.out`    | Immédiat                             |
| Texte onglet précédent | Changement d'onglet | Bleu → secondaire #64748B                                                      | 200 ms, `power2.out`    | Immédiat                             |
| Indicateur bleu        | Changement d'onglet | Position X actuelle → nouvelle position X, largeur actuelle → nouvelle largeur | 350 ms, `power3.inOut`  | Immédiat                             |
| Compteur actif         | Changement d'onglet | Scale 1 → 1.08 → 1                                                             | 250 ms, `back.out(1.3)` | 50 ms                                |
| Contenu de l'onglet    | Changement d'onglet | Opacité 1 → 0, Y 0 → -5 px                                                     | 150 ms, `power2.in`     | Immédiat                             |
| Nouveau contenu        | Fin de sortie       | Opacité 0, Y 7 px → état normal                                                | 250 ms, `power2.out`    | Dès que les données sont disponibles |

**Règle UX :** le clic change immédiatement l'onglet actif. L'animation accompagne le changement, elle ne le conditionne pas.

### **3.2. Gestion du retour à un onglet précédent**

Si l'utilisateur revient sur un onglet déjà consulté :

- Conserver les données en cache si elles sont encore valides.
- Ne pas rejouer systématiquement les animations d'entrée des quatre lignes.
- Réserver l'animation d'apparition aux nouveaux éléments.

# **4. Recherche et filtre projet**

La recherche et le filtre sont des outils de manipulation directe de la file.

Ils doivent être particulièrement réactifs.

## **4.1. Champ de recherche**

| Élément           | Déclencheur                  | Animation (départ → arrivée)                                                | Durée et easing         | Délai / enchaînement |
| ----------------- | ---------------------------- | --------------------------------------------------------------------------- | ----------------------- | -------------------- |
| Bordure du champ  | Focus                        | #CBD5E1 → #2563EB                                                           | 180 ms, `power2.out`    | Immédiat             |
| Ombre de focus    | Focus                        | Aucune → halo bleu léger                                                    | 180 ms, `power2.out`    | Immédiat             |
| Icône recherche   | Focus                        | Couleur secondaire → bleu                                                   | 180 ms, `power2.out`    | Immédiat             |
| Texte placeholder | Saisie                       | Opacité 1 → 0                                                               | 150 ms                  | Immédiat             |
| Icône effacer     | Saisie non vide              | Scale 0.7, opacité 0 → scale 1, opacité 1                                   | 200 ms, `back.out(1.3)` | Immédiat             |
| Icône effacer     | Suppression du texte         | Scale 1 → 0.7, opacité 1 → 0                                                | 150 ms, `power2.in`     | Immédiat             |
| Résultats filtrés | Modification de la recherche | Lignes non correspondantes sortent, lignes correspondantes restent visibles | 200 ms, `power2.out`    | Après filtrage local |
| Focus perdu       | Blur                         | Bordure bleue → bordure normale                                             | 180 ms, `power2.out`    | Immédiat             |

### **Comportement fonctionnel**

- Recherche avec debounce de 250 ms pour les requêtes serveur.
- Filtrage local immédiat si les données sont déjà disponibles.
- La saisie reste utilisable pendant les animations.
- Les caractères saisis ne doivent jamais être perdus lorsqu'une réponse API arrive.

## **4.2. Filtre Projet**

| Élément             | Déclencheur | Animation (départ → arrivée)                               | Durée et easing      | Délai / enchaînement |
| ------------------- | ----------- | ---------------------------------------------------------- | -------------------- | -------------------- |
| Bouton filtre       | Survol      | Fond blanc → bleu très pâle                                | 180 ms, `power2.out` | Immédiat             |
| Icône chevron       | Ouverture   | Rotation 0° → 180°                                         | 200 ms, `power2.out` | Immédiat             |
| Menu déroulant      | Ouverture   | Opacité 0, Y -5 px, scale 0.98 → 1                         | 220 ms, `power3.out` | Immédiat             |
| Options du menu     | Ouverture   | Opacité 0 → 1, Y 4 px → 0                                  | 180 ms, `power2.out` | Stagger 25 ms        |
| Option sélectionnée | Clic        | Fond neutre → bleu très pâle, icône de validation apparaît | 180 ms, `power2.out` | Immédiat             |
| Menu déroulant      | Sélection   | Opacité 1 → 0, Y 0 → -4 px                                 | 150 ms, `power2.in`  | Immédiat             |
| Chevron             | Fermeture   | Rotation 180° → 0°                                         | 180 ms, `power2.out` | En parallèle         |

### **4.3. Mise à jour de la liste**

Après sélection d'un projet :

- Les lignes non concernées disparaissent.
- Les lignes restantes conservent leur position logique.
- Le compteur de résultats se met à jour.
- Si aucune tâche ne correspond, afficher l'état vide de recherche.

Ne pas réanimer intégralement les éléments qui restent visibles.

# **5. Animation des lignes de la file de revue**

Cette zone constitue le cœur de l'écran.

Chaque ligne doit être traitée comme un composant indépendant.

Les quatre lignes sont :

1. Préparer la démo client SOON TRADE.
2. Corriger les anomalies de paiement.
3. Rédiger la documentation utilisateur.
4. Mettre à jour le catalogue produits.

### **5.1. Apparition des lignes**

| Élément              | Déclencheur            | Animation (départ → arrivée)                              | Durée et easing         | Délai / enchaînement |
| -------------------- | ---------------------- | --------------------------------------------------------- | ----------------------- | -------------------- |
| Carte complète       | Premier chargement     | Opacité 0, Y 16 px, scale 0.985 → opacité 1, Y 0, scale 1 | 400 ms, `power3.out`    | Stagger 60 ms        |
| Icône de tâche       | Apparition de la carte | Scale 0.85 → 1                                            | 300 ms, `back.out(1.2)` | 70 ms                |
| Titre de tâche       | Apparition de la carte | Opacité 0, Y 5 px → 0                                     | 250 ms, `power2.out`    | 80 ms                |
| Nom du projet        | Apparition de la carte | Opacité 0 → 1                                             | 200 ms, `power2.out`    | 120 ms               |
| Avatar               | Apparition de la carte | Scale 0.85 → 1, opacité 0 → 1                             | 300 ms, `back.out(1.3)` | 100 ms               |
| Nom du collaborateur | Apparition de la carte | Opacité 0, X 5 px → 0                                     | 250 ms, `power2.out`    | 120 ms               |
| Échéance             | Apparition de la carte | Opacité 0 → 1                                             | 250 ms, `power2.out`    | 150 ms               |
| Zone des preuves     | Apparition de la carte | Opacité 0, Y 5 px → 0                                     | 250 ms, `power2.out`    | 170 ms               |
| Nombre de critères   | Apparition de la carte | Opacité 0 → 1                                             | 200 ms, `power2.out`    | 190 ms               |
| Bouton Revoir        | Apparition de la carte | Opacité 0, scale 0.94 → 1                                 | 300 ms, `back.out(1.2)` | 210 ms               |

### **5.2. Survol d'une ligne**

Le survol doit permettre de comprendre que la ligne est interactive.

| Élément        | Déclencheur | Animation (départ → arrivée)              | Durée et easing      | Délai / enchaînement |
| -------------- | ----------- | ----------------------------------------- | -------------------- | -------------------- |
| Carte          | Mouse enter | Fond blanc → #FBFDFF                      | 180 ms, `power2.out` | Immédiat             |
| Bordure        | Mouse enter | #E2E8F0 → #BFDBFE                         | 180 ms, `power2.out` | Immédiat             |
| Ombre          | Mouse enter | Ombre légère → ombre légèrement renforcée | 200 ms, `power2.out` | Immédiat             |
| Icône de tâche | Mouse enter | Scale 1 → 1.04                            | 200 ms, `power2.out` | 30 ms                |
| Bouton Revoir  | Mouse enter | Fond bleu → bleu légèrement plus sombre   | 180 ms, `power2.out` | Immédiat             |
| Carte          | Mouse leave | Fond, bordure, ombre → état initial       | 200 ms, `power2.out` | Immédiat             |
| Icône de tâche | Mouse leave | Scale 1.04 → 1                            | 180 ms, `power2.out` | Immédiat             |

Ne pas appliquer de déplacement vertical important à la carte au survol. La densité d'informations nécessite une interface stable.

### **5.3. Mini-barre de preuves**

Les trois cas doivent être gérés :

- 3/3 : progression complète.
- 2/2 : progression complète.
- 1/2 : progression à 50 %.

| Élément                  | Déclencheur            | Animation (départ → arrivée) | Durée et easing      | Délai / enchaînement |
| ------------------------ | ---------------------- | ---------------------------- | -------------------- | -------------------- |
| Fond de progression      | Apparition de la ligne | Opacité 0 → 1                | 200 ms, `power2.out` | 180 ms               |
| Barre verte              | Apparition de la ligne | ScaleX 0 → 1                 | 500 ms, `power3.out` | 220 ms               |
| Barre à moitié remplie   | Apparition de la ligne | ScaleX 0 → 0.5               | 400 ms, `power3.out` | 220 ms               |
| Texte 3/3                | Apparition             | Opacité 0 → 1                | 200 ms               | 300 ms               |
| Texte 2/2                | Apparition             | Opacité 0 → 1                | 200 ms               | 300 ms               |
| Texte 1/2                | Apparition             | Opacité 0 → 1                | 200 ms               | 300 ms               |
| Texte exigence manquante | Apparition             | Opacité 0, Y 4 px → 0        | 250 ms, `power2.out` | 330 ms               |

**Implémentation :**

La barre utilise un conteneur avec `overflow: hidden` et un élément interne dont la propriété `scaleX` est animée.

L'origine de transformation doit être `left center`.

La valeur finale dépend exclusivement des données de la tâche.

### **5.4. Badge « En retard »**

Le badge concerne la tâche « Corriger les anomalies de paiement ».

Il doit attirer l'attention sans provoquer une sensation d'alerte excessive.

| Élément         | Déclencheur            | Animation (départ → arrivée)   | Durée et easing         | Délai / enchaînement |
| --------------- | ---------------------- | ------------------------------ | ----------------------- | -------------------- |
| Badge ambre     | Apparition de la ligne | Opacité 0, scale 0.85 → 1      | 300 ms, `back.out(1.2)` | 280 ms               |
| Fond            | Apparition             | Ambre très pâle → état final   | 250 ms, `power2.out`    | En parallèle         |
| Texte En retard | Apparition             | Opacité 0 → 1                  | 200 ms, `power2.out`    | 50 ms                |
| Badge au survol | Mouse enter            | Fond ambre légèrement renforcé | 180 ms, `power2.out`    | Immédiat             |

Aucune pulsation répétitive. Aucun clignotement. Aucun rouge.

### **5.5. Badge « v2 — après correction »**

Ce badge indique qu'une tâche est une deuxième soumission.

| Élément        | Déclencheur            | Animation (départ → arrivée) | Durée et easing         | Délai / enchaînement |
| -------------- | ---------------------- | ---------------------------- | ----------------------- | -------------------- |
| Badge v2       | Apparition de la ligne | Opacité 0, scale 0.9 → 1     | 250 ms, `back.out(1.2)` | 300 ms               |
| Fond bleu pâle | Apparition             | Opacité 0 → 1                | 200 ms, `power2.out`    | Immédiat             |
| Texte          | Apparition             | Opacité 0 → 1                | 180 ms, `power2.out`    | 40 ms                |

Le badge ne doit pas être animé en permanence.

### **5.6. Variante obligatoire&#x20;**`prefers-reduced-motion`**&#x20;pour chaque ligne**

La règle s'applique individuellement aux quatre lignes.

| Ligne                                | Animation standard                   | Alternative reduced-motion             |
| ------------------------------------ | ------------------------------------ | -------------------------------------- |
| Préparer la démo client SOON TRADE   | Fade + translation Y 16 px + stagger | Apparition immédiate ou fade de 100 ms |
| Corriger les anomalies de paiement   | Fade + translation Y 16 px + stagger | Apparition immédiate ou fade de 100 ms |
| Rédiger la documentation utilisateur | Fade + translation Y 16 px + stagger | Apparition immédiate ou fade de 100 ms |
| Mettre à jour le catalogue produits  | Fade + translation Y 16 px + stagger | Apparition immédiate ou fade de 100 ms |

Pour chaque ligne :

- Supprimer les translations.
- Supprimer les changements de scale.
- Supprimer les effets de rebond.
- Supprimer le stagger.
- Conserver les changements de couleur utiles à la compréhension.
- Afficher immédiatement les barres de progression à leur valeur finale.
- Conserver les feedbacks de validation et de chargement.

# **6. Bouton « Revoir » et transition vers l'écran de revue**

Le bouton Revoir ouvre l'écran de détail d'une tâche.

Cette transition doit être rapide, claire et cohérente avec la structure de SOON LEDGER.

### **6.1. Interaction du bouton**

| Élément          | Déclencheur     | Animation (départ → arrivée)                           | Durée et easing         | Délai / enchaînement |
| ---------------- | --------------- | ------------------------------------------------------ | ----------------------- | -------------------- |
| Bouton           | Mouse enter     | Bleu #2563EB → bleu légèrement plus foncé              | 180 ms, `power2.out`    | Immédiat             |
| Bouton           | Mouse down      | Scale 1 → 0.97                                         | 120 ms, `power2.out`    | Immédiat             |
| Bouton           | Mouse up        | Scale 0.97 → 1                                         | 180 ms, `back.out(1.3)` | Immédiat             |
| Icône éventuelle | Action de revue | Opacité 0 → 1                                          | 180 ms                  | Immédiat             |
| Texte Revoir     | Action de revue | Texte remplacé par un état de chargement si nécessaire | 150 ms                  | Immédiat             |

### **6.2. Transition vers l'écran de détail**

Le clic doit immédiatement déclencher la navigation.

L'animation accompagne le changement de route, mais ne doit pas attendre une réponse réseau.

| Élément              | Déclencheur         | Animation (départ → arrivée)           | Durée et easing      | Délai / enchaînement |
| -------------------- | ------------------- | -------------------------------------- | -------------------- | -------------------- |
| Ligne sélectionnée   | Clic sur Revoir     | Bordure normale → bordure bleue légère | 150 ms, `power2.out` | Immédiat             |
| Bouton               | Clic                | Scale 1 → 0.97 → 1                     | 150 ms, `power2.out` | Immédiat             |
| Liste principale     | Navigation          | Opacité 1 → 0, X 0 → -8 px             | 180 ms, `power2.in`  | Immédiat             |
| Colonne droite       | Navigation          | Opacité 1 → 0                          | 180 ms, `power2.in`  | Immédiat             |
| Nouvel en-tête       | Arrivée sur l'écran | Opacité 0, Y 10 px → 0                 | 250 ms, `power3.out` | Après navigation     |
| Contenu de revue     | Arrivée sur l'écran | Opacité 0, Y 12 px → 0                 | 350 ms, `power3.out` | 70 ms                |
| Panneaux secondaires | Arrivée sur l'écran | Opacité 0 → 1                          | 250 ms, `power2.out` | 120 ms               |

**Attention :** ne pas utiliser un écran de transition artificiel si les données sont déjà disponibles.

Le détail de la tâche peut commencer à se charger pendant la transition.

# **7. Carte « Alternatives proposées »**

La carte située sous la file permet au Manager de prendre une décision sur une proposition alternative.

Deux actions sont possibles :

- Refuser.
- Accepter.

La décision doit être accompagnée d'un feedback clair.

## **7.1. Apparition de la carte**

| Élément                        | Déclencheur         | Animation (départ → arrivée) | Durée et easing         | Délai / enchaînement |
| ------------------------------ | ------------------- | ---------------------------- | ----------------------- | -------------------- |
| Conteneur                      | Apparition initiale | Opacité 0, Y 14 px → 0       | 400 ms, `power3.out`    | 750 ms après montage |
| Bordure bleue pâle             | Apparition          | Opacité 0 → 1                | 250 ms, `power2.out`    | 50 ms                |
| En-tête Alternatives proposées | Apparition          | Opacité 0, Y 6 px → 0        | 250 ms, `power2.out`    | 100 ms               |
| Avatar Awa Koné                | Apparition          | Scale 0.85 → 1               | 300 ms, `back.out(1.2)` | 150 ms               |
| Description                    | Apparition          | Opacité 0, Y 6 px → 0        | 300 ms, `power2.out`    | 170 ms               |
| Motif                          | Apparition          | Opacité 0 → 1                | 250 ms, `power2.out`    | 230 ms               |
| Bouton Refuser                 | Apparition          | Opacité 0, scale 0.95 → 1    | 250 ms, `back.out(1.2)` | 280 ms               |
| Bouton Accepter                | Apparition          | Opacité 0, scale 0.95 → 1    | 250 ms, `back.out(1.2)` | 320 ms               |

## **7.2. Survol des boutons**

| Élément  | Déclencheur | Animation (départ → arrivée)      | Durée et easing         | Délai / enchaînement |
| -------- | ----------- | --------------------------------- | ----------------------- | -------------------- |
| Refuser  | Mouse enter | Fond blanc → gris très pâle       | 180 ms, `power2.out`    | Immédiat             |
| Refuser  | Mouse leave | Fond gris pâle → blanc            | 180 ms, `power2.out`    | Immédiat             |
| Accepter | Mouse enter | Bleu → bleu légèrement plus foncé | 180 ms, `power2.out`    | Immédiat             |
| Accepter | Mouse leave | Bleu foncé → bleu initial         | 180 ms, `power2.out`    | Immédiat             |
| Boutons  | Mouse down  | Scale 1 → 0.97                    | 120 ms, `power2.out`    | Immédiat             |
| Boutons  | Mouse up    | Scale 0.97 → 1                    | 180 ms, `back.out(1.2)` | Immédiat             |

## **7.3. Action « Accepter »**

Lorsqu'une alternative est acceptée, l'interface doit immédiatement confirmer la prise en compte de l'action.

La requête API part sans attendre l'animation.

| Élément                | Déclencheur         | Animation (départ → arrivée)         | Durée et easing         | Délai / enchaînement  |
| ---------------------- | ------------------- | ------------------------------------ | ----------------------- | --------------------- |
| Bouton Accepter        | Clic                | Scale 1 → 0.97 → 1                   | 180 ms, `back.out(1.2)` | Immédiat              |
| Icône du bouton        | Confirmation locale | Apparition d'une coche               | 200 ms, `back.out(1.3)` | Immédiat              |
| Texte                  | Confirmation locale | Accepter → Acceptée                  | 200 ms, `power2.out`    | 50 ms                 |
| Conteneur              | Succès API          | Bordure bleue → bordure verte légère | 250 ms, `power2.out`    | À réception du succès |
| Carte                  | Succès API          | Opacité 1 → 0, Y 0 → -8 px           | 250 ms, `power2.in`     | Immédiat              |
| Liste des alternatives | Succès API          | Réorganisation après suppression     | 400 ms, `power3.inOut`  | Après capture Flip    |

## **7.4. Action « Refuser » avec motif**

Le refus nécessite un motif. Le comportement doit être différent de celui de l'acceptation.

Au clic sur Refuser, afficher une zone de saisie permettant au Manager d'expliquer sa décision.

### **Ouverture du formulaire de refus**

| Élément                   | Déclencheur | Animation (départ → arrivée)                  | Durée et easing      | Délai / enchaînement |
| ------------------------- | ----------- | --------------------------------------------- | -------------------- | -------------------- |
| Bouton Refuser            | Clic        | Scale 1 → 0.97 → 1                            | 150 ms, `power2.out` | Immédiat             |
| Zone de saisie            | Ouverture   | Hauteur 0 → hauteur nécessaire, opacité 0 → 1 | 300 ms, `power3.out` | Immédiat             |
| Label Motif du refus      | Ouverture   | Opacité 0, Y 5 px → 0                         | 200 ms, `power2.out` | 70 ms                |
| Textarea                  | Ouverture   | Opacité 0 → 1                                 | 200 ms, `power2.out` | 100 ms               |
| Bouton Confirmer le refus | Ouverture   | Opacité 0, Y 5 px → 0                         | 250 ms, `power2.out` | 130 ms               |

Le focus doit être placé automatiquement dans la zone de saisie.

### **Validation du refus**

| Élément          | Déclencheur  | Animation (départ → arrivée) | Durée et easing      | Délai / enchaînement  |
| ---------------- | ------------ | ---------------------------- | -------------------- | --------------------- |
| Textarea         | Focus        | Bordure normale → bleu       | 180 ms, `power2.out` | Immédiat              |
| Bouton Confirmer | Motif valide | Opacité 0.5 → 1              | 180 ms, `power2.out` | Immédiat              |
| Bouton Confirmer | Clic         | Scale 1 → 0.97 → 1           | 150 ms, `power2.out` | Immédiat              |
| Bouton           | Envoi        | Texte → état de traitement   | 150 ms               | Immédiat              |
| Carte            | Succès API   | Opacité 1 → 0, Y 0 → -8 px   | 250 ms, `power2.in`  | À réception du succès |

### **Cas d'erreur**

Si le motif est vide :

- Afficher un message sous le textarea.
- Faire apparaître une bordure ambre ou une indication de validation.
- Garder le contenu saisi.
- Ne pas lancer la requête.

Si le serveur refuse l'opération :

- Conserver la carte.
- Restaurer le bouton.
- Afficher un toast d'erreur.
- Ne pas appliquer la réorganisation Flip.

# **8. Disparition de la carte et réorganisation avec GSAP Flip**

Cette étape est importante pour maintenir une interface propre.

Lorsqu'une alternative est acceptée ou refusée avec succès, elle disparaît et les éléments restants doivent reprendre leur place naturellement.

### **8.1. Cycle de réorganisation**

Utiliser le plugin `Flip` pour capturer la position initiale des éléments avant la modification du DOM.

Séquence :

1. Capturer l'état initial.
2. Retirer la carte validée de la liste React.
3. Laisser React actualiser le DOM.
4. Comparer les positions.
5. Animer les déplacements des éléments restants.

### **Tableau — Animation Flip**

| Élément               | Déclencheur              | Animation (départ → arrivée)            | Durée et easing        | Délai / enchaînement   |
| --------------------- | ------------------------ | --------------------------------------- | ---------------------- | ---------------------- |
| Carte concernée       | Succès API               | ScaleY 1 → 0.96, opacité 1 → 0          | 200 ms, `power2.in`    | Immédiat               |
| Carte concernée       | Succès API               | Hauteur visuelle → 0                    | 250 ms, `power2.in`    | En parallèle           |
| Cartes restantes      | Suppression DOM          | Ancienne position → nouvelle position   | 400 ms, `power3.inOut` | Flip après mise à jour |
| Conteneur de liste    | Suppression              | Hauteur initiale → hauteur finale       | 300 ms, `power2.inOut` | En parallèle           |
| Espacement des cartes | Réorganisation           | Espacement recalculé → espacement final | 350 ms, `power3.inOut` | En parallèle           |
| État vide éventuel    | Dernière carte supprimée | Opacité 0 → 1, Y 8 px → 0               | 300 ms, `power3.out`   | Après disparition      |

### **8.2. Exemple d'implémentation**

```
import { Flip } from "gsap/Flip";
import gsap from "gsap";

const removeAlternative = async (alternativeId) => {
  // Lancer immédiatement la requête.
  const response = await acceptAlternative(alternativeId);

  if (!response.success) return;

  // Capturer la disposition avant modification.
  const cards = gsap.utils.toArray(".alternative-card");
  const state = Flip.getState(cards);

  // Mise à jour React.
  setAlternatives((previous) =>
    previous.filter((item) => item.id !== alternativeId)
  );

  // Attendre la mise à jour du DOM.
  requestAnimationFrame(() => {
    Flip.from(state, {
      duration: 0.4,
      ease: "power3.inOut",
      absolute: true,
      scale: true,
      nested: true,
      onComplete: () => {
        // Nettoyage éventuel.
      },
    });
  });
};
```

**Précision d'implémentation :** dans une application React, privilégier `useLayoutEffect` ou une fonction de transition contrôlée pour effectuer la capture et le lancement de Flip au bon moment. L'exemple illustre le principe ; il faudra également gérer les suppressions concurrentes et les mises à jour optimistes.

# **9. Colonne « Cette semaine »**

Cette colonne présente trois indicateurs :

- Validées : 12.
- Renvoyées à corriger : 3.
- Délai moyen de revue : 6 h.

Les valeurs doivent être animées à leur apparition.

## **9.1. Apparition des cartes statistiques**

| Élément                 | Déclencheur | Animation (départ → arrivée)      | Durée et easing         | Délai / enchaînement |
| ----------------------- | ----------- | --------------------------------- | ----------------------- | -------------------- |
| Conteneur Cette semaine | Montage     | Opacité 0, X 12 px → 0            | 400 ms, `power3.out`    | 450 ms               |
| Titre                   | Montage     | Opacité 0, Y 6 px → 0             | 250 ms, `power2.out`    | 500 ms               |
| Carte Validées          | Montage     | Opacité 0, Y 8 px, scale 0.98 → 1 | 300 ms, `power3.out`    | 550 ms               |
| Carte Renvoyées         | Montage     | Même animation                    | 300 ms, `power3.out`    | 620 ms               |
| Carte Délai moyen       | Montage     | Même animation                    | 300 ms, `power3.out`    | 690 ms               |
| Icône de validation     | Apparition  | Scale 0.8 → 1                     | 250 ms, `back.out(1.3)` | 600 ms               |
| Icône de retour         | Apparition  | Rotation 0° → 12° → 0°            | 250 ms, `power2.out`    | 670 ms               |
| Icône horloge           | Apparition  | Scale 0.8 → 1                     | 250 ms, `back.out(1.3)` | 740 ms               |

## **9.2. Compteurs animés**

Les compteurs doivent évoluer progressivement vers leur valeur réelle.

| Élément              | Déclencheur         | Animation (départ → arrivée) | Durée et easing         | Délai / enchaînement         |
| -------------------- | ------------------- | ---------------------------- | ----------------------- | ---------------------------- |
| Validées             | Données disponibles | 0 → 12                       | 500 ms, `power2.out`    | Après apparition de la carte |
| Renvoyées à corriger | Données disponibles | 0 → 3                        | 500 ms, `power2.out`    | Après apparition de la carte |
| Délai moyen          | Données disponibles | 0 → 6 h                      | 500 ms, `power2.out`    | Après apparition de la carte |
| Chiffres             | Fin du compteur     | Scale 1 → 1.03 → 1           | 200 ms, `back.out(1.2)` | Fin du comptage              |

### **Règles**

- Utiliser `gsap.to()` sur un objet numérique.
- Mettre à jour le texte affiché avec `onUpdate`.
- Ne jamais animer directement une valeur métier.
- Ne pas relancer l'animation si les données restent identiques.
- Si les statistiques changent après une revue, animer uniquement la différence.

Exemple :

```
const counter = { value: 0 };

gsap.to(counter, {
  value: 12,
  duration: 0.5,
  ease: "power2.out",
  onUpdate: () => {
    setDisplayedValue(Math.round(counter.value));
  },
});
```

Pour un écran recevant fréquemment des mises à jour, préférer une animation contrôlée qui évite de multiplier inutilement les rendus React.

# **10. Retrait d'une ligne lorsque la revue est terminée**

Lorsqu'un Manager valide une tâche ou la renvoie à corriger, cette tâche ne doit plus rester dans la file « À revoir ».

Le retrait doit être visuellement fluide.

Il existe deux scénarios :

- Validation de la tâche.
- Renvoi à corriger.

### **10.1. Animation de retrait**

| Élément                | Déclencheur     | Animation (départ → arrivée)                     | Durée et easing        | Délai / enchaînement |
| ---------------------- | --------------- | ------------------------------------------------ | ---------------------- | -------------------- |
| Bouton Revoir          | Action terminée | Opacité 1 → 0, scale 1 → 0.9                     | 150 ms, `power2.in`    | Immédiat             |
| Ligne                  | Succès API      | Bordure normale → bordure de confirmation légère | 180 ms, `power2.out`   | Immédiat             |
| Ligne                  | Succès API      | Opacité 1 → 0, Y 0 → -8 px                       | 250 ms, `power2.in`    | Immédiat             |
| Ligne                  | Succès API      | Hauteur visuelle → 0                             | 250 ms, `power2.in`    | En parallèle         |
| Lignes restantes       | Retrait DOM     | Position actuelle → nouvelle position            | 400 ms, `power3.inOut` | Après mise à jour    |
| Compteur À revoir      | Succès API      | Valeur N → N-1                                   | 350 ms, `power2.out`   | Immédiat             |
| Compteur Cette semaine | Succès API      | Ancienne valeur → nouvelle valeur                | 400 ms, `power2.out`   | Après confirmation   |
| Toast                  | Succès API      | Opacité 0, Y 8 px → 1, Y 0                       | 250 ms, `power3.out`   | Après confirmation   |

### **10.2. Différence entre validation et renvoi**

**En cas de validation :**

- Toast : « Tâche validée avec succès. »
- Incrémenter le compteur Validées.
- Décrémenter le nombre de tâches à revoir.

**En cas de renvoi :**

- Toast : « Tâche renvoyée pour correction. »
- Incrémenter Renvoyées à corriger.
- Décrémenter le nombre de tâches à revoir.

Les couleurs de confirmation restent sobres : vert pour une validation réussie et ambre pour un renvoi nécessitant une action.

### **10.3. Gestion des erreurs API**

Si l'action échoue :

- Ne pas retirer la ligne.
- Restaurer le bouton.
- Afficher un toast d'erreur.
- Conserver le contenu de la ligne.
- Ne pas modifier les compteurs.

Si une mise à jour optimiste est utilisée, prévoir un rollback propre.

# **11. Squelettes de chargement**

Les squelettes doivent conserver exactement la structure visuelle des futures données.

Ils ne doivent pas introduire de mouvement excessif.

## **11.1. Chargement initial**

| Élément                 | Déclencheur | Animation (départ → arrivée)           | Durée et easing         | Délai / enchaînement |
| ----------------------- | ----------- | -------------------------------------- | ----------------------- | -------------------- |
| Squelette du titre      | Chargement  | Opacité 0 → 1                          | 200 ms, `power2.out`    | Immédiat             |
| Squelette onglets       | Chargement  | Opacité 0 → 1                          | 200 ms, `power2.out`    | 50 ms                |
| Squelette recherche     | Chargement  | Opacité 0 → 1                          | 200 ms, `power2.out`    | 100 ms               |
| Squelettes de lignes    | Chargement  | Opacité 0 → 1                          | 250 ms, `power2.out`    | Stagger 50 ms        |
| Squelettes statistiques | Chargement  | Opacité 0 → 1                          | 250 ms, `power2.out`    | 200 ms               |
| Effet shimmer           | Chargement  | Dégradé lumineux parcourant la surface | 1200 ms, `power2.inOut` | Boucle contrôlée     |

### **11.2. Structure d'un squelette de ligne**

Prévoir les éléments suivants :

- Bloc icône.
- Deux lignes de texte.
- Bloc avatar.
- Deux lignes d'identification.
- Bloc échéance.
- Barre de progression.
- Bloc critères.
- Bouton Revoir.

Les dimensions doivent être identiques ou très proches des éléments réels.

### **11.3. Fin du chargement**

| Élément        | Déclencheur         | Animation (départ → arrivée)        | Durée et easing      | Délai / enchaînement         |
| -------------- | ------------------- | ----------------------------------- | -------------------- | ---------------------------- |
| Shimmer        | Données disponibles | Arrêt de la boucle et opacité 1 → 0 | 150 ms, `power2.out` | Immédiat                     |
| Squelettes     | Données disponibles | Opacité 1 → 0                       | 180 ms, `power2.in`  | Immédiat                     |
| Lignes réelles | Données disponibles | Opacité 0, Y 8 px → 1, Y 0          | 300 ms, `power3.out` | Après retrait des squelettes |

Ne pas faire attendre les données pour afficher le squelette de chargement.

### **11.4. Chargement lors d'un changement d'onglet**

Si les données du nouvel onglet ne sont pas disponibles :

- Conserver l'en-tête.
- Conserver la barre de navigation.
- Afficher des squelettes uniquement dans la zone du contenu.
- Ne pas recharger visuellement la sidebar.
- Ne pas réanimer la colonne statistique si elle n'a pas changé.

# **12. État vide « Rien à revoir »**

Cet état intervient lorsque la file est vide.

Il peut apparaître après le traitement de la dernière tâche ou lorsqu'un filtre ne retourne aucun résultat.

CONTENU À AFFICHER

**Rien à revoir**

Toutes les tâches soumises ont été examinées. Votre file de revue est à jour.

Bouton secondaire : « Actualiser »

### **12.1. Apparition de l'état vide**

| Élément             | Déclencheur | Animation (départ → arrivée) | Durée et easing         | Délai / enchaînement         |
| ------------------- | ----------- | ---------------------------- | ----------------------- | ---------------------------- |
| Zone vide           | Liste vide  | Opacité 0, Y 12 px → 1, Y 0  | 350 ms, `power3.out`    | Après disparition des lignes |
| Icône illustrative  | Apparition  | Scale 0.9 → 1, opacité 0 → 1 | 300 ms, `back.out(1.2)` | 50 ms                        |
| Titre Rien à revoir | Apparition  | Opacité 0, Y 5 px → 0        | 250 ms, `power2.out`    | 100 ms                       |
| Description         | Apparition  | Opacité 0 → 1                | 250 ms, `power2.out`    | 150 ms                       |
| Bouton Actualiser   | Apparition  | Opacité 0, scale 0.95 → 1    | 250 ms, `back.out(1.2)` | 200 ms                       |

### **12.2. Transition entre liste et état vide**

Lors de la suppression de la dernière tâche :

1. Animer la disparition de la ligne.
2. Réduire progressivement la hauteur du conteneur.
3. Faire apparaître l'état vide.

Durée totale recommandée : 450 à 550 ms.

### **12.3. État vide après recherche**

Si aucune tâche ne correspond à la recherche, utiliser un message distinct :

**Aucun résultat**

Aucune tâche ne correspond à votre recherche.

Ne pas afficher le message « Rien à revoir », car la file peut toujours contenir des tâches non filtrées.

# **13. Notifications Toasts et retours d'action**

Les toasts sont les retours visuels des actions du Manager.

Ils doivent être visibles, mais ne doivent jamais interrompre le travail.

### **13.1. Types de notifications**

| Action                 | Message                                      | Type        |
| ---------------------- | -------------------------------------------- | ----------- |
| Validation d'une tâche | Tâche validée avec succès.                   | Succès      |
| Renvoi à corriger      | Tâche renvoyée pour correction.              | Information |
| Alternative acceptée   | Alternative acceptée avec succès.            | Succès      |
| Alternative refusée    | Alternative refusée.                         | Information |
| Erreur API             | Une erreur est survenue. Veuillez réessayer. | Erreur      |
| Échec réseau           | Impossible de contacter le serveur.          | Erreur      |
| Actualisation          | La file de revue a été actualisée.           | Information |

### **13.2. Animation d'entrée et de sortie**

| Élément                         | Déclencheur        | Animation (départ → arrivée)       | Durée et easing         | Délai / enchaînement |
| ------------------------------- | ------------------ | ---------------------------------- | ----------------------- | -------------------- |
| Conteneur toast                 | Apparition         | Opacité 0, Y 12 px, scale 0.97 → 1 | 250 ms, `power3.out`    | Immédiat             |
| Icône                           | Apparition         | Scale 0.7 → 1                      | 250 ms, `back.out(1.3)` | 50 ms                |
| Message                         | Apparition         | Opacité 0 → 1                      | 180 ms, `power2.out`    | 50 ms                |
| Barre de progression temporelle | Apparition         | ScaleX 1 → 0                       | 4000 ms, `power2.in`    | Immédiat             |
| Toast                           | Fin de durée       | Opacité 1 → 0, Y 0 → -6 px         | 200 ms, `power2.in`     | Après 4 secondes     |
| Toast                           | Fermeture manuelle | Opacité 1 → 0, X 0 → 12 px         | 180 ms, `power2.in`     | Immédiat             |

### **13.3. Gestion des notifications**

- Durée standard : 4 secondes.
- Durée des erreurs : 5 secondes.
- Fermeture manuelle disponible.
- Maximum recommandé : 3 notifications simultanées.
- Les notifications ne doivent pas se superposer.
- Si plusieurs notifications arrivent, utiliser une file d'attente.

Les toasts ne doivent pas être utilisés pour signaler chaque micro-interaction.

# **14. Micro-interactions générales**

Cette section regroupe les petits détails qui donnent de la qualité à l'interface.

### **14.1. Sidebar**

| Élément          | Déclencheur | Animation (départ → arrivée)              | Durée et easing         | Délai / enchaînement |
| ---------------- | ----------- | ----------------------------------------- | ----------------------- | -------------------- |
| Item navigation  | Mouse enter | Fond transparent → blanc à faible opacité | 180 ms, `power2.out`    | Immédiat             |
| Icône navigation | Mouse enter | Translation X 0 → 2 px                    | 180 ms, `power2.out`    | Immédiat             |
| Texte navigation | Mouse enter | Opacité 0.85 → 1                          | 180 ms, `power2.out`    | Immédiat             |
| Item actif       | Clic        | Fond bleu → état bleu légèrement renforcé | 180 ms, `power2.out`    | Immédiat             |
| Icône active     | Clic        | Scale 1 → 1.08 → 1                        | 250 ms, `back.out(1.2)` | Immédiat             |

### **14.2. Avatar collaborateur**

| Élément | Déclencheur   | Animation (départ → arrivée) | Durée et easing         | Délai / enchaînement |
| ------- | ------------- | ---------------------------- | ----------------------- | -------------------- |
| Avatar  | Mouse enter   | Scale 1 → 1.05               | 180 ms, `power2.out`    | Immédiat             |
| Avatar  | Mouse leave   | Scale 1.05 → 1               | 180 ms, `power2.out`    | Immédiat             |
| Avatar  | Clic éventuel | Scale 1 → 0.96 → 1           | 180 ms, `back.out(1.2)` | Immédiat             |

### **14.3. Icônes**

Les icônes Lucide doivent rester sobres.

| Élément          | Déclencheur | Animation (départ → arrivée) | Durée et easing      | Délai / enchaînement |
| ---------------- | ----------- | ---------------------------- | -------------------- | -------------------- |
| Icône recherche  | Focus       | Couleur grise → bleu         | 180 ms, `power2.out` | Immédiat             |
| Icône calendrier | Mouse enter | Couleur secondaire → bleu    | 180 ms, `power2.out` | Immédiat             |
| Icône dossier    | Mouse enter | Translation Y 0 → -1 px      | 150 ms, `power2.out` | Immédiat             |
| Icône critères   | Mouse enter | Opacité 0.8 → 1              | 150 ms, `power2.out` | Immédiat             |
| Icône horloge    | Mouse enter | Couleur secondaire → bleu    | 180 ms, `power2.out` | Immédiat             |

### **14.4. Focus clavier**

Les animations doivent également fonctionner avec la navigation clavier.

| Élément         | Déclencheur   | Animation (départ → arrivée)         | Durée et easing      | Délai / enchaînement |
| --------------- | ------------- | ------------------------------------ | -------------------- | -------------------- |
| Bouton          | Focus clavier | Apparition d'un contour bleu externe | 150 ms, `power2.out` | Immédiat             |
| Onglet          | Focus clavier | Contour de focus visible             | 150 ms, `power2.out` | Immédiat             |
| Champ recherche | Focus clavier | Bordure bleue + halo léger           | 180 ms, `power2.out` | Immédiat             |
| Menu filtre     | Focus clavier | Mise en évidence de l'option active  | 150 ms, `power2.out` | Immédiat             |

Le focus clavier ne doit pas être supprimé au profit du survol souris.

# **15. Responsive Motion**

Même si la maquette de référence est en 1536 × 1024, les animations doivent être adaptées aux autres formats.

### **15.1. Desktop — 1280 px et plus**

- Toutes les animations décrites sont actives.
- Sidebar visible.
- Colonne « Cette semaine » visible.
- Animations de déplacement légères.
- Stagger de 60 ms entre les lignes.

### **15.2. Tablette — 768 à 1279 px**

- Colonne « Cette semaine » éventuellement déplacée sous la liste.
- Sidebar compacte.
- Réduction des déplacements de 16 px à 8 px.
- Stagger réduit à 40 ms.
- Menus déroulants adaptés à la largeur disponible.

### **15.3. Mobile — moins de 768 px**

- Sidebar transformée en navigation mobile.
- Colonne statistique déplacée sous la file.
- Les lignes deviennent des cartes verticales.
- Les animations horizontales sont supprimées.
- Les transitions privilégient le fade et les déplacements verticaux de 6 à 8 px.
- Les boutons restent immédiatement accessibles.

### **Tableau — Adaptation responsive**

| Élément              | Déclencheur       | Animation (départ → arrivée) | Durée et easing      | Délai / enchaînement |
| -------------------- | ----------------- | ---------------------------- | -------------------- | -------------------- |
| Sidebar mobile       | Ouverture         | Translation X -100 % → 0     | 300 ms, `power3.out` | Immédiat             |
| Overlay              | Ouverture sidebar | Opacité 0 → 1                | 200 ms, `power2.out` | En parallèle         |
| Sidebar mobile       | Fermeture         | Translation X 0 → -100 %     | 250 ms, `power2.in`  | Immédiat             |
| Cartes tâches        | Chargement        | Opacité 0, Y 8 px → 1, Y 0   | 300 ms, `power3.out` | Stagger 40 ms        |
| Colonne statistiques | Réorganisation    | Opacité 0 → 1                | 250 ms, `power2.out` | Après la liste       |

# **16. Gestion de&#x20;**`prefers-reduced-motion`

Cette règle doit être prise en charge au niveau global.

L'objectif est de conserver les informations et les retours d'interaction sans imposer des mouvements inutiles.

### **16.1. Comportements à désactiver**

- Stagger des lignes.
- Translation des cartes.
- Effets de rebond.
- Scale d'apparition.
- Animations des compteurs.
- Shimmer continu.
- Translation des toasts.
- Déplacement Flip.
- Rotation décorative des icônes.

### **16.2. Comportements à conserver**

- Changements de couleur.
- États de focus.
- Changements de bordure.
- Feedbacks visuels de validation.
- Apparition immédiate des données.
- Indicateur d'onglet actif.
- Messages d'erreur.
- Notifications.

### **16.3. Tableau récapitulatif**

| Élément           | Motion standard              | Reduced motion                   |
| ----------------- | ---------------------------- | -------------------------------- |
| Entrée de page    | Timeline orchestrée          | Affichage immédiat               |
| Sidebar           | Translation X                | Fade court ou affichage immédiat |
| Onglets           | Indicateur glissant          | Changement immédiat              |
| Recherche         | Transitions de focus         | Changement de couleur immédiat   |
| Lignes            | Fade + translation + stagger | Affichage immédiat               |
| Barres de preuves | Remplissage progressif       | Valeur finale immédiate          |
| Badge retard      | Scale avec rebond léger      | Apparition immédiate             |
| Badge v2          | Scale avec rebond léger      | Apparition immédiate             |
| Carte alternative | Fade + translation           | Fade court                       |
| Accepter          | Scale + confirmation         | Confirmation immédiate           |
| Refuser           | Déploiement animé            | Affichage immédiat du formulaire |
| Flip              | Déplacement des éléments     | Réorganisation immédiate         |
| Compteurs         | Comptage progressif          | Valeur finale immédiate          |
| Toasts            | Fade + translation           | Fade court                       |
| État vide         | Fade + translation           | Apparition immédiate             |

# **17. Architecture technique React + GSAP**

Cette section définit comment organiser le code pour éviter les conflits entre React et GSAP.

### **17.1. Organisation des composants**

```
ReviewsPage/
│
├── ReviewsPage.jsx
├── ReviewsPage.styles.css
│
├── components/
│   ├── ReviewsHeader.jsx
│   ├── ReviewsTabs.jsx
│   ├── ReviewsToolbar.jsx
│   ├── ReviewQueue.jsx
│   ├── ReviewRow.jsx
│   ├── ProofProgress.jsx
│   ├── LateBadge.jsx
│   ├── ResubmissionBadge.jsx
│   ├── AlternativeCard.jsx
│   ├── AlternativeRejectionForm.jsx
│   ├── WeeklyStats.jsx
│   ├── ReviewSkeleton.jsx
│   ├── EmptyReviews.jsx
│   └── ToastContainer.jsx
│
├── hooks/
│   ├── useReviewsIntro.js
│   ├── useReviewRowMotion.js
│   ├── useReviewsTabsMotion.js
│   ├── useAlternativeMotion.js
│   ├── useFlipRemoval.js
│   ├── useAnimatedCounter.js
│   └── useReducedMotion.js
│
└── animations/
    ├── motionConfig.js
    ├── reviewsTimelines.js
    ├── rowAnimations.js
    ├── alternativeAnimations.js
    └── transitionAnimations.js
```

### **17.2. Configuration centrale**

Créer un fichier `motionConfig.js`.

```
export const motionConfig = {
  duration: {
    fast: 0.15,
    normal: 0.25,
    medium: 0.35,
    slow: 0.4,
    emphasis: 0.5,
  },

  ease: {
    standard: "power2.out",
    smooth: "power3.out",
    exit: "power2.in",
    transition: "power3.inOut",
    emphasis: "back.out(1.3)",
  },

  stagger: {
    sidebar: 0.035,
    rows: 0.06,
    stats: 0.07,
    skeletons: 0.05,
  },

  distance: {
    small: 6,
    medium: 12,
    large: 16,
  },
};
```

Les valeurs sont exprimées en secondes pour les durées GSAP.

### **17.3. Hook global reduced motion**

```
import { useEffect, useState } from "react";

export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const update = () => {
      setReducedMotion(media.matches);
    };

    update();

    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
    };
  }, []);

  return reducedMotion;
}
```

### **17.4. Timeline d'entrée de page**

Exemple d'organisation :

```
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export function useReviewsIntro(rootRef, reducedMotion) {
  useLayoutEffect(() => {
    if (!rootRef.current) return;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set(
          [
            ".reviews-header",
            ".reviews-tabs",
            ".reviews-toolbar",
            ".review-row",
            ".alternative-card",
            ".weekly-stats",
          ],
          { opacity: 1, y: 0, x: 0, scale: 1 }
        );

        return;
      }

      const tl = gsap.timeline();

      tl.from(".reviews-header", {
        opacity: 0,
        y: 14,
        duration: 0.4,
        ease: "power3.out",
      })
        .from(
          ".reviews-tabs",
          {
            opacity: 0,
            y: 10,
            duration: 0.3,
            ease: "power2.out",
          },
          "-=0.15"
        )
        .from(
          ".reviews-toolbar",
          {
            opacity: 0,
            y: 10,
            duration: 0.3,
            ease: "power2.out",
          },
          "-=0.1"
        )
        .from(
          ".review-row",
          {
            opacity: 0,
            y: 16,
            scale: 0.985,
            duration: 0.4,
            stagger: 0.06,
            ease: "power3.out",
          },
          "-=0.05"
        )
        .from(
          ".alternative-card",
          {
            opacity: 0,
            y: 14,
            duration: 0.4,
            ease: "power3.out",
          },
          "-=0.05"
        )
        .from(
          ".weekly-stats",
          {
            opacity: 0,
            x: 12,
            duration: 0.4,
            ease: "power3.out",
          },
          "<"
        );
    }, rootRef);

    return () => ctx.revert();
  }, [rootRef, reducedMotion]);
}
```

**Point important :** cette timeline illustre l'orchestration centrale. Les barres de progression, badges, avatars et compteurs doivent conserver leurs animations locales dans leurs propres composants. Il faut également initialiser correctement les états visuels avant le premier affichage afin d'éviter un flash de contenu.

### **17.5. Gestion des animations locales**

Chaque composant doit être responsable de son propre mouvement.

Exemple :

- `ReviewRow` : apparition, survol, sortie.
- `ProofProgress` : remplissage de la barre.
- `LateBadge` : apparition du badge.
- `AlternativeCard` : apparition, validation, refus.
- `WeeklyStats` : animation des compteurs.

Éviter de créer une seule timeline géante qui contrôle tous les composants.

# **18. Gestion des performances et synchronisation React**

Cette section est essentielle pour éviter les animations qui se bloquent ou se rejouent inutilement.

### **18.1. Règles d'optimisation**

| Sujet              | Règle d'implémentation                                              |
| ------------------ | ------------------------------------------------------------------- |
| Propriétés animées | Privilégier `transform` et `opacity`                                |
| Dimensions         | Limiter les animations de `height` aux suppressions et déploiements |
| Couleurs           | Utiliser des transitions courtes                                    |
| Re-renders         | Ne pas provoquer de rendu React à chaque frame GSAP                 |
| Timelines          | Nettoyer les timelines lors du démontage                            |
| Refs               | Utiliser des refs pour cibler les éléments animés                   |
| Listes             | Utiliser des clés React stables                                     |
| Flip               | Capturer les positions avant toute modification du DOM              |
| Requêtes           | Déclencher les requêtes sans attendre les animations                |
| Erreurs            | Prévoir un rollback des états optimistes                            |
| Scroll             | Éviter de manipuler directement le scroll sans nécessité            |

### **18.2. Gestion des interruptions**

Cas à prendre en compte :

- L'utilisateur change d'onglet pendant une animation.
- L'utilisateur clique deux fois sur Revoir.
- Une réponse API arrive pendant un filtrage.
- Une ligne disparaît pendant une réorganisation.
- Le composant est démonté avant la fin d'une timeline.
- Le mode reduced-motion change pendant l'utilisation.

Dans chaque cas :

1. Annuler les animations devenues obsolètes.
2. Nettoyer les références.
3. Restaurer un état visuel cohérent.
4. Ne pas annuler une requête métier uniquement parce qu'une animation est interrompue.

### **18.3. Prévention des doubles actions**

Pour les boutons Accepter, Refuser et Revoir :

- Empêcher les soumissions répétées.
- Utiliser un état `isPending` par action.
- Ne désactiver que le contrôle concerné.
- Conserver les autres interactions disponibles.
- Ne jamais désactiver toute la page pendant une requête.

# **19. Tableau récapitulatif des durées**

Ce tableau sert de référence pour harmoniser toutes les animations de l'écran.

| Type d'animation        | Durée recommandée | Easing          |
| ----------------------- | ----------------- | --------------- |
| Micro-interaction       | 150 ms            | `power2.out`    |
| Hover                   | 180 ms            | `power2.out`    |
| Focus                   | 180 ms            | `power2.out`    |
| Changement de couleur   | 180 ms            | `power2.out`    |
| Apparition d'élément    | 250 ms            | `power2.out`    |
| Apparition de carte     | 350–400 ms        | `power3.out`    |
| Badge                   | 250–300 ms        | `back.out(1.2)` |
| Avatar                  | 250–300 ms        | `back.out(1.3)` |
| Remplissage de preuve   | 400–500 ms        | `power3.out`    |
| Indicateur d'onglet     | 350 ms            | `power3.inOut`  |
| Compteur                | 500 ms            | `power2.out`    |
| Ouverture du formulaire | 300 ms            | `power3.out`    |
| Disparition d'une ligne | 250 ms            | `power2.in`     |
| Réorganisation Flip     | 400 ms            | `power3.inOut`  |
| Toast entrée            | 250 ms            | `power3.out`    |
| Toast sortie            | 200 ms            | `power2.in`     |
| État vide               | 300–350 ms        | `power3.out`    |
| Transition d'écran      | 250–350 ms        | `power3.out`    |

# **20. Checklist de validation avant livraison**

Cette checklist permet de vérifier que l'implémentation respecte le comportement attendu.

**Validation Motion — Écran 13**

0/31

**Entrée et navigation**

La page possède une entrée orchestrée cohérente.

La sidebar et la barre supérieure apparaissent correctement.

Le titre et le compteur sont animés.

L'indicateur des onglets glisse correctement.

Les onglets ne rejouent pas inutilement leurs animations.

**File de revue**

Les quatre lignes apparaissent avec un stagger léger.

Le survol est discret et réversible.

Les barres de preuves affichent les bonnes valeurs.

Le badge En retard utilise exclusivement l'ambre.

Le badge v2 apparaît uniquement sur la deuxième soumission.

Chaque ligne respecte prefers-reduced-motion.

Le bouton Revoir déclenche immédiatement la navigation.

**Alternatives proposées**

La carte apparaît progressivement.

Accepter déclenche la requête immédiatement.

Refuser ouvre le formulaire de motif.

Le motif est obligatoire.

Les erreurs API conservent la carte.

Les suppressions utilisent GSAP Flip.

La liste se réorganise sans saut visuel.

**Statistiques et états**

Les trois compteurs s'animent correctement.

Les compteurs suivent les données réelles.

Le retrait d'une ligne actualise les statistiques.

Les squelettes respectent la disposition finale.

L'état Rien à revoir est correctement géré.

L'état Aucun résultat est distinct de la file vide.

**Qualité et performances**

Les toasts apparaissent et disparaissent correctement.

Les animations ne bloquent aucune requête.

Les doubles actions sont empêchées.

Les timelines sont nettoyées au démontage.

Le responsive est correctement adapté.

Toutes les animations respectent prefers-reduced-motion.

Réinitialiser

# **21. Résultat attendu**

L'écran 13 doit donner une impression de fluidité et de précision, sans devenir une interface démonstrative où chaque élément bouge constamment.

Les priorités d'implémentation sont les suivantes :

| Priorité | Élément                               | Importance                         |
| -------- | ------------------------------------- | ---------------------------------- |
| P1       | Entrée orchestrée de la page          | Essentielle                        |
| P1       | Animation des quatre lignes           | Essentielle                        |
| P1       | Remplissage des preuves               | Essentielle                        |
| P1       | Transition vers l'écran de revue      | Essentielle                        |
| P1       | Acceptation et refus des alternatives | Essentielle                        |
| P1       | Réorganisation GSAP Flip              | Essentielle                        |
| P1       | Synchronisation avec les requêtes API | Essentielle                        |
| P2       | Compteurs animés                      | Importante                         |
| P2       | Squelettes de chargement              | Importante                         |
| P2       | États vides et notifications          | Importante                         |
| P2       | Reduced motion                        | Indispensable pour l'accessibilité |
| P3       | Micro-interactions des icônes         | Finition                           |
| P3       | Animations secondaires des avatars    | Finition                           |

**Direction artistique finale :** SOON LEDGER doit communiquer la rigueur, la responsabilité et la maîtrise opérationnelle. Le mouvement accompagne le travail du Manager, rend les décisions compréhensibles et confirme chaque changement d'état. Il ne doit jamais donner l'impression que le logiciel ralentit le travail.

La règle centrale de cet écran est simple : **l'action est immédiate, le mouvement vient confirmer l'action.**
