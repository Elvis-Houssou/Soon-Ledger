# **Spécification MOTION — Maquette 12 : Projets**



Spécification technique

React + GSAP



**Projet :** SOON LEDGER\
**Écran :** 12 — Projets\
**Viewport de référence :** 1536 × 1024 px\
**Mode :** Light mode\
**Moteur d'animation :** GSAP 3\
**Architecture :** React + GSAP Context + Flip + éventuellement ScrollTrigger pour les éléments dépendant du défilement.

## **1. Principes généraux du système MOTION**

L'objectif est de donner à SOON LEDGER une interface vivante, fluide et professionnelle, sans animations décoratives excessives.

Les animations doivent transmettre trois choses :

- **Hiérarchie :** guider naturellement le regard vers les informations importantes.
- **Réactivité :** confirmer immédiatement chaque interaction.
- **Continuité :** éviter les changements brusques d'état, notamment lors du filtrage, de l'ouverture du panneau et de la création d'un projet.

### **1.1. Règles globales**

| Propriété                  | Spécification                              |
| -------------------------- | ------------------------------------------ |
| Durée minimale             | 150 ms                                     |
| Durée maximale             | 600 ms                                     |
| Easing principal           | `power2.out`                               |
| Easing secondaire          | `power3.out`                               |
| Easing d'entrée            | `power2.out` ou `power3.out`               |
| Easing de sortie           | `power2.in`                                |
| Easing de déplacement      | `power3.inOut`                             |
| Easing spring              | `back.out(1.3)` avec modération            |
| Stagger                    | 35 à 80 ms                                 |
| Transformation privilégiée | opacity, translate, scale                  |
| Ombres                     | Animation légère de box-shadow             |
| Interactivité              | Toujours disponible pendant les animations |

### **1.2. Tokens MOTION**

À centraliser dans un fichier `motion.config.ts`.

| Token           | Valeur | Utilisation              |
| --------------- | ------ | ------------------------ |
| `instant`       | 150 ms | Micro-interactions       |
| `fast`          | 200 ms | Boutons, badges, champs  |
| `normal`        | 300 ms | Transitions courantes    |
| `smooth`        | 400 ms | Cartes et panneaux       |
| `emphasis`      | 500 ms | Ouvertures et fermetures |
| `reveal`        | 600 ms | Apparition de sections   |
| `staggerFast`   | 35 ms  | Petits éléments          |
| `staggerNormal` | 55 ms  | Cartes                   |
| `staggerSlow`   | 75 ms  | Apparition orchestrée    |

**Règle importante :** aucune animation ne doit être une condition préalable à une action utilisateur. Une animation peut continuer en arrière-plan pendant que l'utilisateur interagit avec l'interface.

# **2. Séquence d'entrée orchestrée de la page**

La page doit apparaître progressivement, avec une hiérarchie visuelle claire.

L'entrée est organisée en cinq groupes :

1. Structure générale et sidebar.
2. En-tête et informations de page.
3. Barre d'outils et navigation des filtres.
4. Grille des projets.
5. Apparition des données et indicateurs.

### **Tableau des animations**

| Élément                | Déclencheur          | Animation (départ → arrivée)                                      | Durée et easing       | Délai / enchaînement      |
| ---------------------- | -------------------- | ----------------------------------------------------------------- | --------------------- | ------------------------- |
| Conteneur principal    | Montage de la page   | Opacity 0, y 8 → opacity 1, y 0                                   | 300 ms, power2.out    | 0 ms                      |
| Sidebar                | Montage de la page   | Opacity 0, x -12 → opacity 1, x 0                                 | 350 ms, power3.out    | 0 ms                      |
| Logo SOON LEDGER       | Sidebar prête        | Opacity 0, y -6, scale 0.97 → valeurs normales                    | 300 ms, power2.out    | 70 ms                     |
| Menu sidebar           | Logo affiché         | Opacity 0, x -8 → opacity 1, x 0                                  | 250 ms, power2.out    | Stagger 35 ms             |
| Élément Projets actif  | Apparition du menu   | Fond transparent → bleu #2563EB ; indicateur latéral scaleY 0 → 1 | 300 ms, power2.out    | Avec le menu              |
| Barre supérieure       | Montage de la page   | Opacity 0, y -8 → opacity 1, y 0                                  | 300 ms, power2.out    | 50 ms                     |
| Avatar et utilisateur  | Barre supérieure     | Scale 0.85, opacity 0 → scale 1, opacity 1                        | 250 ms, back.out(1.3) | 100 ms                    |
| Titre Projets          | Contenu prêt         | Opacity 0, y 12 → opacity 1, y 0                                  | 350 ms, power3.out    | 100 ms                    |
| Compteur 5             | Titre visible        | Scale 0.75, opacity 0 → scale 1, opacity 1                        | 250 ms, back.out(1.2) | 140 ms                    |
| Description            | Titre visible        | Opacity 0, y 8 → opacity 1, y 0                                   | 250 ms, power2.out    | 170 ms                    |
| Onglets                | Description visible  | Opacity 0, y 8 → opacity 1, y 0                                   | 250 ms, power2.out    | 220 ms                    |
| Recherche              | Onglets visibles     | Opacity 0, x 10 → opacity 1, x 0                                  | 250 ms, power2.out    | 250 ms                    |
| Nouveau projet         | Recherche visible    | Opacity 0, scale 0.96 → opacity 1, scale 1                        | 250 ms, power2.out    | 280 ms                    |
| Cartes projet          | Barre d'outils prête | Opacity 0, y 20, scale 0.98 → opacity 1, y 0, scale 1             | 400 ms, power3.out    | Stagger 55 ms             |
| Données des cartes     | Carte visible        | Opacity 0 → opacity 1                                             | 250 ms, power2.out    | 80 ms après chaque carte  |
| Anneaux de progression | Données prêtes       | Stroke offset 100 % → valeur calculée                             | 500 ms, power2.out    | 100 ms après chaque carte |

**Résultat attendu :** une entrée fluide et structurée, sans effet spectaculaire. L'utilisateur peut immédiatement utiliser la recherche, les onglets et les boutons.

### **Réduction des animations**

Avec `prefers-reduced-motion: reduce` :

- Sidebar : apparition immédiate, sans translation.
- Menu : apparition immédiate.
- En-tête : apparition immédiate.
- Compteur : valeur affichée directement, sans scale.
- Cartes : apparition immédiate, sans stagger.
- Anneaux : pourcentage et progression affichés directement.

# **3. En-tête et compteur**

L'en-tête comporte :

- Le titre « Projets ».
- Le compteur « 5 ».
- Le texte descriptif.

| Élément                | Déclencheur                         | Animation (départ → arrivée)                                 | Durée et easing       | Délai / enchaînement       |
| ---------------------- | ----------------------------------- | ------------------------------------------------------------ | --------------------- | -------------------------- |
| Titre                  | Entrée de page                      | y 12, opacity 0 → y 0, opacity 1                             | 350 ms, power3.out    | Après le conteneur         |
| Compteur               | Entrée de page                      | scale 0.8, opacity 0 → scale 1, opacity 1                    | 250 ms, back.out(1.2) | +40 ms                     |
| Changement du compteur | Création ou suppression d'un projet | Ancienne valeur → nouvelle valeur, avec transition numérique | 300 ms, power2.out    | À la réception des données |
| Description            | Entrée de page                      | y 8, opacity 0 → y 0, opacity 1                              | 250 ms, power2.out    | +70 ms                     |

