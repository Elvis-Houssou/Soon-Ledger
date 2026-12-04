# **SPÉCIFICATION MOTION — ÉCRAN 14 : REVUE D'UNE TÂCHE**

**Projet :** SOON LEDGER\
**Écran :** 14 — Revue d'une tâche\
**Technologies :** React + GSAP\
**Résolution de référence :** 1536 × 1024 px\
**Mode :** Light Mode\
**Profil :** Manager / Reviewer\
**Contexte d'accès :** Arrivée depuis la file des revues.

# **1. Principes généraux du système Motion**

L'objectif est de donner à cet écran une sensation de fluidité, de précision et de maîtrise. Le Reviewer doit comprendre rapidement l'état de la tâche, examiner les preuves et prendre une décision.

Les animations doivent accompagner les actions sans ralentir le travail.

### **1.1. Conventions d'animation**

| Propriété               | Valeur recommandée |
| ----------------------- | ------------------ |
| Apparition standard     | Opacité 0 → 1      |
| Translation verticale   | 12 à 24 px → 0     |
| Translation horizontale | 12 à 20 px → 0     |
| Scale d'apparition      | 0.97 → 1           |
| Durée courte            | 150–200 ms         |
| Durée standard          | 250–350 ms         |
| Durée complexe          | 400–600 ms         |
| Easing standard         | power2.out         |
| Easing doux             | power3.out         |
| Easing de sortie        | power2.in          |
| Easing confirmation     | back.out(1.3)      |
| Easing de déplacement   | power2.inOut       |

### **1.2. Règles fondamentales**

1. Aucun élément ne doit retarder une requête réseau.
2. Aucune animation ne doit empêcher une interaction utilisateur.
3. Les animations de sortie ne doivent jamais être nécessaires avant l'exécution d'une action métier.
4. Les changements d'état React doivent rester prioritaires.
5. Les animations GSAP doivent être annulables.
6. Les animations doivent être compatibles avec `prefers-reduced-motion`.
7. Les éléments interactifs conservent leurs dimensions et leurs positions autant que possible pour éviter les déplacements brusques.
8. Les changements de contenu doivent éviter les sauts de mise en page (layout shifts).

### **1.3. Organisation des timelines**

On distingue trois catégories :

- **Page timeline :** orchestrer l'entrée initiale de l'écran.
- **Interaction timelines :** gérer les actions locales (sélection, aperçu, comparaison, décision).
- **Feedback timelines :** gérer les confirmations, erreurs, notifications et retours visuels.

Les timelines locales ne doivent pas dépendre de la fin de la timeline principale.

# **2. Séquence d'entrée orchestrée de la page**

**Contexte :** Le Manager clique sur une tâche dans la file des revues. L'écran 14 apparaît avec les informations de la tâche sélectionnée.

L'entrée doit donner une impression de continuité entre la file des revues et le détail de la tâche.

### **Tableau — Transition depuis la file des revues**

| Élément                       | Déclencheur                           | Animation (départ → arrivée)                    | Durée et easing       | Délai / enchaînement |
| ----------------------------- | ------------------------------------- | ----------------------------------------------- | --------------------- | -------------------- |
| Contenu de la file des revues | Clic sur une tâche                    | Opacité 1 → 0.6, légère translation X 0 → -8 px | 200 ms, power2.in     | Immédiat             |
| Fond principal                | Montage de l'écran 14                 | Opacité 0 → 1                                   | 250 ms, power2.out    | 0 ms                 |
| Sidebar                       | Montage                               | Opacité 0.8 → 1, translation X -8 → 0           | 300 ms, power2.out    | 0 ms                 |
| Barre supérieure              | Montage                               | Translation Y -12 → 0, opacité 0 → 1            | 300 ms, power3.out    | 50 ms                |
| Bouton retour et fil d'Ariane | Montage                               | Translation Y -10 → 0, opacité 0 → 1            | 250 ms, power2.out    | 100 ms               |
| Titre de la tâche             | Montage                               | Translation Y 16 → 0, opacité 0 → 1             | 350 ms, power3.out    | 140 ms               |
| Badge de soumission           | Apparition du titre                   | Scale 0.94 → 1, opacité 0 → 1                   | 250 ms, back.out(1.2) | 230 ms               |
| Informations de soumission    | Apparition de l'en-tête               | Translation Y 12 → 0, opacité 0 → 1             | 300 ms, power2.out    | 260 ms               |
| Échéance                      | Apparition de l'en-tête               | Translation Y 10 → 0, opacité 0 → 1             | 300 ms, power2.out    | 310 ms               |
| Colonne critères              | Montage                               | Translation Y 18 → 0, opacité 0 → 1             | 400 ms, power3.out    | 220 ms               |
| Colonne preuves               | Montage                               | Translation Y 22 → 0, opacité 0 → 1             | 450 ms, power3.out    | 280 ms               |
| Colonne décision              | Montage                               | Translation Y 18 → 0, opacité 0 → 1             | 400 ms, power3.out    | 350 ms               |
| Carte message de l'assignée   | Apparition de la colonne gauche       | Translation Y 12 → 0, opacité 0 → 1             | 300 ms, power2.out    | 400 ms               |
| Historique des revues         | Apparition de la colonne droite       | Translation Y 12 → 0, opacité 0 → 1             | 300 ms, power2.out    | 450 ms               |
| Contenu des preuves           | Apparition de la colonne centrale     | Opacité 0 → 1, translation Y 10 → 0             | 300 ms, power2.out    | 450 ms               |
| Barre de progression          | Apparition de la carte de progression | ScaleX 0 → 1 depuis la gauche                   | 450 ms, power2.out    | 550 ms               |

**prefers-reduced-motion :** Pour chaque ligne, supprimer les translations et les changements d'échelle. Afficher directement les éléments à leur position finale. Les éléments restent visibles sans attendre la timeline.

### **2.1. Orchestration globale**

La timeline principale doit être construite avec `gsap.timeline()`.

Ordre visuel :

1. Fond et structure générale.
2. Barre supérieure et sidebar.
3. Fil d'Ariane.
4. Titre et informations de soumission.
5. Les trois colonnes.
6. Les éléments internes des colonnes.
7. La barre de progression.

**Durée visuelle cible : 600 ms maximum.**

Il ne faut pas attendre la fin de cette timeline pour lancer le chargement des preuves, de l'historique ou des informations de la tâche.

# **3. En-tête et informations de soumission**

Cette zone contient :

- Bouton retour.
- Fil d'Ariane.
- Titre de la tâche.
- Badge « Soumise pour validation ».
- Identité de l'assignée.
- Date de soumission.
- Échéance.
- Lien « Voir la tâche ».

### **Tableau — Interactions de l'en-tête**

| Élément                | Déclencheur                   | Animation (départ → arrivée)                          | Durée et easing    | Délai / enchaînement                |
| ---------------------- | ----------------------------- | ----------------------------------------------------- | ------------------ | ----------------------------------- |
| Bouton retour          | Survol                        | Fond transparent → gris très léger                    | 180 ms, power2.out | Immédiat                            |
| Bouton retour          | Clic                          | Scale 1 → 0.97 → 1                                    | 150 ms, power2.out | Immédiat                            |
| Fil d'Ariane           | Survol d'un élément cliquable | Couleur secondaire → bleu                             | 180 ms, power2.out | Immédiat                            |
| Titre de la tâche      | Survol                        | Aucun changement                                      | —                  | —                                   |
| Badge de soumission    | Survol                        | Légère variation de luminosité                        | 180 ms, power2.out | Immédiat                            |
| Avatar de l'assignée   | Survol                        | Scale 1 → 1.05                                        | 180 ms, power2.out | Immédiat                            |
| Date de soumission     | Montage                       | Opacité 0 → 1                                         | 250 ms, power2.out | Avec les informations de soumission |
| Échéance               | Survol                        | Fond légèrement accentué                              | 180 ms, power2.out | Immédiat                            |
| Lien « Voir la tâche » | Survol                        | Couleur bleue renforcée, icône translation X 0 → 3 px | 200 ms, power2.out | Immédiat                            |
| Lien « Voir la tâche » | Clic                          | Feedback scale 1 → 0.97 → 1                           | 150 ms, power2.out | Navigation immédiate                |

**prefers-reduced-motion :** Supprimer les transformations et conserver uniquement les changements de couleur ou d'opacité. Aucun délai avant navigation.

## **3.1. Sélecteur de version de soumission (v1 / v2)**

Le Reviewer doit pouvoir examiner les différentes versions d'une soumission.

Le sélecteur permet de passer de la version actuellement soumise à une version antérieure sans perdre le contexte de la revue.

Comportement fonctionnel attendu : sélecteur horizontal avec version active mise en évidence.

### **Tableau — Sélection de version**