**Reduced motion :** affichage immédiat du titre, du compteur et de sa nouvelle valeur.

# **4. Navigation des onglets**

Les onglets sont :

- Actifs
- En pause
- Terminés
- Tous

L'indicateur bleu doit glisser horizontalement sous l'onglet sélectionné. Il ne doit jamais disparaître pour réapparaître brutalement.

| Élément              | Déclencheur           | Animation (départ → arrivée)                                                | Durée et easing      | Délai / enchaînement |
| -------------------- | --------------------- | --------------------------------------------------------------------------- | -------------------- | -------------------- |
| Onglet au survol     | Mouse enter           | Fond transparent → fond #EFF6FF                                             | 150 ms, power2.out   | Immédiat             |
| Texte de l'onglet    | Mouse enter           | Couleur secondaire → bleu #2563EB                                           | 150 ms, power2.out   | Simultané            |
| Indicateur glissant  | Changement d'onglet   | Position X et largeur précédentes → position X et largeur de l'onglet cible | 350 ms, power3.inOut | Immédiat             |
| Onglet actif         | Clic                  | Texte secondaire → texte bleu foncé                                         | 200 ms, power2.out   | Immédiat             |
| Compteur de l'onglet | Changement de données | Scale 0.9 → scale 1                                                         | 200 ms, power2.out   | Après mise à jour    |
| Fond actif           | Changement d'onglet   | Fond neutre → fond bleu très clair                                          | 200 ms, power2.out   | Simultané            |

L'indicateur doit utiliser les dimensions réelles de l'onglet sélectionné, calculées avec `getBoundingClientRect()` ou une référence React.

**Reduced motion :** indicateur positionné directement sous l'onglet actif, sans déplacement animé.

# **5. Recherche et bouton Nouveau projet**

### **5.1. Barre de recherche**

| Élément            | Déclencheur               | Animation (départ → arrivée)                          | Durée et easing      | Délai / enchaînement      |
| ------------------ | ------------------------- | ----------------------------------------------------- | -------------------- | ------------------------- |
| Champ de recherche | Focus                     | Bordure #E2E8F0 → #2563EB                             | 180 ms, power2.out   | Immédiat                  |
| Anneau de focus    | Focus                     | Box-shadow 0 0 0 0 → 0 0 0 3px rgba(37,99,235,0.12)   | 200 ms, power2.out   | Simultané                 |
| Icône recherche    | Focus                     | Couleur secondaire → bleu                             | 150 ms, power2.out   | Simultané                 |
| Texte saisi        | Saisie                    | Valeur actualisée sans animation de déplacement       | Immédiat             | Aucun                     |
| Icône effacer      | Première saisie           | Opacity 0, scale 0.8 → opacity 1, scale 1             | 150 ms, power2.out   | Immédiat                  |
| Effacement         | Clic                      | Icône scale 1 → 0.8, opacity 1 → 0                    | 150 ms, power2.in    | Immédiat                  |
| Résultats          | Modification de recherche | Anciennes cartes remplacées par les résultats filtrés | 300 ms, power3.inOut | Dès réception du résultat |

La recherche doit utiliser un debounce fonctionnel de 200 à 250 ms si nécessaire. Le debounce ne doit pas bloquer l'affichage de la saisie.

**Reduced motion :** aucun effet de focus animé, bordure et résultats actualisés directement.

### **5.2. Bouton Nouveau projet**

| Élément    | Déclencheur    | Animation (départ → arrivée)               | Durée et easing       | Délai / enchaînement |
| ---------- | -------------- | ------------------------------------------ | --------------------- | -------------------- |
| Bouton     | Entrée de page | Opacity 0, scale 0.96 → opacity 1, scale 1 | 250 ms, power2.out    | Séquence d'entrée    |
| Bouton     | Mouse enter    | Fond #2563EB → #1D4ED8                     | 150 ms, power2.out    | Immédiat             |
| Bouton     | Mouse enter    | TranslateY 0 → -1 px                       | 150 ms, power2.out    | Simultané            |
| Bouton     | Mouse leave    | Fond survolé → fond initial                | 150 ms, power2.out    | Immédiat             |
| Icône plus | Mouse enter    | Rotation 0° → 90°                          | 200 ms, power2.out    | Simultané            |
| Bouton     | Mouse down     | Scale 1 → 0.97                             | 100 ms, power2.out    | Immédiat             |
| Bouton     | Mouse up       | Scale 0.97 → 1                             | 150 ms, back.out(1.3) | Immédiat             |
| Bouton     | Clic           | Ouverture du panneau Nouveau projet        | 450 ms, power3.out    | Immédiat             |

**Reduced motion :** suppression du déplacement, de la rotation et du scale. Le changement de couleur reste instantané.

# **6. Cartes projet**

Les cinq cartes sont :

1. SOON TRADE.
2. Métis.
3. Reporting mensuel.
4. Site vitrine Émetis.
5. Migration des serveurs.

Chaque carte est une unité indépendante.

### **6.1. Apparition des cartes**

| Élément                      | Déclencheur         | Animation (départ → arrivée)                          | Durée et easing    | Délai / enchaînement |
| ---------------------------- | ------------------- | ----------------------------------------------------- | ------------------ | -------------------- |
| Carte SOON TRADE             | Entrée de la grille | y 20, opacity 0, scale 0.98 → y 0, opacity 1, scale 1 | 400 ms, power3.out | 0 ms                 |
| Carte Métis                  | Entrée de la grille | y 20, opacity 0, scale 0.98 → valeurs normales        | 400 ms, power3.out | 55 ms                |
| Carte Reporting mensuel      | Entrée de la grille | y 20, opacity 0, scale 0.98 → valeurs normales        | 400 ms, power3.out | 110 ms               |
| Carte Site vitrine Émetis    | Entrée de la grille | y 20, opacity 0, scale 0.98 → valeurs normales        | 400 ms, power3.out | 165 ms               |
| Carte Migration des serveurs | Entrée de la grille | y 20, opacity 0, scale 0.98 → valeurs normales        | 400 ms, power3.out | 220 ms               |

### **6.2. Contenu des cartes**

| Élément           | Déclencheur           | Animation (départ → arrivée)    | Durée et easing    | Délai / enchaînement |
| ----------------- | --------------------- | ------------------------------- | ------------------ | -------------------- |
| Nom du projet     | Carte visible         | Opacity 0, y 6 → opacity 1, y 0 | 200 ms, power2.out | +50 ms               |
| Description       | Nom visible           | Opacity 0, y 5 → opacity 1, y 0 | 200 ms, power2.out | +30 ms               |
| Responsable       | Description visible   | Opacity 0 → opacity 1           | 200 ms, power2.out | +40 ms               |
| Statistiques      | Responsable visible   | Opacity 0, y 5 → opacity 1, y 0 | 250 ms, power2.out | +60 ms               |
| Échéance          | Statistiques visibles | Opacity 0 → opacity 1           | 200 ms, power2.out | +30 ms               |
| Menu trois points | Carte visible         | Opacity 0 → opacity 1           | 200 ms, power2.out | +80 ms               |

**Reduced motion :** les cartes et leurs contenus apparaissent immédiatement, sans cascade.

# **7. Badges de statut**

Trois statuts sont disponibles :

| Statut   | Couleur | Fond    |
| -------- | ------- | ------- |
| Actif    | #2563EB | #DBEAFE |
| En pause | #B45309 | #FEF3C7 |
| Terminé  | #15803D | #DCFCE7 |

### **Animations**

| Élément              | Déclencheur | Animation (départ → arrivée)                    | Durée et easing       | Délai / enchaînement         |
| -------------------- | ----------- | ----------------------------------------------- | --------------------- | ---------------------------- |
| Badge                | Apparition  | Opacity 0, scale 0.92 → opacity 1, scale 1      | 200 ms, power2.out    | Après apparition de la carte |
| Point indicateur     | Apparition  | Scale 0 → scale 1                               | 200 ms, back.out(1.3) | 40 ms après le badge         |
| Changement de statut | Mise à jour | Couleur et fond précédents → nouvelles couleurs | 250 ms, power2.out    | Immédiat                     |
| Badge au survol      | Mouse enter | Légère variation de luminosité                  | 150 ms, power2.out    | Immédiat                     |

**Reduced motion :** apparition directe et changement instantané de couleur.

# **8. Responsable et pile d'avatars**

Les avatars représentent le responsable et les membres du projet.

### **8.1. Avatar du responsable**

| Élément            | Déclencheur            | Animation (départ → arrivée)              | Durée et easing       | Délai / enchaînement |
| ------------------ | ---------------------- | ----------------------------------------- | --------------------- | -------------------- |
| Avatar responsable | Apparition de la carte | Scale 0.8, opacity 0 → scale 1, opacity 1 | 250 ms, back.out(1.2) | 80 ms après la carte |
| Avatar au survol   | Mouse enter            | Scale 1 → 1.08                            | 180 ms, power2.out    | Immédiat             |
| Avatar au départ   | Mouse leave            | Scale 1.08 → 1                            | 180 ms, power2.out    | Immédiat             |

### **8.2. Pile d'avatars des membres**

| Élément          | Déclencheur | Animation (départ → arrivée)                          | Durée et easing       | Délai / enchaînement |
| ---------------- | ----------- | ----------------------------------------------------- | --------------------- | -------------------- |
| Premier avatar   | Apparition  | x 8, opacity 0 → x 0, opacity 1                       | 200 ms, power2.out    | 0 ms                 |
| Deuxième avatar  | Apparition  | x 8, opacity 0 → x 0, opacity 1                       | 200 ms, power2.out    | 40 ms                |
| Troisième avatar | Apparition  | x 8, opacity 0 → x 0, opacity 1                       | 200 ms, power2.out    | 80 ms                |
| Indicateur +2    | Apparition  | Scale 0.8, opacity 0 → scale 1, opacity 1             | 200 ms, back.out(1.2) | 120 ms               |
| Avatar au survol | Mouse enter | L'avatar se soulève de -3 px et passe au premier plan | 180 ms, power2.out    | Immédiat             |
| Avatar au départ | Mouse leave | Retour à la position initiale                         | 180 ms, power2.out    | Immédiat             |

**Reduced motion :** affichage direct de tous les avatars, sans translation ni scale.

# **9. Anneau de progression**

L'anneau est un élément visuel important. Il représente le taux de tâches validées.

Exemple : 18 tâches validées sur 26.

\\[ \text{Progression} = \frac{18}{26}\times100 \approx 69,23\\% \\]

Le pourcentage affiché est arrondi à 69 %.

### **Animations**

| Élément               | Déclencheur       | Animation (départ → arrivée)                                   | Durée et easing    | Délai / enchaînement     |
| --------------------- | ----------------- | -------------------------------------------------------------- | ------------------ | ------------------------ |
| Cercle de fond        | Apparition        | Opacity 0 → opacity 1                                          | 200 ms, power2.out | Après carte              |
| Cercle de progression | Apparition        | strokeDashoffset = circonférence → offset correspondant à 69 % | 500 ms, power2.out | 100 ms après carte       |
| Pourcentage central   | Progression       | Valeur 0 → 69 avec interpolation numérique                     | 500 ms, power2.out | Simultanément à l'anneau |
| Texte tâches validées | Progression       | Opacity 0 → opacity 1                                          | 250 ms, power2.out | 150 ms après démarrage   |
| Barre horizontale     | Progression       | Width 0 % → 69 %                                               | 500 ms, power2.out | Simultanément            |
| Mise à jour           | Données modifiées | Ancienne progression → nouvelle progression                    | 350 ms, power2.out | Immédiat après réception |

Pour le cercle SVG, utiliser `strokeDasharray` et `strokeDashoffset`.

**Reduced motion :** le cercle est directement positionné à la valeur finale et le pourcentage est immédiatement affiché.

# **10. Statistiques : retards, blocages et échéances**

Trois informations doivent être lisibles rapidement.

- Retards : ambre.
- Tâches bloquées : neutre.
- Prochaine échéance : texte secondaire.

### **Animations**

| Élément                | Déclencheur               | Animation (départ → arrivée)    | Durée et easing    | Délai / enchaînement |
| ---------------------- | ------------------------- | ------------------------------- | ------------------ | -------------------- |
| Badge 3 en retard      | Apparition                | Opacity 0, y 5 → opacity 1, y 0 | 200 ms, power2.out | Après progression    |
| Nombre de retards      | Apparition                | Valeur 0 → 3                    | 300 ms, power2.out | Simultanément        |
| Badge 2 bloquées       | Apparition                | Opacity 0, y 5 → opacity 1, y 0 | 200 ms, power2.out | +40 ms               |
| Nombre de blocages     | Apparition                | Valeur 0 → 2                    | 300 ms, power2.out | Simultanément        |
| Échéance               | Apparition                | Opacity 0 → opacity 1           | 250 ms, power2.out | +60 ms               |
| Icône calendrier       | Mouse enter sur échéance  | Couleur secondaire → bleu       | 150 ms, power2.out | Immédiat             |
| Changement des retards | Actualisation des données | Ancien nombre → nouveau nombre  | 300 ms, power2.out | Immédiat             |

**Reduced motion :** nombres et informations affichés directement, sans interpolation.

# **11. Survol d'une carte projet**

Le survol doit donner l'impression que la carte est interactive et qu'elle peut être ouverte.

Une seule carte est considérée comme survolée à la fois.

### **Animations**

| Élément               | Déclencheur | Animation (départ → arrivée)              | Durée et easing    | Délai / enchaînement |
| --------------------- | ----------- | ----------------------------------------- | ------------------ | -------------------- |
| Carte                 | Mouse enter | translateY 0 → -4 px                      | 250 ms, power2.out | Immédiat             |
| Carte                 | Mouse enter | Border #E2E8F0 → #2563EB                  | 250 ms, power2.out | Simultané            |
| Carte                 | Mouse enter | Ombre légère → ombre légèrement renforcée | 250 ms, power2.out | Simultané            |
| Icône menu            | Mouse enter | Opacity 0.7 → 1                           | 150 ms, power2.out | Simultané            |
| Lien Ouvrir le projet | Mouse enter | Opacity 0, y 5 → opacity 1, y 0           | 200 ms, power2.out | 80 ms après          |
| Flèche du lien        | Mouse enter | translateX 0 → 4 px                       | 180 ms, power2.out | Simultané            |
| Carte                 | Mouse leave | translateY -4 → 0                         | 250 ms, power2.out | Immédiat             |
| Bordure               | Mouse leave | Bleu → #E2E8F0                            | 250 ms, power2.out | Simultané            |
| Ombre                 | Mouse leave | Ombre renforcée → ombre initiale          | 250 ms, power2.out | Simultané            |
| Lien                  | Mouse leave | Opacity 1, y 0 → opacity 0, y 5           | 150 ms, power2.in  | Immédiat             |