| Élément                       | Déclencheur           | Animation (départ → arrivée)                       | Durée et easing       | Délai / enchaînement                         |
| ----------------------------- | --------------------- | -------------------------------------------------- | --------------------- | -------------------------------------------- |
| Conteneur du sélecteur        | Apparition            | Opacité 0 → 1                                      | 250 ms, power2.out    | À l'ouverture des informations de soumission |
| Option v1                     | Apparition            | Translation Y 8 → 0, opacité 0 → 1                 | 200 ms, power2.out    | 0 ms                                         |
| Option v2                     | Apparition            | Translation Y 8 → 0, opacité 0 → 1                 | 200 ms, power2.out    | 50 ms                                        |
| Version active                | Changement de version | Indicateur bleu se déplace vers la nouvelle option | 250 ms, power2.inOut  | Dès le clic                                  |
| Fond de l'option sélectionnée | Changement de version | Fond neutre → bleu très pâle                       | 200 ms, power2.out    | Simultané                                    |
| Texte de version              | Changement            | Couleur secondaire → bleu foncé                    | 180 ms, power2.out    | Simultané                                    |
| Contenu de version            | Changement            | Opacité 1 → 0 puis 0 → 1, translation Y 6 → 0      | 300 ms, power2.out    | Chargement indépendant                       |
| Badge « Version précédente »  | Sélection de v1       | Scale 0.95 → 1, opacité 0 → 1                      | 200 ms, back.out(1.2) | Après mise à jour du contenu                 |
| Bouton de comparaison         | Survol                | Fond neutre → bleu pâle                            | 180 ms, power2.out    | Immédiat                                     |

**prefers-reduced-motion :** L'indicateur de sélection change instantanément de position. Le contenu est remplacé sans translation ni effet de scale.

**Règle fonctionnelle :** Le changement de version ne doit pas modifier la décision actuellement préparée par le Reviewer.

# **4. Colonne gauche — Critères de réussite**

Cette colonne permet au Reviewer de vérifier manuellement les critères de réussite.

Les critères sont indépendants du statut des preuves.

État initial :

- Démo fonctionnelle et stable : cochée.
- Scénarios clés validés avec l'équipe : cochée.
- Présentation et supports prêts pour le client : non cochée.
- Progression : 2 sur 3 vérifiés.

## **4.1. Animation des critères**

| Élément                        | Déclencheur               | Animation (départ → arrivée)                   | Durée et easing       | Délai / enchaînement |
| ------------------------------ | ------------------------- | ---------------------------------------------- | --------------------- | -------------------- |
| Titre « Critères de réussite » | Apparition de la colonne  | Opacité 0 → 1, Y 8 → 0                         | 250 ms, power2.out    | 0 ms                 |
| Description                    | Apparition                | Opacité 0 → 1                                  | 200 ms, power2.out    | 50 ms                |
| Premier critère                | Apparition                | Y 12 → 0, opacité 0 → 1                        | 250 ms, power2.out    | 100 ms               |
| Deuxième critère               | Apparition                | Y 12 → 0, opacité 0 → 1                        | 250 ms, power2.out    | 160 ms               |
| Troisième critère              | Apparition                | Y 12 → 0, opacité 0 → 1                        | 250 ms, power2.out    | 220 ms               |
| Case cochée                    | État initial              | Scale 0.8 → 1, opacité 0 → 1                   | 200 ms, back.out(1.2) | Avec chaque critère  |
| Case non cochée                | État initial              | Opacité 0 → 1                                  | 180 ms, power2.out    | Avec le critère      |
| Case à cocher                  | Clic                      | Scale 1 → 0.85 → 1, remplissage de la case     | 180 ms, back.out(1.2) | Immédiat             |
| Coche interne                  | Clic de validation        | Opacité 0 → 1, scale 0.5 → 1                   | 180 ms, back.out(1.3) | 0 ms                 |
| Libellé du critère             | Clic                      | Couleur normale → couleur légèrement renforcée | 150 ms, power2.out    | Simultané            |
| Compteur « 2 sur 3 »           | Modification d'un critère | Transition du nombre 2 → 3                     | 250 ms, power2.out    | Immédiat             |
| Carte de progression           | Modification d'un critère | Fond légèrement accentué puis retour           | 250 ms, power2.out    | Simultané            |

**prefers-reduced-motion :** Les cases changent directement d'état. Les compteurs sont actualisés instantanément. Aucun effet de rebond ou de déplacement.

### **4.2. Règles du compteur**

Le compteur est dynamique.

| Situation               | Affichage        |
| ----------------------- | ---------------- |
| Aucun critère vérifié   | 0 sur 3 vérifiés |
| Un critère vérifié      | 1 sur 3 vérifiés |
| Deux critères vérifiés  | 2 sur 3 vérifiés |
| Trois critères vérifiés | 3 sur 3 vérifiés |

Le compteur doit toujours refléter l'état React réel.

## **4.3. Carte « Message de l'assignée »**

| Élément          | Déclencheur | Animation (départ → arrivée) | Durée et easing       | Délai / enchaînement |
| ---------------- | ----------- | ---------------------------- | --------------------- | -------------------- |
| Carte            | Apparition  | Opacité 0 → 1, Y 14 → 0      | 300 ms, power2.out    | Après les critères   |
| Icône de message | Apparition  | Scale 0.85 → 1               | 200 ms, back.out(1.2) | 50 ms                |
| Texte du message | Apparition  | Opacité 0 → 1                | 250 ms, power2.out    | 100 ms               |
| Carte            | Survol      | Ombre légèrement renforcée   | 200 ms, power2.out    | Immédiat             |

**prefers-reduced-motion :** Apparition directe, sans translation ni scale. Les variations d'ombre restent autorisées.

# **5. Colonne centrale — Preuves attendues et soumises**

C'est la zone la plus importante de l'écran.

Elle permet au Reviewer de contrôler les éléments fournis par l'assignée.

Deux groupes sont présents :

1. Toutes requises.
2. Au moins une.

Chaque preuve dispose de son propre état et de ses propres interactions.

## **5.1. Apparition des groupes**

| Élément                                 | Déclencheur              | Animation (départ → arrivée) | Durée et easing       | Délai / enchaînement |
| --------------------------------------- | ------------------------ | ---------------------------- | --------------------- | -------------------- |
| Titre « Preuves attendues et soumises » | Apparition de la colonne | Y 10 → 0, opacité 0 → 1      | 250 ms, power2.out    | 0 ms                 |
| Description                             | Apparition               | Opacité 0 → 1                | 200 ms, power2.out    | 50 ms                |
| Groupe « Toutes requises »              | Apparition               | Y 16 → 0, opacité 0 → 1      | 300 ms, power3.out    | 100 ms               |
| En-tête bleu pâle                       | Apparition               | Opacité 0 → 1                | 200 ms, power2.out    | 100 ms               |
| Icône couches                           | Apparition               | Scale 0.85 → 1               | 200 ms, back.out(1.2) | 150 ms               |
| Groupe « Au moins une »                 | Apparition               | Y 16 → 0, opacité 0 → 1      | 300 ms, power3.out    | 200 ms               |
| En-tête violet pâle                     | Apparition               | Opacité 0 → 1                | 200 ms, power2.out    | 200 ms               |
| Icône couches                           | Apparition               | Scale 0.85 → 1               | 200 ms, back.out(1.2) | 250 ms               |
| Ligne de séparation                     | Apparition               | ScaleX 0 → 1                 | 250 ms, power2.out    | Avec les lignes      |
| Carte de progression                    | Apparition               | Y 10 → 0, opacité 0 → 1      | 300 ms, power2.out    | 350 ms               |

**prefers-reduced-motion :** Tous les groupes et leurs en-têtes apparaissent directement. Les séparateurs sont immédiatement visibles.

## **5.2. Preuve 1 — Lien de la démo enregistrée**

Contenu :

- Icône lien.
- Libellé « Lien de la démo enregistrée ».
- Statut « Soumis ».
- URL de la démonstration.
- Miniature de prévisualisation.
- Bouton « Ouvrir ».

| Élément           | Déclencheur           | Animation (départ → arrivée)                     | Durée et easing       | Délai / enchaînement           |
| ----------------- | --------------------- | ------------------------------------------------ | --------------------- | ------------------------------ |
| Ligne de preuve   | Apparition            | Y 12 → 0, opacité 0 → 1                          | 300 ms, power2.out    | 150 ms                         |
| Icône lien        | Apparition            | Scale 0.85 → 1                                   | 200 ms, back.out(1.2) | 180 ms                         |
| Libellé           | Apparition            | Opacité 0 → 1                                    | 200 ms, power2.out    | 200 ms                         |
| Badge « Soumis »  | Apparition            | Scale 0.9 → 1, opacité 0 → 1                     | 200 ms, back.out(1.2) | 240 ms                         |
| URL               | Apparition            | Opacité 0 → 1, Y 6 → 0                           | 250 ms, power2.out    | 200 ms                         |
| URL               | Survol                | Couleur bleue renforcée, soulignement progressif | 180 ms, power2.out    | Immédiat                       |
| URL               | Clic                  | Feedback de pression scale 1 → 0.98 → 1          | 150 ms, power2.out    | Ouverture immédiate            |
| Miniature         | Chargement de l'image | Opacité 0 → 1                                    | 300 ms, power2.out    | Dès que l'image est disponible |
| Miniature         | Survol                | Scale 1 → 1.025, ombre légère                    | 200 ms, power2.out    | Immédiat                       |
| Bouton « Ouvrir » | Survol                | Fond neutre → bleu pâle                          | 180 ms, power2.out    | Immédiat                       |
| Bouton « Ouvrir » | Clic                  | Scale 1 → 0.97 → 1                               | 150 ms, power2.out    | Ouverture immédiate            |