**Reduced motion :** pas de déplacement ni de variation d'ombre. La bordure peut changer instantanément et le lien reste accessible au clic.

# **12. Panneau latéral Nouveau projet**

Le panneau fait 560 px de largeur sur le viewport de référence.

Il s'ouvre depuis la droite et se superpose à la grille existante.

C'est une interaction majeure de cette page.

## **12.1. Ouverture du panneau**

| Élément              | Déclencheur         | Animation (départ → arrivée)             | Durée et easing       | Délai / enchaînement |
| -------------------- | ------------------- | ---------------------------------------- | --------------------- | -------------------- |
| Overlay              | Clic Nouveau projet | Opacity 0 → opacity 1                    | 300 ms, power2.out    | 0 ms                 |
| Grille derrière      | Ouverture           | Luminosité normale → légèrement atténuée | 250 ms, power2.out    | 0 ms                 |
| Panneau              | Ouverture           | x 100 %, opacity 0 → x 0, opacity 1      | 450 ms, power3.out    | 0 ms                 |
| Ombre du panneau     | Ouverture           | Ombre 0 → ombre latérale légère          | 350 ms, power2.out    | Simultanément        |
| Titre Nouveau projet | Panneau visible     | Opacity 0, x 8 → opacity 1, x 0          | 250 ms, power2.out    | 120 ms               |
| Description          | Titre visible       | Opacity 0, y 6 → opacity 1, y 0          | 250 ms, power2.out    | 150 ms               |
| Icône fermeture      | Panneau visible     | Scale 0.85 → scale 1                     | 200 ms, back.out(1.2) | 100 ms               |

L'ouverture du panneau ne doit pas détruire ou remonter la grille. Le contenu derrière doit conserver son état et sa position.

## **12.2. Fermeture du panneau**

| Élément | Déclencheur   | Animation (départ → arrivée)       | Durée et easing    | Délai / enchaînement |
| ------- | ------------- | ---------------------------------- | ------------------ | -------------------- |
| Champs  | Fermeture     | Opacity 1 → 0                      | 150 ms, power2.in  | 0 ms                 |
| Panneau | Fermeture     | x 0 → x 100 %                      | 350 ms, power2.in  | 0 ms                 |
| Overlay | Fermeture     | Opacity 1 → 0                      | 250 ms, power2.in  | Simultanément        |
| Grille  | Fermeture     | Opacité atténuée → opacité normale | 250 ms, power2.out | Simultanément        |
| Panneau | Fin animation | Démonter le panneau                | Immédiat           | Après fermeture      |

La fermeture est déclenchée par :

- Le bouton X.
- Le bouton Annuler.
- Le clic sur l'overlay.
- La touche Escape.

Si le formulaire contient des modifications non enregistrées, une confirmation doit être demandée avant fermeture.

**Reduced motion :** panneau affiché ou retiré immédiatement ; overlay appliqué ou supprimé directement.

# **13. Animation des champs du formulaire**

Les champs sont présentés dans cet ordre :

1. Nom du projet.
2. Description.
3. Responsable.
4. Membres.
5. Date de début.
6. Date de fin prévue.
7. Statut.

### **Apparition des champs**

| Élément       | Déclencheur         | Animation (départ → arrivée)    | Durée et easing    | Délai / enchaînement |
| ------------- | ------------------- | ------------------------------- | ------------------ | -------------------- |
| Nom du projet | Panneau ouvert      | Opacity 0, y 8 → opacity 1, y 0 | 250 ms, power2.out | 100 ms               |
| Description   | Nom visible         | Opacity 0, y 8 → opacity 1, y 0 | 250 ms, power2.out | +45 ms               |
| Responsable   | Description visible | Opacity 0, y 8 → opacity 1, y 0 | 250 ms, power2.out | +45 ms               |
| Membres       | Responsable visible | Opacity 0, y 8 → opacity 1, y 0 | 250 ms, power2.out | +45 ms               |
| Dates         | Membres visibles    | Opacity 0, y 8 → opacity 1, y 0 | 250 ms, power2.out | +45 ms               |
| Statut        | Dates visibles      | Opacity 0, y 8 → opacity 1, y 0 | 250 ms, power2.out | +45 ms               |

### **Interactions des champs**

| Élément              | Déclencheur | Animation (départ → arrivée)                              | Durée et easing    | Délai / enchaînement |
| -------------------- | ----------- | --------------------------------------------------------- | ------------------ | -------------------- |
| Champ texte          | Focus       | Bordure grise → bordure bleue                             | 180 ms, power2.out | Immédiat             |
| Champ texte          | Focus       | Ombre 0 → halo bleu léger                                 | 180 ms, power2.out | Simultané            |
| Champ texte          | Blur        | Halo bleu → aucune ombre                                  | 150 ms, power2.out | Immédiat             |
| Placeholder          | Saisie      | Opacity 1 → 0                                             | 150 ms, power2.out | Immédiat             |
| Compteur description | Saisie      | Nombre précédent → nombre actuel                          | 150 ms, power2.out | Immédiat             |
| Champ invalide       | Validation  | Bordure neutre → bordure ambre ou état d'erreur approprié | 200 ms, power2.out | Immédiat             |
| Message d'erreur     | Validation  | Opacity 0, y -4 → opacity 1, y 0                          | 200 ms, power2.out | Après le champ       |

Pour les erreurs de validation, conserver un système visuel cohérent. Le rouge est exclu du langage visuel courant de la maquette ; les erreurs peuvent utiliser une teinte ambre foncée et un texte explicite.

**Reduced motion :** aucune translation, scale ou halo animé ; les changements de bordure et messages restent immédiats.

# **14. Sélecteur de responsable**

Le sélecteur affiche un avatar, le nom du responsable et une flèche.

| Élément            | Déclencheur | Animation (départ → arrivée)                          | Durée et easing    | Délai / enchaînement |
| ------------------ | ----------- | ----------------------------------------------------- | ------------------ | -------------------- |
| Sélecteur          | Mouse enter | Bordure neutre → bordure bleue légère                 | 150 ms, power2.out | Immédiat             |
| Flèche             | Ouverture   | Rotation 0° → 180°                                    | 200 ms, power2.out | Immédiat             |
| Liste déroulante   | Ouverture   | Opacity 0, y -6, scale 0.98 → opacity 1, y 0, scale 1 | 200 ms, power2.out | Immédiat             |
| Options            | Ouverture   | Opacity 0 → opacity 1                                 | 180 ms, power2.out | Stagger 30 ms        |
| Avatar option      | Mouse enter | Fond neutre → fond bleu très clair                    | 150 ms, power2.out | Immédiat             |
| Sélection          | Clic        | Fond actif + apparition d'une coche                   | 180 ms, power2.out | Immédiat             |
| Fermeture liste    | Sélection   | Opacity 1 → 0, y 0 → -4                               | 150 ms, power2.in  | Après sélection      |
| Avatar sélectionné | Mise à jour | Ancien avatar → nouvel avatar avec crossfade          | 200 ms, power2.out | Simultanément        |