**prefers-reduced-motion :** Affichage direct de la miniature après son chargement. Suppression des transformations de la miniature et du bouton. Le lien reste immédiatement accessible.

## **5.3. Preuve 2 — Support de présentation PDF**

Contenu :

- Icône PDF.
- Libellé « Support de présentation PDF ».
- Statut « Soumis ».
- Miniature PDF.
- Nom `demo-soon-trade.pdf`.
- Taille 2,4 Mo.
- Mention « v2 — remplace la version du 7 déc. ».
- Boutons « Aperçu » et « Télécharger ».

| Élément                | Déclencheur | Animation (départ → arrivée) | Durée et easing       | Délai / enchaînement    |
| ---------------------- | ----------- | ---------------------------- | --------------------- | ----------------------- |
| Ligne PDF              | Apparition  | Y 12 → 0, opacité 0 → 1      | 300 ms, power2.out    | Après la preuve 1       |
| Icône PDF              | Apparition  | Scale 0.85 → 1               | 200 ms, back.out(1.2) | 50 ms                   |
| Badge « Soumis »       | Apparition  | Scale 0.9 → 1                | 200 ms, back.out(1.2) | 80 ms                   |
| Miniature PDF          | Chargement  | Opacité 0 → 1                | 300 ms, power2.out    | Dès disponibilité       |
| Nom du fichier         | Apparition  | Opacité 0 → 1                | 200 ms, power2.out    | 100 ms                  |
| Taille du fichier      | Apparition  | Opacité 0 → 1                | 200 ms, power2.out    | 120 ms                  |
| Mention de version     | Apparition  | Opacité 0 → 1, Y 5 → 0       | 200 ms, power2.out    | 150 ms                  |
| Bouton « Aperçu »      | Survol      | Fond neutre → bleu pâle      | 180 ms, power2.out    | Immédiat                |
| Bouton « Télécharger » | Survol      | Fond neutre → bleu pâle      | 180 ms, power2.out    | Immédiat                |
| Bouton « Aperçu »      | Clic        | Scale 1 → 0.97 → 1           | 150 ms, power2.out    | Ouverture immédiate     |
| Bouton « Télécharger » | Clic        | Scale 1 → 0.97 → 1           | 150 ms, power2.out    | Téléchargement immédiat |

**prefers-reduced-motion :** Les éléments apparaissent directement. Aucun déplacement ou changement d'échelle. Les boutons conservent un retour de couleur au survol.

## **5.4. Preuve 3 — Capture d'écran**

Contenu :

- Libellé « Capture d'écran ».
- Statut « Soumis ».
- Miniature cliquable.

| Élément          | Déclencheur | Animation (départ → arrivée)  | Durée et easing       | Délai / enchaînement        |
| ---------------- | ----------- | ----------------------------- | --------------------- | --------------------------- |
| Ligne de capture | Apparition  | Y 12 → 0, opacité 0 → 1       | 300 ms, power2.out    | Après le groupe précédent   |
| Icône image      | Apparition  | Scale 0.85 → 1                | 200 ms, back.out(1.2) | 50 ms                       |
| Badge « Soumis » | Apparition  | Scale 0.9 → 1                 | 200 ms, back.out(1.2) | 100 ms                      |
| Miniature        | Chargement  | Opacité 0 → 1                 | 300 ms, power2.out    | Dès disponibilité           |
| Miniature        | Survol      | Scale 1 → 1.025, ombre légère | 200 ms, power2.out    | Immédiat                    |
| Miniature        | Clic        | Scale 1 → 0.98 → 1            | 150 ms, power2.out    | Ouverture de la visionneuse |

**prefers-reduced-motion :** Suppression du scale et des déplacements. La miniature reste cliquable et s'ouvre directement.

## **5.5. Preuve 4 — Compte rendu écrit**

État : « Non requis (groupe satisfait) ».

Cette preuve n'est pas bloquante puisque le groupe « Au moins une » est déjà satisfait.

| Élément               | Déclencheur | Animation (départ → arrivée)  | Durée et easing    | Délai / enchaînement |
| --------------------- | ----------- | ----------------------------- | ------------------ | -------------------- |
| Ligne du compte rendu | Apparition  | Opacité 0 → 1, Y 8 → 0        | 250 ms, power2.out | 100 ms               |
| Icône document        | Apparition  | Opacité 0 → 1                 | 180 ms, power2.out | 50 ms                |
| Libellé               | Apparition  | Opacité 0 → 1                 | 200 ms, power2.out | 80 ms                |
| Badge « Non requis »  | Apparition  | Opacité 0 → 1, scale 0.96 → 1 | 200 ms, power2.out | 120 ms               |

**prefers-reduced-motion :** Affichage direct, sans translation ni scale.

## **5.6. Barre de progression des exigences**

État initial : 3 sur 3 exigences remplies — 100 %.

| Élément                              | Déclencheur | Animation (départ → arrivée) | Durée et easing       | Délai / enchaînement |
| ------------------------------------ | ----------- | ---------------------------- | --------------------- | -------------------- |
| Carte de progression                 | Apparition  | Opacité 0 → 1, Y 8 → 0       | 250 ms, power2.out    | 100 ms               |
| Icône de validation                  | Apparition  | Scale 0.7 → 1                | 250 ms, back.out(1.3) | 100 ms               |
| Texte « 3 sur 3 exigences remplies » | Apparition  | Opacité 0 → 1                | 200 ms, power2.out    | 120 ms               |
| Pourcentage                          | Apparition  | Opacité 0 → 1                | 200 ms, power2.out    | 150 ms               |
| Barre de progression                 | Apparition  | ScaleX 0 → 1                 | 450 ms, power2.out    | 200 ms               |

**prefers-reduced-motion :** Barre de progression directement à 100 %. Aucun effet de remplissage progressif.

# **6. Visionneuse / aperçu d'un fichier**

La visionneuse est un élément central de l'expérience de revue.

Elle doit permettre au Reviewer d'examiner les preuves sans quitter la tâche.

Deux types de contenus sont concernés :

- Documents PDF.
- Images et captures d'écran.

Pour les liens externes, l'ouverture se fait dans un nouvel onglet ou une vue dédiée selon les règles de sécurité de l'application.

## **6.1. Ouverture de la visionneuse**

| Élément                | Déclencheur        | Animation (départ → arrivée)            | Durée et easing       | Délai / enchaînement |
| ---------------------- | ------------------ | --------------------------------------- | --------------------- | -------------------- |
| Overlay                | Clic sur Aperçu    | Opacité 0 → 1                           | 200 ms, power2.out    | Immédiat             |
| Fond de la visionneuse | Ouverture          | Opacité 0 → 1                           | 200 ms, power2.out    | 0 ms                 |
| Fenêtre de visionneuse | Ouverture          | Scale 0.96 → 1, Y 12 → 0, opacité 0 → 1 | 300 ms, power3.out    | 0 ms                 |
| Barre d'outils         | Ouverture          | Y -8 → 0, opacité 0 → 1                 | 250 ms, power2.out    | 80 ms                |
| Nom du fichier         | Ouverture          | Opacité 0 → 1                           | 200 ms, power2.out    | 100 ms               |
| Contenu du PDF         | Chargement terminé | Opacité 0 → 1                           | 300 ms, power2.out    | Dès disponibilité    |
| Image                  | Chargement terminé | Opacité 0 → 1                           | 300 ms, power2.out    | Dès disponibilité    |
| Bouton fermer          | Ouverture          | Scale 0.85 → 1                          | 200 ms, back.out(1.2) | 100 ms               |

**prefers-reduced-motion :** Overlay et visionneuse apparaissent directement. Les transformations de la fenêtre sont supprimées. Le chargement du contenu reste indépendant.

## **6.2. Interactions dans la visionneuse**

| Élément             | Déclencheur | Animation (départ → arrivée)                        | Durée et easing      | Délai / enchaînement    |
| ------------------- | ----------- | --------------------------------------------------- | -------------------- | ----------------------- |
| Bouton fermer       | Survol      | Fond neutre → gris pâle                             | 150 ms, power2.out   | Immédiat                |
| Bouton fermer       | Clic        | Scale 1 → 0.95 → 1                                  | 150 ms, power2.out   | Fermeture immédiate     |
| Bouton zoom +       | Clic        | Zoom du document vers le niveau supérieur           | 250 ms, power2.inOut | Immédiat                |
| Bouton zoom -       | Clic        | Zoom du document vers le niveau inférieur           | 250 ms, power2.inOut | Immédiat                |
| Bouton télécharger  | Clic        | Scale 1 → 0.97 → 1                                  | 150 ms, power2.out   | Téléchargement immédiat |
| Image               | Survol      | Aucun changement ou léger renforcement du contraste | 180 ms, power2.out   | Immédiat                |
| Page PDF suivante   | Navigation  | Opacité 0 → 1 du nouveau contenu                    | 200 ms, power2.out   | Dès disponibilité       |
| Page PDF précédente | Navigation  | Opacité 0 → 1 du nouveau contenu                    | 200 ms, power2.out   | Dès disponibilité       |

**prefers-reduced-motion :** Les changements de zoom et de page se font sans transition animée. Les contrôles restent fonctionnels.

## **6.3. Fermeture de la visionneuse**

| Élément      | Déclencheur | Animation (départ → arrivée)  | Durée et easing    | Délai / enchaînement |
| ------------ | ----------- | ----------------------------- | ------------------ | -------------------- |
| Contenu      | Fermeture   | Opacité 1 → 0, scale 1 → 0.98 | 180 ms, power2.in  | Immédiat             |
| Fenêtre      | Fermeture   | Opacité 1 → 0, Y 0 → 8        | 200 ms, power2.in  | 0 ms                 |
| Overlay      | Fermeture   | Opacité 1 → 0                 | 200 ms, power2.in  | 0 ms                 |
| Arrière-plan | Fermeture   | Retour à son état initial     | 200 ms, power2.out | Simultané            |

**prefers-reduced-motion :** Fermeture instantanée, sans scale ni translation.

La visionneuse doit également :

- Être accessible au clavier.
- Fermer avec la touche Échap.
- Gérer correctement le focus.
- Empêcher le scroll de l'arrière-plan lorsqu'elle est ouverte.
- Restaurer le focus sur le bouton d'origine après fermeture.

# **7. Comparaison avec la version précédente**

Cette fonctionnalité permet de visualiser les différences entre les versions d'une preuve.

Exemple :

- v1 : document du 7 décembre.
- v2 : document du 8 décembre.
- Modification : ajout de la feuille de route ou d'une diapositive tarifaire selon le contenu réel des versions.

L'objectif est de rendre les changements facilement identifiables.

## **7.1. Ouverture du mode comparaison**

| Élément                      | Déclencheur | Animation (départ → arrivée)            | Durée et easing       | Délai / enchaînement |
| ---------------------------- | ----------- | --------------------------------------- | --------------------- | -------------------- |
| Bouton « Comparer »          | Clic        | Scale 1 → 0.97 → 1                      | 150 ms, power2.out    | Immédiat             |
| Overlay                      | Ouverture   | Opacité 0 → 1                           | 200 ms, power2.out    | 0 ms                 |
| Panneau de comparaison       | Ouverture   | Scale 0.97 → 1, Y 12 → 0, opacité 0 → 1 | 300 ms, power3.out    | 0 ms                 |
| En-tête de comparaison       | Ouverture   | Opacité 0 → 1, Y -8 → 0                 | 250 ms, power2.out    | 70 ms                |
| Colonne version v1           | Ouverture   | Opacité 0 → 1, X -10 → 0                | 300 ms, power2.out    | 100 ms               |
| Colonne version v2           | Ouverture   | Opacité 0 → 1, X 10 → 0                 | 300 ms, power2.out    | 130 ms               |
| Badge « Version précédente » | Ouverture   | Scale 0.9 → 1                           | 200 ms, back.out(1.2) | 200 ms               |
| Badge « Version actuelle »   | Ouverture   | Scale 0.9 → 1                           | 200 ms, back.out(1.2) | 230 ms               |

**prefers-reduced-motion :** Le panneau s'affiche directement, les colonnes sont visibles immédiatement.

## **7.2. Affichage des différences**

| Élément                      | Déclencheur                  | Animation (départ → arrivée)                     | Durée et easing      | Délai / enchaînement |
| ---------------------------- | ---------------------------- | ------------------------------------------------ | -------------------- | -------------------- |
| Élément identique            | Chargement de la comparaison | Opacité 0 → 1                                    | 180 ms, power2.out   | Immédiat             |
| Élément ajouté               | Chargement                   | Fond neutre → vert très pâle, opacité 0 → 1      | 250 ms, power2.out   | 50 ms                |
| Élément modifié              | Chargement                   | Fond neutre → bleu très pâle                     | 250 ms, power2.out   | 80 ms                |
| Élément supprimé             | Chargement                   | Fond neutre → gris pâle, opacité 0 → 1           | 250 ms, power2.out   | 110 ms               |
| Indicateur de différence     | Survol                       | Opacité 0.7 → 1                                  | 180 ms, power2.out   | Immédiat             |
| Navigation entre différences | Clic                         | Déplacement du focus vers la différence suivante | 250 ms, power2.inOut | Immédiat             |

**prefers-reduced-motion :** Les différences sont affichées directement avec leurs couleurs de statut. Aucun défilement animé obligatoire.

## **7.3. Fermeture de la comparaison**

| Élément    | Déclencheur | Animation (départ → arrivée)  | Durée et easing   | Délai / enchaînement |
| ---------- | ----------- | ----------------------------- | ----------------- | -------------------- |
| Colonne v1 | Fermeture   | Opacité 1 → 0                 | 150 ms, power2.in | Immédiat             |
| Colonne v2 | Fermeture   | Opacité 1 → 0                 | 150 ms, power2.in | Immédiat             |
| Panneau    | Fermeture   | Scale 1 → 0.98, opacité 1 → 0 | 200 ms, power2.in | Simultané            |
| Overlay    | Fermeture   | Opacité 1 → 0                 | 200 ms, power2.in | Simultané            |

**prefers-reduced-motion :** Fermeture immédiate.

# **8. Colonne droite — Votre décision**

Cette zone permet au Reviewer de choisir entre trois décisions :

1. Valider la tâche.
2. Demander une correction.
3. Poser une question.

Le panneau doit communiquer clairement l'action sélectionnée.

## **8.1. Apparition des options**

| Élément                            | Déclencheur              | Animation (départ → arrivée) | Durée et easing       | Délai / enchaînement |
| ---------------------------------- | ------------------------ | ---------------------------- | --------------------- | -------------------- |
| Titre « Votre décision »           | Apparition de la colonne | Opacité 0 → 1, Y 8 → 0       | 250 ms, power2.out    | 0 ms                 |
| Description                        | Apparition               | Opacité 0 → 1                | 200 ms, power2.out    | 50 ms                |
| Option « Valider la tâche »        | Apparition               | Y 12 → 0, opacité 0 → 1      | 250 ms, power2.out    | 100 ms               |
| Option « Demander une correction » | Apparition               | Y 12 → 0, opacité 0 → 1      | 250 ms, power2.out    | 150 ms               |
| Option « Poser une question »      | Apparition               | Y 12 → 0, opacité 0 → 1      | 250 ms, power2.out    | 200 ms               |
| Icône de validation                | Apparition               | Scale 0.85 → 1               | 200 ms, back.out(1.2) | Avec l'option        |
| Icône de correction                | Apparition               | Scale 0.85 → 1               | 200 ms, back.out(1.2) | Avec l'option        |
| Icône de question                  | Apparition               | Scale 0.85 → 1               | 200 ms, back.out(1.2) | Avec l'option        |

**prefers-reduced-motion :** Affichage direct des trois cartes et de leurs icônes.

## **8.2. Sélection des décisions**

La sélection doit être visuellement évidente.

| Élément                       | Déclencheur | Animation (départ → arrivée)                    | Durée et easing       | Délai / enchaînement |
| ----------------------------- | ----------- | ----------------------------------------------- | --------------------- | -------------------- |
| Carte non sélectionnée        | Survol      | Bordure neutre → bordure légèrement accentuée   | 180 ms, power2.out    | Immédiat             |
| Carte sélectionnée            | Clic        | Bordure neutre → bordure colorée correspondante | 220 ms, power2.out    | Immédiat             |
| Fond de la carte sélectionnée | Clic        | Fond blanc → fond teinté très léger             | 220 ms, power2.out    | Simultané            |
| Radio sélectionné             | Clic        | Cercle vide → cercle coloré et point central    | 180 ms, back.out(1.2) | Simultané            |
| Radio précédent               | Changement  | Point central disparaît                         | 150 ms, power2.in     | Immédiat             |
| Icône de décision             | Changement  | Scale 0.9 → 1                                   | 180 ms, back.out(1.2) | Simultané            |

**prefers-reduced-motion :** Les changements de bordure, de fond et de radio sont instantanés, sans transformations.

### **8.3. Couleurs fonctionnelles**

| Décision                | Couleur | Fond de sélection |
| ----------------------- | ------- | ----------------- |
| Valider la tâche        | Vert    | Vert très pâle    |
| Demander une correction | Ambre   | Ambre très pâle   |
| Poser une question      | Bleu    | Bleu très pâle    |