**Reduced motion :** liste affichée directement et options sans cascade.

# **15. Sélection multiple des membres**

C'est un composant particulièrement important. Les membres sélectionnés apparaissent sous forme de puces contenant un avatar, un nom et une icône de suppression.

### **15.1. Ouverture de la liste**

| Élément           | Déclencheur           | Animation (départ → arrivée)     | Durée et easing       | Délai / enchaînement |
| ----------------- | --------------------- | -------------------------------- | --------------------- | -------------------- |
| Liste des membres | Clic sur le sélecteur | Opacity 0, y -6 → opacity 1, y 0 | 200 ms, power2.out    | Immédiat             |
| Options           | Apparition            | Opacity 0, x -4 → opacity 1, x 0 | 180 ms, power2.out    | Stagger 30 ms        |
| Avatar            | Apparition option     | Scale 0.85 → scale 1             | 180 ms, back.out(1.2) | Avec l'option        |

### **15.2. Ajout d'un membre**

| Élément             | Déclencheur           | Animation (départ → arrivée)                        | Durée et easing       | Délai / enchaînement |
| ------------------- | --------------------- | --------------------------------------------------- | --------------------- | -------------------- |
| Nouvelle puce       | Sélection d'un membre | Scale 0.8, opacity 0, y 5 → scale 1, opacity 1, y 0 | 250 ms, back.out(1.2) | Immédiat             |
| Avatar dans la puce | Apparition            | Scale 0.8 → scale 1                                 | 180 ms, back.out(1.2) | Simultanément        |
| Nom                 | Apparition            | Opacity 0 → opacity 1                               | 150 ms, power2.out    | +30 ms               |
| Icône suppression   | Apparition            | Opacity 0 → opacity 1                               | 150 ms, power2.out    | +50 ms               |
| Option de la liste  | Sélection             | Fond neutre → fond bleu clair                       | 180 ms, power2.out    | Immédiat             |

### **15.3. Suppression d'un membre**

| Élément            | Déclencheur      | Animation (départ → arrivée)         | Durée et easing      | Délai / enchaînement |
| ------------------ | ---------------- | ------------------------------------ | -------------------- | -------------------- |
| Icône suppression  | Mouse enter      | Couleur secondaire → bleu foncé      | 150 ms, power2.out   | Immédiat             |
| Puce               | Clic suppression | Scale 1 → 0.85, opacity 1 → 0        | 180 ms, power2.in    | Immédiat             |
| Espace de la puce  | Suppression      | Réorganisation des éléments restants | 250 ms, power3.inOut | Avec GSAP Flip       |
| Option de la liste | Suppression      | Fond sélectionné → fond neutre       | 180 ms, power2.out   | Simultanément        |

Il faut utiliser GSAP Flip pour éviter les sauts lorsque plusieurs puces sont ajoutées ou supprimées.

**Reduced motion :** apparition et suppression instantanées ; les autres puces changent directement de position.

# **16. Dates de début et de fin prévue**

Les deux champs doivent se comporter de manière cohérente.

| Élément              | Déclencheur | Animation (départ → arrivée)                         | Durée et easing       | Délai / enchaînement |
| -------------------- | ----------- | ---------------------------------------------------- | --------------------- | -------------------- |
| Champ date           | Focus       | Bordure neutre → bordure bleue                       | 180 ms, power2.out    | Immédiat             |
| Icône calendrier     | Focus       | Couleur secondaire → bleu                            | 150 ms, power2.out    | Simultané            |
| Calendrier           | Ouverture   | Opacity 0, y 8, scale 0.98 → opacity 1, y 0, scale 1 | 250 ms, power2.out    | Immédiat             |
| Mois affiché         | Navigation  | Opacity 0, x 8 → opacity 1, x 0                      | 180 ms, power2.out    | À chaque changement  |
| Jour au survol       | Mouse enter | Fond transparent → fond bleu clair                   | 120 ms, power2.out    | Immédiat             |
| Jour sélectionné     | Clic        | Scale 0.85 → scale 1, fond bleu                      | 180 ms, back.out(1.2) | Immédiat             |
| Fermeture calendrier | Sélection   | Opacity 1 → 0, y 0 → 4                               | 150 ms, power2.in     | Après sélection      |
| Date sélectionnée    | Validation  | Ancienne date → nouvelle date par crossfade          | 180 ms, power2.out    | Immédiat             |

**Reduced motion :** calendrier sans translation ni scale, jours sélectionnés sans animation.

# **17. Sélecteur de statut**

Valeur initiale : Actif.

| Élément            | Déclencheur | Animation (départ → arrivée)                | Durée et easing    | Délai / enchaînement |
| ------------------ | ----------- | ------------------------------------------- | ------------------ | -------------------- |
| Sélecteur          | Focus       | Bordure neutre → bordure bleue              | 180 ms, power2.out | Immédiat             |
| Flèche             | Ouverture   | Rotation 0° → 180°                          | 200 ms, power2.out | Immédiat             |
| Liste              | Ouverture   | Opacity 0, y -5 → opacity 1, y 0            | 200 ms, power2.out | Immédiat             |
| Option             | Mouse enter | Fond transparent → fond bleu clair          | 150 ms, power2.out | Immédiat             |
| Statut sélectionné | Clic        | Ancien badge → nouveau badge avec crossfade | 200 ms, power2.out | Immédiat             |
| Liste              | Fermeture   | Opacity 1 → 0                               | 150 ms, power2.in  | Immédiat             |

**Reduced motion :** changement direct du statut et affichage immédiat de la liste.

# **18. Pied fixe du panneau**

Le pied du panneau contient :

- Annuler.
- Créer le projet.

Il reste fixé en bas, même lorsque le contenu du formulaire défile.

| Élément        | Déclencheur       | Animation (départ → arrivée)      | Durée et easing       | Délai / enchaînement     |
| -------------- | ----------------- | --------------------------------- | --------------------- | ------------------------ |
| Pied fixe      | Ouverture panneau | Opacity 0, y 8 → opacity 1, y 0   | 250 ms, power2.out    | 200 ms                   |
| Séparateur     | Apparition        | Opacity 0 → opacity 1             | 200 ms, power2.out    | Simultanément            |
| Bouton Annuler | Mouse enter       | Fond blanc → fond gris très clair | 150 ms, power2.out    | Immédiat                 |
| Bouton Créer   | Mouse enter       | Bleu #2563EB → bleu #1D4ED8       | 150 ms, power2.out    | Immédiat                 |
| Bouton Créer   | Mouse down        | Scale 1 → 0.97                    | 100 ms, power2.out    | Immédiat                 |
| Bouton Créer   | Mouse up          | Scale 0.97 → 1                    | 150 ms, back.out(1.2) | Immédiat                 |
| Pied fixe      | Fermeture         | Opacity 1 → 0                     | 150 ms, power2.in     | Simultanément au panneau |

**Reduced motion :** pied fixe sans translation, boutons sans scale.

# **19. Envoi et création d'un projet**

Le processus de création doit être très réactif.

Il comporte quatre étapes :

1. Validation locale.
2. Envoi de la requête.
3. Confirmation du serveur.
4. Insertion du projet dans la grille.

### **19.1. Soumission**

| Élément      | Déclencheur       | Animation (départ → arrivée)                                         | Durée et easing      | Délai / enchaînement |
| ------------ | ----------------- | -------------------------------------------------------------------- | -------------------- | -------------------- |
| Bouton Créer | Soumission valide | Texte Créer le projet → indicateur de chargement                     | 200 ms, power2.out   | Immédiat             |
| Spinner      | Début requête     | Rotation continue 0° → 360°                                          | Cycle 600 ms, linear | Dès la requête       |
| Bouton       | Pendant envoi     | État normal → état loading                                           | 150 ms, power2.out   | Simultanément        |
| Formulaire   | Pendant envoi     | État normal conservé, champs protégés contre les doubles soumissions | Immédiat             | Simultanément        |

Le formulaire doit empêcher les soumissions multiples. L'état loading ne doit pas bloquer la navigation globale de l'application.

### **19.2. Succès**

| Élément          | Déclencheur              | Animation (départ → arrivée)                          | Durée et easing    | Délai / enchaînement          |
| ---------------- | ------------------------ | ----------------------------------------------------- | ------------------ | ----------------------------- |
| Spinner          | Réponse serveur positive | Rotation arrêtée, spinner → coche de validation       | 200 ms, power2.out | Immédiat                      |
| Bouton           | Succès                   | État loading → état confirmé                          | 200 ms, power2.out | Simultanément                 |
| Notification     | Succès                   | Opacity 0, y -8 → opacity 1, y 0                      | 250 ms, power2.out | Immédiat                      |
| Panneau          | Succès                   | x 0 → x 100 %                                         | 350 ms, power2.in  | Après confirmation            |
| Overlay          | Succès                   | Opacity 1 → opacity 0                                 | 250 ms, power2.in  | Simultanément                 |
| Grille           | Succès                   | Actualisation du compteur                             | 250 ms, power2.out | Après fermeture               |
| Nouvelle carte   | Insertion                | Opacity 0, y 16, scale 0.96 → opacity 1, y 0, scale 1 | 400 ms, power3.out | Immédiatement après insertion |
| Contenu de carte | Apparition               | Opacity 0 → opacity 1                                 | 250 ms, power2.out | 100 ms après carte            |
| Compteur         | Actualisation            | Ancienne valeur → nouvelle valeur                     | 250 ms, power2.out | Simultanément                 |

### **19.3. Erreurs**

Trois catégories sont à prévoir :

- Erreur de validation.
- Erreur réseau.
- Erreur serveur.

| Élément             | Déclencheur        | Animation (départ → arrivée)              | Durée et easing                  | Délai / enchaînement |
| ------------------- | ------------------ | ----------------------------------------- | -------------------------------- | -------------------- |
| Champ invalide      | Validation échouée | Bordure normale → bordure d'erreur        | 180 ms, power2.out               | Immédiat             |
| Message d'erreur    | Validation échouée | Opacity 0, y -4 → opacity 1, y 0          | 200 ms, power2.out               | Immédiat             |
| Champ invalide      | Focus              | Bordure d'erreur → bordure bleue de focus | 180 ms, power2.out               | Immédiat             |
| Notification erreur | Réponse négative   | Opacity 0, y -8 → opacity 1, y 0          | 250 ms, power2.out               | Immédiat             |
| Bouton              | Échec requête      | Loading → état normal                     | 200 ms, power2.out               | Dès réception        |
| Formulaire          | Échec requête      | Conservation des données saisies          | Aucune animation de remplacement | Immédiat             |

Ne jamais vider le formulaire en cas d'échec.

**Reduced motion :** affichage direct des états de validation, notifications et nouvelles cartes.

# **20. Squelette de chargement et remplacement par les données**

Au chargement initial, les cartes peuvent être temporairement remplacées par des skeletons.

Les skeletons doivent reprendre les dimensions réelles des cartes pour éviter les déplacements de la grille.

### **Animations**

| Élément              | Déclencheur  | Animation (départ → arrivée) | Durée et easing          | Délai / enchaînement      |
| -------------------- | ------------ | ---------------------------- | ------------------------ | ------------------------- |
| Skeleton carte       | Chargement   | Opacity 0 → opacity 1        | 200 ms, power2.out       | Immédiat                  |
| Skeleton titre       | Chargement   | Opacity 0.5 → 1              | 600 ms, sine.inOut, yoyo | Boucle pendant chargement |
| Skeleton description | Chargement   | Opacity 0.5 → 1              | 600 ms, sine.inOut, yoyo | Décalage 100 ms           |
| Skeleton avatar      | Chargement   | Opacity 0.5 → 1              | 600 ms, sine.inOut, yoyo | Décalage 150 ms           |
| Skeleton progression | Chargement   | Opacity 0.5 → 1              | 600 ms, sine.inOut, yoyo | Décalage 200 ms           |
| Données réelles      | Réponse API  | Opacity 0 → opacity 1        | 300 ms, power2.out       | Dès disponibilité         |
| Skeleton             | Réponse API  | Opacity 1 → opacity 0        | 200 ms, power2.in        | Simultanément             |
| Carte réelle         | Remplacement | y 8 → y 0                    | 300 ms, power2.out       | Simultanément             |

**Reduced motion :** skeleton statique, remplacement immédiat par les données.

# **21. État vide**

L'état vide doit apparaître lorsque :

- Aucun projet n'existe.
- Aucun résultat ne correspond à la recherche.
- Aucun projet ne correspond à l'onglet sélectionné.

Il faut distinguer ces trois situations et proposer un message adapté.

| Élément               | Déclencheur        | Animation (départ → arrivée)              | Durée et easing       | Délai / enchaînement |
| --------------------- | ------------------ | ----------------------------------------- | --------------------- | -------------------- |
| Conteneur vide        | Aucun résultat     | Opacity 0, y 12 → opacity 1, y 0          | 300 ms, power2.out    | Immédiat             |
| Icône illustrative    | Apparition         | Scale 0.9, opacity 0 → scale 1, opacity 1 | 250 ms, back.out(1.1) | 50 ms                |
| Titre                 | Apparition         | Opacity 0, y 6 → opacity 1, y 0           | 250 ms, power2.out    | 100 ms               |
| Description           | Apparition         | Opacity 0, y 6 → opacity 1, y 0           | 250 ms, power2.out    | 150 ms               |
| Bouton Nouveau projet | Apparition         | Opacity 0, y 6 → opacity 1, y 0           | 250 ms, power2.out    | 200 ms               |
| État vide             | Nouveaux résultats | Opacity 1 → 0                             | 180 ms, power2.in     | Immédiat             |
| Grille                | Nouveaux résultats | Apparition normale des cartes             | 350 ms, power3.out    | Après état vide      |

**Reduced motion :** contenu vide affiché directement, sans animation.

# **22. Filtrage et réordonnancement de la grille avec GSAP Flip**

Le filtrage concerne :

- Les onglets de statut.
- La recherche.
- Les mises à jour de données.
- L'ajout ou la suppression d'un projet.

C'est ici que GSAP Flip devient particulièrement intéressant.

Il faut éviter de simplement faire disparaître les cartes et de les recréer à chaque changement de filtre.

### **Animations**