Ne jamais utiliser le rouge comme couleur dominante pour les demandes de correction.

## **8.4. Affichage conditionnel du formulaire de décision**

Chaque décision présente un contenu différent.

### **A. Valider la tâche**

L'option doit pouvoir présenter un champ de commentaire facultatif si le Reviewer souhaite laisser une observation.

| Élément                      | Déclencheur          | Animation (départ → arrivée)           | Durée et easing    | Délai / enchaînement |
| ---------------------------- | -------------------- | -------------------------------------- | ------------------ | -------------------- |
| Formulaire de validation     | Sélection de Valider | Opacité 0 → 1, Y 10 → 0                | 250 ms, power2.out | Immédiat             |
| Champ commentaire facultatif | Affichage            | Opacité 0 → 1, Y 8 → 0                 | 250 ms, power2.out | 50 ms                |
| Placeholder                  | Focus                | Couleur secondaire légèrement atténuée | 180 ms, power2.out | Immédiat             |
| Bordure du champ             | Focus                | Bordure neutre → bleu                  | 180 ms, power2.out | Immédiat             |
| Compteur de caractères       | Saisie               | Mise à jour du nombre                  | 150 ms, power2.out | Immédiat             |

**prefers-reduced-motion :** Affichage immédiat du formulaire et changement instantané des bordures.

### **B. Demander une correction**

C'est l'état sélectionné dans la maquette.

Le champ « Que faut-il corriger ? » est obligatoire.

Valeur initiale :

« Ajouter la diapositive tarifaire demandée par le client. »

| Élément                | Déclencheur             | Animation (départ → arrivée)                  | Durée et easing    | Délai / enchaînement |
| ---------------------- | ----------------------- | --------------------------------------------- | ------------------ | -------------------- |
| Conteneur du motif     | Sélection de correction | Opacité 0 → 1, Y 12 → 0                       | 280 ms, power2.out | Immédiat             |
| Libellé du champ       | Apparition              | Opacité 0 → 1                                 | 180 ms, power2.out | 50 ms                |
| Champ textarea         | Apparition              | ScaleY 0.96 → 1, opacité 0 → 1                | 220 ms, power2.out | 80 ms                |
| Texte prérempli        | Affichage               | Opacité 0 → 1                                 | 200 ms, power2.out | 100 ms               |
| Bordure du champ       | Focus                   | Bordure ambre → bleu                          | 180 ms, power2.out | Immédiat             |
| Curseur de saisie      | Focus                   | Positionnement naturel dans le texte          | —                  | Immédiat             |
| Compteur de caractères | Saisie                  | Mise à jour du nombre                         | 150 ms, power2.out | Immédiat             |
| Champ vide invalide    | Validation              | Bordure neutre → ambre, apparition du message | 200 ms, power2.out | Immédiat             |
| Message d'erreur       | Validation              | Opacité 0 → 1, Y -4 → 0                       | 180 ms, power2.out | 0 ms                 |

**prefers-reduced-motion :** Le formulaire apparaît sans translation ni scale. Les messages d'erreur s'affichent directement.

**Règle importante :**

- Le motif doit contenir du texte non vide après suppression des espaces périphériques.
- La décision ne peut pas être envoyée sans motif.
- L'erreur doit apparaître au niveau du champ.
- Le focus doit être placé dans le champ invalide.

### **C. Poser une question**

Cette option permet au Reviewer de demander une information complémentaire.

| Élément                | Déclencheur | Animation (départ → arrivée) | Durée et easing    | Délai / enchaînement |
| ---------------------- | ----------- | ---------------------------- | ------------------ | -------------------- |
| Formulaire de question | Sélection   | Opacité 0 → 1, Y 10 → 0      | 250 ms, power2.out | Immédiat             |
| Champ de question      | Apparition  | Opacité 0 → 1, Y 8 → 0       | 220 ms, power2.out | 50 ms                |
| Champ                  | Focus       | Bordure neutre → bleu        | 180 ms, power2.out | Immédiat             |
| Texte                  | Saisie      | Mise à jour du compteur      | 150 ms, power2.out | Immédiat             |
| Message de validation  | Erreur      | Opacité 0 → 1                | 180 ms, power2.out | Immédiat             |

**prefers-reduced-motion :** Affichage instantané du formulaire, sans translation ni scale.

## **8.5. Transition entre les formulaires**

Lorsqu'on passe de « Demander une correction » à « Valider la tâche », le formulaire de correction ne doit pas rester visible.

| Élément           | Déclencheur         | Animation (départ → arrivée)                    | Durée et easing      | Délai / enchaînement             |
| ----------------- | ------------------- | ----------------------------------------------- | -------------------- | -------------------------------- |
| Ancien formulaire | Changement d'option | Opacité 1 → 0, hauteur vers 0                   | 180 ms, power2.in    | Immédiat                         |
| Nouvel formulaire | Changement d'option | Opacité 0 → 1, hauteur vers sa taille naturelle | 250 ms, power2.out   | Après le changement d'état React |
| Carte de décision | Changement          | Ajustement de hauteur sans saut                 | 250 ms, power2.inOut | Simultané                        |

**prefers-reduced-motion :** Remplacement direct du formulaire, sans transition de hauteur.

Attention : ne pas utiliser une hauteur fixe. Préférer `autoAlpha` et une gestion de hauteur mesurée ou un système de layout adapté.

# **9. Envoi de la décision**

Le bouton principal est « Envoyer la décision ».

L'envoi est une action métier importante.

Il faut distinguer trois états :

1. État normal.
2. État de traitement.
3. État de succès ou d'échec.

## **9.1. Interaction sur le bouton**

| Élément               | Déclencheur                    | Animation (départ → arrivée)                  | Durée et easing               | Délai / enchaînement             |
| --------------------- | ------------------------------ | --------------------------------------------- | ----------------------------- | -------------------------------- |
| Bouton                | Survol                         | Bleu normal → bleu légèrement renforcé        | 180 ms, power2.out            | Immédiat                         |
| Bouton                | Appui                          | Scale 1 → 0.98                                | 150 ms, power2.out            | Immédiat                         |
| Bouton                | Relâchement                    | Scale 0.98 → 1                                | 150 ms, power2.out            | Immédiat                         |
| Bouton                | Validation réussie côté client | Texte normal → état de traitement             | 200 ms, power2.out            | Requête immédiatement déclenchée |
| Spinner               | Traitement                     | Rotation continue                             | 150 ms par rotation, linéaire | Pendant la requête               |
| Texte du bouton       | Traitement                     | « Envoyer la décision » → « Envoi en cours… » | 180 ms, power2.out            | Simultanément                    |
| Bouton                | Succès                         | Fond bleu → vert doux                         | 200 ms, power2.out            | À réception du succès            |
| Icône de confirmation | Succès                         | Scale 0.5 → 1, opacité 0 → 1                  | 250 ms, back.out(1.4)         | 0 ms                             |
| Texte du bouton       | Succès                         | « Envoi en cours… » → « Décision envoyée »    | 180 ms, power2.out            | Simultanément                    |

**prefers-reduced-motion :** Le spinner animé est remplacé par un indicateur statique de chargement. Les changements de texte et de couleur sont instantanés.

### **9.2. Règles fonctionnelles de soumission**

- Le clic déclenche immédiatement la validation côté client.
- Si la validation est correcte, la requête part sans attendre aucune animation.
- Le bouton passe en état de traitement.
- Les doubles soumissions sont empêchées.
- Les autres contrôles du formulaire peuvent être temporairement désactivés.
- En cas de succès, l'état React est actualisé avec la réponse serveur.

**Important :** Le verrouillage du bouton ne doit pas bloquer le reste de l'application.

# **10. Confirmation et retour à la file des revues**

Après réception de la confirmation serveur, le Reviewer doit obtenir un retour clair.

Le retour à la file peut être automatique ou proposé via une action explicite.

Je recommande une confirmation courte, puis un retour automatique vers la file avec la tâche suivante si la navigation séquentielle est activée.

## **10.1. Confirmation**

| Élément                     | Déclencheur                      | Animation (départ → arrivée)       | Durée et easing       | Délai / enchaînement |
| --------------------------- | -------------------------------- | ---------------------------------- | --------------------- | -------------------- |
| Bouton de soumission        | Succès serveur                   | État de chargement → état confirmé | 200 ms, power2.out    | Immédiat             |
| Icône de succès             | Confirmation                     | Scale 0.5 → 1.1 → 1                | 350 ms, back.out(1.4) | 0 ms                 |
| Message de confirmation     | Confirmation                     | Opacité 0 → 1, Y 8 → 0             | 250 ms, power2.out    | 50 ms                |
| Carte de confirmation       | Confirmation                     | Scale 0.97 → 1, opacité 0 → 1      | 300 ms, back.out(1.2) | 0 ms                 |
| Bouton « Retour à la file » | Confirmation                     | Opacité 0 → 1                      | 200 ms, power2.out    | 150 ms               |
| Bouton « Tâche suivante »   | Confirmation si une tâche existe | Opacité 0 → 1, Y 6 → 0             | 250 ms, power2.out    | 180 ms               |