| Élément             | Déclencheur          | Animation (départ → arrivée)                   | Durée et easing      | Délai / enchaînement |
| ------------------- | -------------------- | ---------------------------------------------- | -------------------- | -------------------- |
| Cartes visibles     | Changement de filtre | Position initiale → nouvelle position calculée | 350 ms, power3.inOut | Immédiat             |
| Cartes masquées     | Changement de filtre | Scale 1, opacity 1 → scale 0.96, opacity 0     | 180 ms, power2.in    | Immédiat             |
| Cartes restantes    | Changement de filtre | Ancienne position → nouvelle position          | 350 ms, power3.inOut | Après capture Flip   |
| Cartes réapparues   | Changement de filtre | Scale 0.96, opacity 0 → scale 1, opacity 1     | 250 ms, power2.out   | Simultanément        |
| Recherche           | Modification         | Grille recalculée → positions réorganisées     | 300 ms, power3.inOut | Après debounce       |
| Compteur            | Changement de filtre | Ancienne valeur → nouvelle valeur              | 250 ms, power2.out   | Simultanément        |
| Indicateur d'onglet | Changement de filtre | Ancienne position → nouvelle position          | 350 ms, power3.inOut | Simultanément        |

### **Règle d'implémentation**

Utiliser :

```
const state = Flip.getState(cards);

setFilteredProjects(nextProjects);

requestAnimationFrame(() => {
  Flip.from(state, {
    duration: 0.35,
    ease: "power3.inOut",
    absolute: false,
    scale: false,
    stagger: 0.025
  });
});
```

Ce code illustre le principe. Dans l'implémentation réelle, les éléments sortants doivent être conservés temporairement dans le DOM pour animer leur disparition, tandis que les éléments entrants doivent être enregistrés dans la nouvelle disposition.

Utiliser des identifiants React stables (`project.id`), jamais les index du tableau comme clés.

**Reduced motion :** filtrage immédiat, sans Flip, avec simple remplacement du contenu.

# **23. Retours d'action et notifications**

Les notifications doivent confirmer les actions sans interrompre le travail.

Exemples :

- Projet créé avec succès.
- Modifications enregistrées.
- Projet supprimé.
- Projet mis en pause.
- Erreur lors de la création.

### **Animations**

| Élément                 | Déclencheur           | Animation (départ → arrivée)      | Durée et easing                     | Délai / enchaînement |
| ----------------------- | --------------------- | --------------------------------- | ----------------------------------- | -------------------- |
| Notification            | Apparition            | Opacity 0, y -10 → opacity 1, y 0 | 250 ms, power2.out                  | Immédiat             |
| Icône de confirmation   | Apparition            | Scale 0.75 → scale 1              | 200 ms, back.out(1.3)               | 50 ms                |
| Texte                   | Apparition            | Opacity 0 → opacity 1             | 180 ms, power2.out                  | 70 ms                |
| Barre de progression    | Durée d'affichage     | Width 100 % → 0 %                 | Selon durée de notification, linear | Immédiat             |
| Notification            | Fermeture             | Opacity 1, y 0 → opacity 0, y -6  | 200 ms, power2.in                   | Fin de durée         |
| Plusieurs notifications | Nouvelle notification | Décalage vertical avec Flip       | 250 ms, power3.inOut                | Immédiat             |

Durée d'affichage recommandée : 3 à 4 secondes.

**Reduced motion :** apparition et fermeture instantanées, sans déplacement.

# **24. Transition vers le détail d'un projet**

Le clic sur une carte doit conduire vers l'écran de détail du projet.

Il faut éviter une transition brutale entre deux écrans.

La carte peut servir de point de départ visuel à la navigation.

### **Animations**

| Élément            | Déclencheur | Animation (départ → arrivée)                          | Durée et easing      | Délai / enchaînement   |
| ------------------ | ----------- | ----------------------------------------------------- | -------------------- | ---------------------- |
| Carte sélectionnée | Clic        | État normal → légère mise en évidence                 | 180 ms, power2.out   | Immédiat               |
| Carte sélectionnée | Navigation  | Dimensions de la carte → zone de transition du détail | 450 ms, power3.inOut | Immédiat               |
| Contenu de carte   | Navigation  | Opacity 1 → 0                                         | 200 ms, power2.in    | 0 ms                   |
| Grille restante    | Navigation  | Opacity 1 → 0.3                                       | 250 ms, power2.out   | 50 ms                  |
| Sidebar            | Navigation  | Position conservée, aucun déplacement                 | Aucune               | Permanent              |
| En-tête du détail  | Arrivée     | Opacity 0, y 12 → opacity 1, y 0                      | 350 ms, power3.out   | Après transition carte |
| Contenu du détail  | Arrivée     | Opacity 0, y 10 → opacity 1, y 0                      | 400 ms, power3.out   | Stagger 50 ms          |

Utiliser `Flip` lorsque la structure des deux écrans permet une véritable transition partagée. Sinon, privilégier une transition de navigation classique.

**Reduced motion :** navigation immédiate, sans transition partagée.

# **25. Micro-interactions globales**

Ces animations s'appliquent à l'ensemble de la page.

| Élément         | Déclencheur    | Animation (départ → arrivée)                         | Durée et easing       | Délai / enchaînement  |
| --------------- | -------------- | ---------------------------------------------------- | --------------------- | --------------------- |
| Icône Lucide    | Mouse enter    | Couleur secondaire → couleur active                  | 150 ms, power2.out    | Immédiat              |
| Bouton icône    | Mouse enter    | Fond transparent → fond gris clair                   | 150 ms, power2.out    | Immédiat              |
| Bouton icône    | Mouse down     | Scale 1 → 0.94                                       | 100 ms, power2.out    | Immédiat              |
| Bouton icône    | Mouse up       | Scale 0.94 → 1                                       | 150 ms, back.out(1.2) | Immédiat              |
| Avatar          | Mouse enter    | Scale 1 → 1.06                                       | 180 ms, power2.out    | Immédiat              |
| Avatar          | Mouse leave    | Scale 1.06 → 1                                       | 180 ms, power2.out    | Immédiat              |
| Lien            | Mouse enter    | Couleur secondaire → bleu                            | 150 ms, power2.out    | Immédiat              |
| Chevron         | Ouverture menu | Rotation 0° → 180°                                   | 200 ms, power2.out    | Immédiat              |
| Menu contextuel | Ouverture      | Opacity 0, y 6, scale 0.98 → opacity 1, y 0, scale 1 | 200 ms, power2.out    | Immédiat              |
| Menu contextuel | Fermeture      | Opacity 1 → 0, y 0 → 4                               | 150 ms, power2.in     | Immédiat              |
| Tooltip         | Apparition     | Opacity 0, y 4 → opacity 1, y 0                      | 180 ms, power2.out    | Après délai de survol |
| Tooltip         | Disparition    | Opacity 1 → 0                                        | 150 ms, power2.in     | Mouse leave           |
| Focus clavier   | Focus visible  | Outline 0 → outline bleu visible                     | 150 ms, power2.out    | Immédiat              |

**Reduced motion :** aucune transformation de position ou de taille. Les changements de couleur et de visibilité restent possibles.

# **26. Architecture technique recommandée**

Pour garder un code maintenable, je recommande de séparer les animations de la logique métier.

### **Organisation des composants**