**prefers-reduced-motion :** La confirmation apparaît directement, sans rebond ni déplacement. Les boutons sont immédiatement accessibles.

## **10.2. Retour automatique à la file**

| Élément           | Déclencheur | Animation (départ → arrivée) | Durée et easing    | Délai / enchaînement       |
| ----------------- | ----------- | ---------------------------- | ------------------ | -------------------------- |
| Contenu principal | Navigation  | Opacité 1 → 0                | 180 ms, power2.in  | Après confirmation serveur |
| Colonne critères  | Navigation  | Opacité 1 → 0                | 150 ms, power2.in  | Simultané                  |
| Colonne preuves   | Navigation  | Opacité 1 → 0                | 150 ms, power2.in  | Simultané                  |
| Colonne décision  | Navigation  | Opacité 1 → 0                | 150 ms, power2.in  | Simultané                  |
| Sidebar           | Navigation  | Reste visible                | —                  | —                          |
| File des revues   | Arrivée     | Opacité 0 → 1                | 250 ms, power2.out | Après montage              |
| Tâche suivante    | Arrivée     | Y 12 → 0, opacité 0 → 1      | 300 ms, power3.out | 80 ms                      |

**prefers-reduced-motion :** Remplacement immédiat du contenu, sans translation ni fondu.

**Règle :** La tâche suivante doit être déterminée par le backend ou par la file actualisée. Ne jamais supposer qu'il existe une prochaine tâche.

# **11. Erreurs et états exceptionnels**

L'écran doit gérer les erreurs de manière discrète, claire et non punitive.

Les erreurs doivent être localisées à l'élément concerné.

## **11.1. Erreurs de validation**

| Élément             | Déclencheur           | Animation (départ → arrivée)               | Durée et easing    | Délai / enchaînement |
| ------------------- | --------------------- | ------------------------------------------ | ------------------ | -------------------- |
| Champ motif vide    | Clic sur envoyer      | Bordure neutre → ambre                     | 180 ms, power2.out | Immédiat             |
| Message obligatoire | Validation            | Opacité 0 → 1, Y -4 → 0                    | 180 ms, power2.out | Immédiat             |
| Focus du champ      | Validation échouée    | Déplacement du focus                       | Sans délai animé   | Immédiat             |
| Bouton envoyer      | Validation échouée    | Retour à l'état normal                     | 150 ms, power2.out | Immédiat             |
| Champ invalide      | Modification du texte | Bordure ambre → neutre ou bleu selon focus | 180 ms, power2.out | Immédiat             |

**prefers-reduced-motion :** Les bordures et messages changent instantanément. Aucun déplacement du champ.

## **11.2. Erreurs réseau**

| Élément              | Déclencheur        | Animation (départ → arrivée)  | Durée et easing                      | Délai / enchaînement      |
| -------------------- | ------------------ | ----------------------------- | ------------------------------------ | ------------------------- |
| Bouton de soumission | Erreur serveur     | État chargement → état normal | 180 ms, power2.out                   | Dès réception de l'erreur |
| Message d'erreur     | Erreur réseau      | Opacité 0 → 1, Y 8 → 0        | 250 ms, power2.out                   | Immédiat                  |
| Icône d'information  | Erreur             | Scale 0.8 → 1                 | 180 ms, back.out(1.2)                | 0 ms                      |
| Bouton réessayer     | Erreur récupérable | Opacité 0 → 1                 | 200 ms, power2.out                   | 50 ms                     |
| Formulaire           | Erreur             | Conserver les valeurs saisies | Aucune animation de réinitialisation | Immédiat                  |

**prefers-reduced-motion :** Messages et boutons apparaissent directement. Le formulaire reste inchangé.

Exemple de message :

« La décision n'a pas pu être envoyée. Vérifiez votre connexion et réessayez. »

Il ne faut jamais effacer le motif de correction à la suite d'une erreur réseau.

## **11.3. Erreurs de chargement des preuves**

| Élément          | Déclencheur                | Animation (départ → arrivée)    | Durée et easing    | Délai / enchaînement |
| ---------------- | -------------------------- | ------------------------------- | ------------------ | -------------------- |
| Miniature        | Échec de chargement        | Remplacement par un placeholder | 200 ms, power2.out | Immédiat             |
| Icône d'erreur   | Échec                      | Opacité 0 → 1                   | 180 ms, power2.out | Simultané            |
| Texte d'erreur   | Échec                      | Opacité 0 → 1                   | 200 ms, power2.out | 50 ms                |
| Bouton réessayer | Échec                      | Opacité 0 → 1                   | 200 ms, power2.out | 100 ms               |
| Miniature        | Nouvelle tentative réussie | Opacité 0 → 1                   | 250 ms, power2.out | Après chargement     |

**prefers-reduced-motion :** Remplacement instantané du placeholder et affichage immédiat du contenu disponible.

# **12. Squelettes de chargement**

Les squelettes doivent apparaître lorsque les données ne sont pas encore disponibles.

Ils ne doivent pas empêcher l'affichage de la structure principale de la page.

Les éléments concernés :

- Informations de soumission.
- Critères.
- Preuves.
- Miniatures.
- Historique.
- Informations de version.

## **12.1. Squelettes de la page**

| Élément                       | Déclencheur           | Animation (départ → arrivée)        | Durée et easing    | Délai / enchaînement |
| ----------------------------- | --------------------- | ----------------------------------- | ------------------ | -------------------- |
| Squelette du titre            | Chargement            | Bloc gris clair visible             | —                  | Immédiat             |
| Squelette de l'avatar         | Chargement            | Cercle gris clair                   | —                  | Immédiat             |
| Squelette des critères        | Chargement            | Trois lignes gris clair             | —                  | Immédiat             |
| Squelette des preuves         | Chargement            | Blocs de contenu gris clair         | —                  | Immédiat             |
| Squelette du panneau décision | Chargement            | Trois cartes simplifiées            | —                  | Immédiat             |
| Shimmer des squelettes        | Chargement            | Dégradé lumineux traversant le bloc | 600 ms, linear     | Boucle indépendante  |
| Contenu réel                  | Réception des données | Opacité 0 → 1                       | 250 ms, power2.out | Dès disponibilité    |
| Squelette                     | Réception des données | Opacité 1 → 0                       | 180 ms, power2.in  | Simultanément        |
| Miniature                     | Chargement image      | Placeholder → image                 | 250 ms, power2.out | Dès disponibilité    |

**prefers-reduced-motion :** Désactiver le shimmer. Conserver des blocs statiques avec une teinte légèrement différente du fond. Afficher le contenu dès disponibilité.

### **12.2. Règles de gestion**

- Ne pas afficher de squelette si les données sont déjà en cache.
- Ne pas faire disparaître tous les squelettes en même temps si les données arrivent progressivement.
- Chaque section doit pouvoir se charger indépendamment.
- Les erreurs de chargement ne doivent pas bloquer les autres sections.
- Les squelettes doivent conserver les dimensions du contenu final pour éviter les changements de mise en page.

# **13. Retours d'action — Toasts et notifications**

Les toasts doivent être utilisés pour les actions secondaires et les retours d'information.

Exemples :

- Lien copié.
- Téléchargement démarré.
- Aperçu indisponible.
- Version sélectionnée.
- Décision envoyée.
- Erreur de connexion.

## **13.1. Apparition des toasts**

| Élément            | Déclencheur  | Animation (départ → arrivée) | Durée et easing         | Délai / enchaînement |
| ------------------ | ------------ | ---------------------------- | ----------------------- | -------------------- |
| Conteneur toast    | Notification | Opacité 0 → 1, Y -12 → 0     | 250 ms, power3.out      | Immédiat             |
| Icône              | Apparition   | Scale 0.8 → 1                | 180 ms, back.out(1.2)   | 30 ms                |
| Titre              | Apparition   | Opacité 0 → 1                | 180 ms, power2.out      | 50 ms                |
| Description        | Apparition   | Opacité 0 → 1                | 180 ms, power2.out      | 80 ms                |
| Barre de durée     | Apparition   | ScaleX 1 → 0                 | Selon durée d'affichage | Simultanément        |
| Fermeture du toast | Fin de durée | Opacité 1 → 0, Y 0 → -8      | 200 ms, power2.in       | À expiration         |

**prefers-reduced-motion :** Toast affiché et masqué sans translation. La barre de durée peut être statique ou supprimée.

### **13.2. Durées de notification**

| Type          | Durée d'affichage |
| ------------- | ----------------- |
| Information   | 3 000 ms          |
| Succès        | 3 500 ms          |
| Copie de lien | 2 500 ms          |
| Avertissement | 4 000 ms          |
| Erreur        | 5 000 ms          |

Une erreur importante liée à la soumission ne doit pas disparaître automatiquement si cela risque de faire perdre une information utile.

### **13.3. Exemples de messages**