```
ProjectsPage/
│
├── ProjectsPage.tsx
│
├── components/
│   ├── ProjectsHeader.tsx
│   ├── ProjectsTabs.tsx
│   ├── ProjectsSearch.tsx
│   ├── ProjectsGrid.tsx
│   ├── ProjectCard.tsx
│   ├── ProjectStatusBadge.tsx
│   ├── ProjectMembers.tsx
│   ├── ProjectProgress.tsx
│   ├── ProjectStatistics.tsx
│   │
│   ├── NewProjectDrawer/
│   │   ├── NewProjectDrawer.tsx
│   │   ├── ProjectForm.tsx
│   │   ├── ManagerSelect.tsx
│   │   ├── MembersMultiSelect.tsx
│   │   ├── ProjectDatePicker.tsx
│   │   └── ProjectStatusSelect.tsx
│   │
│   ├── ProjectsSkeleton.tsx
│   ├── ProjectsEmptyState.tsx
│   └── ProjectsNotifications.tsx
│
├── hooks/
│   ├── useProjectsMotion.ts
│   ├── useProjectDrawerMotion.ts
│   ├── useProjectGridFlip.ts
│   └── useReducedMotion.ts
│
└── animations/
    ├── motion.config.ts
    ├── page.animations.ts
    ├── card.animations.ts
    ├── drawer.animations.ts
    ├── form.animations.ts
    └── transitions.animations.ts
```

### **26.1. Configuration GSAP**

```
import gsap from "gsap";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(Flip);

export const motionConfig = {
  duration: {
    instant: 0.15,
    fast: 0.2,
    normal: 0.3,
    smooth: 0.4,
    emphasis: 0.5,
    reveal: 0.6,
  },

  ease: {
    primary: "power2.out",
    smooth: "power3.out",
    movement: "power3.inOut",
    exit: "power2.in",
    spring: "back.out(1.2)",
  },

  stagger: {
    fast: 0.035,
    normal: 0.055,
    slow: 0.075,
  },
};
```

### **26.2. Gestion de prefers-reduced-motion**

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

Chaque animation doit consulter cette préférence avant son exécution. Pour les utilisateurs concernés, les états finaux doivent être appliqués immédiatement.

### **26.3. Exemple d'animation d'une carte**

```
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

export function ProjectCard({ project, index }) {
  const cardRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const card = cardRef.current;

    if (!card) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        card,
        {
          opacity: 0,
          y: 20,
          scale: 0.98,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.4,
          delay: index * 0.055,
          ease: "power3.out",
        }
      );
    }, cardRef);

    return () => context.revert();
  }, {
    scope: cardRef,
    dependencies: [index],
  });

  return (
    <div ref={cardRef}>
      {/* Contenu de la carte */}
    </div>
  );
}
```

En production, il faut également éviter de rejouer l'animation d'entrée lors de chaque changement de filtre ou de mise à jour des données. Les animations d'entrée et celles de réorganisation doivent être gérées séparément.

# **27. Règles de qualité et contraintes d'implémentation**

| Domaine       | Règle                                                                                 |
| ------------- | ------------------------------------------------------------------------------------- |
| Performance   | Privilégier transform et opacity                                                      |
| Layout        | Éviter d'animer directement width, height et margin lorsqu'une transformation suffit  |
| FLIP          | Utiliser GSAP Flip pour les réorganisations                                           |
| Scroll        | Ne pas déclencher inutilement des animations à chaque scroll                          |
| React         | Utiliser `useGSAP` et `gsap.context()` pour nettoyer les animations                   |
| Données       | Ne jamais lier une animation à un délai artificiel de réception API                   |
| Formulaires   | Ne jamais empêcher une interaction à cause d'une animation                            |
| Accessibilité | Respecter prefers-reduced-motion                                                      |
| Clavier       | Les interactions doivent fonctionner sans souris                                      |
| Responsive    | Adapter les déplacements et les dimensions au viewport                                |
| Concurrence   | Interrompre ou remplacer proprement les animations précédentes                        |
| États         | Toujours garantir un état visuel final correct, même si une animation est interrompue |

### **27.1. Responsive**

Les animations doivent aussi s'adapter aux différentes tailles d'écran.

| Zone             | Desktop          | Tablette             | Mobile                        |
| ---------------- | ---------------- | -------------------- | ----------------------------- |
| Sidebar          | Fixe             | Réduite ou repliable | Menu latéral                  |
| Grille           | 3 colonnes       | 2 colonnes           | 1 colonne                     |
| Drawer           | 560 px           | Jusqu'à 480 px       | Plein écran                   |
| Ouverture drawer | Depuis la droite | Depuis la droite     | Depuis la droite              |
| Cartes           | Stagger 55 ms    | Stagger 45 ms        | Stagger 35 ms                 |
| Survol           | Activé           | Adaptatif            | Remplacé par feedback tactile |
| FLIP             | Activé           | Activé               | Activé                        |

# **28. Synthèse des animations prioritaires**

Toutes les animations ne possèdent pas la même importance. Voici celles qui doivent bénéficier de la plus grande attention pendant le développement.

**Priorité 1 — Essentielles**

Indispensables

- Entrée orchestrée de la page.
- Apparition progressive des cartes.
- Survol des cartes.
- Indicateur glissant des onglets.
- Anneaux de progression.
- Ouverture et fermeture du panneau latéral.
- Ajout et suppression des membres.
- Insertion animée d'un nouveau projet.
- Réorganisation FLIP de la grille.

  **Priorité 2 — Importantes**

  À implémenter
- Skeleton de chargement.
- Transitions des champs.
- Sélecteurs déroulants.
- Calendrier.
- Notifications.
- États vides.
- Transition vers le détail du projet.

  **Priorité 3 — Finitions**

  Polissage
- Micro-interactions des icônes.
- Animation des compteurs.
- Feedback des boutons.
- Tooltips.
- Animations des avatars.
- Feedback des badges.

## **29. Critères de validation finale**

La maquette est considérée comme correctement animée lorsque les comportements suivants sont vérifiés :

- La page apparaît avec une séquence fluide, sans flash blanc.
- Les cartes apparaissent avec un stagger maîtrisé.
- Les anneaux affichent une progression cohérente avec les données.
- Les onglets déplacent leur indicateur sans rupture.
- La recherche réorganise correctement la grille.
- Le survol d'une carte est subtil et réversible.
- Le panneau latéral s'ouvre et se ferme sans déplacer la grille.
- Les champs conservent leurs valeurs pendant les interactions.
- Les avatars des membres apparaissent et disparaissent proprement.
- Le calendrier et les sélecteurs ont des transitions cohérentes.
- Le pied du formulaire reste fixe pendant le défilement.
- Le bouton Créer fournit un feedback immédiat.
- Une nouvelle carte apparaît sans rechargement de la page.
- Les erreurs ne font pas perdre les données saisies.
- Le filtrage utilise FLIP pour préserver la continuité visuelle.
- La navigation vers le détail conserve une bonne fluidité.
- Toutes les animations respectent `prefers-reduced-motion`.
- Aucune animation ne bloque les interactions.

**Ma recommandation technique :** accorder une attention particulière à trois mécanismes : `useGSAP` pour le cycle de vie des animations React, `Flip` pour les mouvements de la grille et des puces de membres, et une timeline GSAP dédiée au panneau latéral. Ces trois mécanismes constituent le cœur du système MOTION de cet écran.