| Action                | Message                                                |
| --------------------- | ------------------------------------------------------ |
| Copie d'un lien       | Lien copié dans le presse-papiers.                     |
| Téléchargement        | Téléchargement démarré.                                |
| Changement de version | Version v1 affichée.                                   |
| Soumission réussie    | Décision enregistrée avec succès.                      |
| Erreur réseau         | Impossible de communiquer avec le serveur.             |
| Aperçu indisponible   | L'aperçu de ce fichier est momentanément indisponible. |

# **14. Micro-interactions générales**

Ces animations concernent les interactions répétées dans l'ensemble de l'écran.

Elles doivent rester subtiles.

## **14.1. Boutons**

| Élément           | Déclencheur   | Animation (départ → arrivée)        | Durée et easing    | Délai / enchaînement |
| ----------------- | ------------- | ----------------------------------- | ------------------ | -------------------- |
| Bouton primaire   | Survol        | Couleur normale → couleur renforcée | 180 ms, power2.out | Immédiat             |
| Bouton secondaire | Survol        | Fond blanc → gris pâle              | 180 ms, power2.out | Immédiat             |
| Bouton            | Appui         | Scale 1 → 0.97                      | 120 ms, power2.out | Immédiat             |
| Bouton            | Relâchement   | Scale 0.97 → 1                      | 150 ms, power2.out | Immédiat             |
| Bouton désactivé  | Désactivation | Opacité 1 → 0.55                    | 180 ms, power2.out | Immédiat             |
| Bouton réactivé   | Activation    | Opacité 0.55 → 1                    | 180 ms, power2.out | Immédiat             |

**prefers-reduced-motion :** Pas de scale. Les changements de couleur et d'opacité restent autorisés.

## **14.2. Champs de saisie**

| Élément          | Déclencheur    | Animation (départ → arrivée)       | Durée et easing    | Délai / enchaînement      |
| ---------------- | -------------- | ---------------------------------- | ------------------ | ------------------------- |
| Bordure          | Focus          | Gris → bleu                        | 180 ms, power2.out | Immédiat                  |
| Bordure          | Perte du focus | Bleu → gris                        | 180 ms, power2.out | Immédiat                  |
| Fond             | Focus          | Blanc → bleu très pâle             | 180 ms, power2.out | Immédiat                  |
| Label flottant   | Focus          | Position initiale → position haute | 180 ms, power2.out | Si ce pattern est utilisé |
| Message d'aide   | Focus          | Opacité 0 → 1                      | 180 ms, power2.out | 50 ms                     |
| Message d'erreur | Validation     | Opacité 0 → 1                      | 180 ms, power2.out | Immédiat                  |

**prefers-reduced-motion :** Changements directs des couleurs et affichage instantané des messages.

## **14.3. Cartes et surfaces interactives**

| Élément              | Déclencheur | Animation (départ → arrivée)              | Durée et easing       | Délai / enchaînement |
| -------------------- | ----------- | ----------------------------------------- | --------------------- | -------------------- |
| Carte interactive    | Survol      | Ombre légère → ombre légèrement renforcée | 200 ms, power2.out    | Immédiat             |
| Carte sélectionnable | Survol      | Bordure neutre → bordure accentuée        | 180 ms, power2.out    | Immédiat             |
| Carte sélectionnée   | Clic        | Fond neutre → fond coloré léger           | 220 ms, power2.out    | Immédiat             |
| Icône interactive    | Survol      | Scale 1 → 1.05                            | 180 ms, power2.out    | Immédiat             |
| Icône interactive    | Clic        | Scale 1 → 0.9 → 1                         | 180 ms, back.out(1.2) | Immédiat             |

**prefers-reduced-motion :** Supprimer les transformations. Garder les changements de fond et de bordure.

## **14.4. Icônes et indicateurs**

| Élément              | Déclencheur  | Animation (départ → arrivée) | Durée et easing       | Délai / enchaînement |
| -------------------- | ------------ | ---------------------------- | --------------------- | -------------------- |
| Icône lien           | Survol       | Couleur secondaire → bleu    | 180 ms, power2.out    | Immédiat             |
| Icône téléchargement | Clic         | Translation Y 0 → 2 → 0      | 180 ms, power2.out    | Immédiat             |
| Icône document       | Survol       | Opacité 0.8 → 1              | 180 ms, power2.out    | Immédiat             |
| Icône validation     | Confirmation | Scale 0.8 → 1                | 200 ms, back.out(1.3) | Immédiat             |
| Icône historique     | Survol       | Couleur secondaire → bleu    | 180 ms, power2.out    | Immédiat             |

**prefers-reduced-motion :** Conserver uniquement les changements de couleur et d'opacité.

# **15. Carte « Revues précédentes »**

Cette carte permet au Reviewer de consulter les décisions précédentes.

Entrée existante :

« 7 déc. — Correction demandée par Marc Koffi : Le PDF ne contient pas la feuille de route. »

### **Tableau — Animation de l'historique**

| Élément                  | Déclencheur        | Animation (départ → arrivée) | Durée et easing       | Délai / enchaînement |
| ------------------------ | ------------------ | ---------------------------- | --------------------- | -------------------- |
| Carte historique         | Apparition         | Opacité 0 → 1, Y 12 → 0      | 300 ms, power2.out    | 200 ms               |
| Icône historique         | Apparition         | Scale 0.85 → 1               | 200 ms, back.out(1.2) | 50 ms                |
| Titre                    | Apparition         | Opacité 0 → 1                | 200 ms, power2.out    | 70 ms                |
| Ligne historique         | Apparition         | Opacité 0 → 1, Y 8 → 0       | 250 ms, power2.out    | 100 ms               |
| Indicateur chronologique | Apparition         | Scale 0.7 → 1                | 200 ms, back.out(1.2) | 130 ms               |
| Texte de décision        | Apparition         | Opacité 0 → 1                | 250 ms, power2.out    | 150 ms               |
| Carte                    | Survol             | Bordure légèrement renforcée | 180 ms, power2.out    | Immédiat             |
| Détail historique        | Clic si disponible | Ouverture du détail          | 250 ms, power2.out    | Immédiat             |

**prefers-reduced-motion :** Tous les éléments apparaissent directement, sans déplacement ni scale.

# **16. Gestion responsive et comportement mobile**

Même si la maquette de référence est en 1536 × 1024, le système Motion doit rester cohérent sur les autres tailles d'écran.

### **16.1. Desktop — 1200 px et plus**

- Trois colonnes.
- Panneau de décision sticky.
- Animations d'entrée orchestrées.
- Visionneuse en fenêtre centrée.
- Comparaison en deux colonnes.

### **16.2. Tablette — 768 à 1199 px**

- Deux colonnes possibles.
- Le panneau de décision peut passer sous les preuves.
- Les animations d'entrée restent présentes, mais avec moins de décalage.
- La visionneuse occupe davantage de largeur.

### **16.3. Mobile — moins de 768 px**

- Une seule colonne.
- Critères, preuves et décision empilés.
- Le panneau de décision n'est plus sticky.
- Les animations sont plus courtes et moins nombreuses.
- La visionneuse utilise presque toute la hauteur disponible.

### **Tableau — Adaptation des animations**

| Élément             | Déclencheur            | Animation (départ → arrivée) | Durée et easing    | Délai / enchaînement |
| ------------------- | ---------------------- | ---------------------------- | ------------------ | -------------------- |
| Colonne gauche      | Entrée mobile          | Y 10 → 0, opacité 0 → 1      | 250 ms, power2.out | 0 ms                 |
| Colonne centrale    | Entrée mobile          | Y 10 → 0, opacité 0 → 1      | 250 ms, power2.out | 70 ms                |
| Colonne droite      | Entrée mobile          | Y 10 → 0, opacité 0 → 1      | 250 ms, power2.out | 140 ms               |
| Carte de preuve     | Survol tactile / appui | Feedback de fond             | 150 ms, power2.out | Immédiat             |
| Visionneuse         | Ouverture              | Opacité 0 → 1                | 200 ms, power2.out | Immédiat             |
| Formulaire décision | Sélection              | Opacité 0 → 1                | 220 ms, power2.out | Immédiat             |

**prefers-reduced-motion :** Tous les déplacements sont supprimés, les délais d'orchestration sont ramenés à zéro et les contenus apparaissent immédiatement.

# **17. Architecture technique React + GSAP**

Je recommande de séparer les animations en composants et hooks indépendants.

## **17.1. Structure de composants**

```
TaskReviewPage
│
├── TaskReviewHeader
│   ├── Breadcrumb
│   ├── TaskTitle
│   ├── SubmissionStatus
│   ├── SubmissionVersionSelector
│   └── SubmissionMetadata
│
├── TaskReviewLayout
│   │
│   ├── SuccessCriteriaPanel
│   │   ├── CriteriaList
│   │   ├── CriteriaItem
│   │   └── AssignedMessage
│   │
│   ├── EvidencePanel
│   │   ├── EvidenceGroup
│   │   ├── EvidenceItem
│   │   ├── EvidencePreview
│   │   ├── EvidenceProgress
│   │   ├── FileViewer
│   │   └── VersionComparison
│   │
│   └── DecisionPanel
│       ├── DecisionOption
│       ├── DecisionForm
│       ├── DecisionComment
│       ├── SubmitDecisionButton
│       └── PreviousReviews
│
├── DecisionConfirmation
├── ToastContainer
└── ErrorBoundary
```

## **17.2. Hooks Motion recommandés**

| Hook                  | Responsabilité                           |
| --------------------- | ---------------------------------------- |
| `usePageEntrance`     | Orchestration de l'entrée de la page     |
| `useHeaderMotion`     | Animation de l'en-tête                   |
| `useCriteriaMotion`   | Apparition et interactions des critères  |
| `useEvidenceMotion`   | Animation des groupes et des preuves     |
| `useViewerMotion`     | Ouverture et fermeture de la visionneuse |
| `useComparisonMotion` | Comparaison des versions                 |
| `useDecisionMotion`   | Sélection et affichage des formulaires   |
| `useSubmissionMotion` | États du bouton d'envoi                  |
| `useFeedbackMotion`   | Confirmations et erreurs                 |
| `useToastMotion`      | Notifications                            |
| `useReducedMotion`    | Respect des préférences système          |

## **17.3. Exemple de timeline principale**

Voici une base d'implémentation pour l'orchestration de l'entrée.

```

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export function usePageEntrance() {
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        "(prefers-reduced-motion: no-preference)",
        () => {
          const tl = gsap.timeline();

          tl.fromTo(
            ".review-header",
            { y: 12, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.3,
              ease: "power3.out",
            }
          );

          tl.fromTo(
            ".review-title",
            { y: 16, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.35,
              ease: "power3.out",
            },
            "-=0.15"
          );

          tl.fromTo(
            ".review-column",
            { y: 18, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.4,
              stagger: 0.07,
              ease: "power3.out",
            },
            "-=0.1"
          );

          return () => tl.kill();
        }
      );

      mm.add(
        "(prefers-reduced-motion: reduce)",
        () => {
          gsap.set(
            ".review-header, .review-title, .review-column",
            {
              clearProps: "all",
              autoAlpha: 1,
            }
          );
        }
      );

      return () => mm.revert();
    }, root);

    return () => ctx.revert();
  }, []);

  return rootRef;
}

```

## **17.4. Bonnes pratiques GSAP**

**A. Utiliser&#x20;**`gsap.context()`

Toutes les animations doivent être rattachées à leur composant pour éviter les animations résiduelles après démontage.

**B. Utiliser&#x20;**`gsap.matchMedia()`

Cette fonction permet de gérer :

- Les préférences de mouvement.
- Les différences desktop/mobile.
- Les animations spécifiques à chaque breakpoint.

**C. Utiliser&#x20;**`autoAlpha`

Pour les éléments qui doivent disparaître visuellement et ne plus être interactifs, préférer `autoAlpha` à `opacity` seul.

**D. Éviter les animations de propriétés coûteuses**

Privilégier :

- `transform`.
- `opacity`.
- `clip-path` avec parcimonie.

Éviter d'animer continuellement :

- `width`.
- `height`.
- `top`.
- `left`.
- `box-shadow` avec de fortes variations.

**E. Nettoyer les timelines**

Lorsqu'un composant disparaît, toutes ses animations doivent être arrêtées et nettoyées.

**F. Respecter l'état React**

GSAP anime l'interface, mais React reste responsable de l'état métier.

Ne jamais utiliser GSAP comme source de vérité pour :

- Le choix de décision.
- Le motif de correction.
- La version active.
- Le statut des preuves.
- La progression des critères.
- Le statut d'envoi.

# **18. Synchronisation Motion et données métier**

Cette section est particulièrement importante : l'animation ne doit jamais donner une information différente de la réalité métier.

| Événement métier       | État React                 | Réaction Motion                       |
| ---------------------- | -------------------------- | ------------------------------------- |
| Chargement de la tâche | `isLoading = true`         | Affichage des squelettes              |
| Tâche chargée          | `isLoading = false`        | Apparition du contenu                 |
| Sélection de v1        | `selectedVersion = "v1"`   | Déplacement de l'indicateur           |
| Sélection de v2        | `selectedVersion = "v2"`   | Déplacement de l'indicateur           |
| Preuve disponible      | `status = "submitted"`     | Badge vert visible                    |
| Aperçu demandé         | `viewerOpen = true`        | Ouverture de la visionneuse           |
| Comparaison demandée   | `comparisonOpen = true`    | Ouverture du comparateur              |
| Critère vérifié        | `checked = true`           | Animation de la case                  |
| Décision correction    | `decision = "correction"`  | Affichage du formulaire obligatoire   |
| Décision validation    | `decision = "approve"`     | Affichage du formulaire correspondant |
| Envoi démarré          | `isSubmitting = true`      | Spinner et bouton désactivé           |
| Envoi réussi           | `submitStatus = "success"` | Confirmation                          |
| Envoi échoué           | `submitStatus = "error"`   | Message d'erreur                      |
| Nouvelle tentative     | `isSubmitting = true`      | Retour au chargement                  |

# **19. Matrice globale des durées**

Cette matrice sert de référence lors de l'implémentation et de la revue du code.

| Catégorie                   | Durée recommandée | Easing        |
| --------------------------- | ----------------- | ------------- |
| Micro-interactions          | 150–180 ms        | power2.out    |
| Focus et hover              | 150–200 ms        | power2.out    |
| Apparition d'un élément     | 200–300 ms        | power2.out    |
| Apparition d'une carte      | 250–350 ms        | power3.out    |
| Changement de sélection     | 180–250 ms        | power2.out    |
| Ouverture d'un panneau      | 250–350 ms        | power3.out    |
| Ouverture d'une visionneuse | 250–350 ms        | power3.out    |
| Comparaison de versions     | 250–350 ms        | power2.inOut  |
| Confirmation                | 250–350 ms        | back.out(1.3) |
| Erreur                      | 180–250 ms        | power2.out    |
| Toast                       | 200–250 ms        | power3.out    |
| Fermeture d'un panneau      | 150–200 ms        | power2.in     |

Aucune animation individuelle ne doit dépasser 600 ms.

Les animations en boucle (spinner notamment) constituent une exception de durée totale, mais chaque cycle doit rester fluide et court.

# **20. Checklist de validation avant livraison**

**Validation de l'implémentation**

0/18

**Entrée de page**

Les trois colonnes apparaissent dans le bon ordre, sans flash initial.

**Performance**

Les requêtes démarrent sans attendre les timelines GSAP.

**Versions**

Le passage de v1 à v2 ne réinitialise pas la décision.

**Preuves**

Chaque preuve possède ses propres états de chargement, succès et erreur.

**Visionneuse**

Ouverture, fermeture, focus clavier et touche Échap fonctionnent.

**Comparaison**

Les différences entre les versions sont identifiables.

**Critères**

Les cases et le compteur sont synchronisés avec React.

**Décision**

Les trois options présentent leurs formulaires respectifs.

**Motif obligatoire**

Une correction ne peut pas être envoyée avec un motif vide.

**Soumission**

Les doubles soumissions sont empêchées.

**Confirmation**

La confirmation n'apparaît qu'après le succès serveur.

**Navigation**

Le retour à la file tient compte de la tâche suivante réellement disponible.

**Erreurs**

Les valeurs saisies sont conservées après un échec.

**Toasts**

Les notifications sont lisibles et ne masquent pas les contrôles.

**Responsive**

Les animations restent cohérentes sur tablette et mobile.

**Accessibilité**

Les animations respectent prefers-reduced-motion.

**Nettoyage**

Les timelines sont correctement détruites au démontage.

**Interactions**

Aucune animation ne bloque le clavier ou la souris.

# **21. Recommandation finale d'implémentation**

Pour cet écran, je recommande une architecture Motion basée sur trois niveaux :

| Niveau                        | Responsabilité                                        | Priorité   |
| ----------------------------- | ----------------------------------------------------- | ---------- |
| Niveau 1 — Page               | Entrée orchestrée et structure générale               | Essentiel  |
| Niveau 2 — Composants         | Preuves, critères, décision, visionneuse, comparaison | Essentiel  |
| Niveau 3 — Micro-interactions | Hover, focus, feedback, toasts                        | Secondaire |

**Les trois animations les plus importantes de cet écran sont :**

1. **L'entrée orchestrée :** elle donne immédiatement une impression de qualité et permet au Reviewer de comprendre la structure de l'écran.
2. **La visionneuse et la comparaison :** elles rendent l'examen des preuves agréable et efficace, sans quitter le contexte de la tâche.
3. **Le processus de décision :** la sélection, la saisie du motif, l'envoi et la confirmation doivent former une expérience cohérente et rassurante.

Le principe directeur reste le même : **l'interface doit toujours répondre immédiatement à l'utilisateur ; GSAP doit rendre les transitions plus agréables, jamais rendre les actions plus lentes.**
