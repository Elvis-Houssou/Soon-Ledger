# **SPÉCIFICATION MOTION — ÉCRAN 15**

## **SOON LEDGER — Proposer une preuve alternative**



React + GSAP

Light mode

Desktop 1536 × 1024



## **1. Direction artistique et principes d'animation**

L'écran 15 permet à un collaborateur de proposer une preuve différente de celle initialement demandée pour une tâche. La proposition doit ensuite être acceptée ou refusée par le responsable de la tâche.

L'expérience doit communiquer trois choses :

- La démarche est simple et rapide.
- La proposition ne remplace pas automatiquement l'exigence initiale.
- La décision appartient au relecteur.

L'animation doit rester professionnelle, discrète et fluide. Aucun mouvement spectaculaire, aucune animation punitive.

### **1.1. Configuration globale**

| Paramètre                          | Valeur recommandée                     |
| ---------------------------------- | -------------------------------------- |
| Bibliothèque                       | GSAP 3                                 |
| Intégration React                  | `@gsap/react`                          |
| Plugin principal                   | `useGSAP()`                            |
| Plugins complémentaires            | `Flip`, `ScrollToPlugin` si nécessaire |
| Easing principal                   | `power2.out`                           |
| Easing secondaire                  | `power3.out`                           |
| Easing de confirmation             | `back.out(1.3)`                        |
| Easing de fermeture                | `power2.in`                            |
| Durée minimale                     | 150 ms                                 |
| Durée maximale                     | 600 ms                                 |
| Animation des micro-interactions   | 150–250 ms                             |
| Animation des composants           | 200–350 ms                             |
| Animation des transitions majeures | 350–500 ms                             |

### **1.2. Variables motion**

Centraliser les paramètres pour garantir la cohérence de toutes les interactions.

```
export const motion = {
  duration: {
    instant: 0.15,
    fast: 0.2,
    normal: 0.28,
    medium: 0.35,
    slow: 0.45,
    modal: 0.5,
  },

  ease: {
    standard: "power2.out",
    smooth: "power3.out",
    enter: "power3.out",
    exit: "power2.in",
    confirm: "back.out(1.3)",
  },

  stagger: {
    small: 0.04,
    normal: 0.07,
    large: 0.1,
  },
};
```

Toutes les durées sont exprimées en secondes dans GSAP.

# **2. Ouverture de la fenêtre modale**

L'ouverture doit donner une impression de continuité avec la page de détail de la tâche.

La page arrière-plan reste identifiable, mais perd progressivement en importance visuelle.

[Create New Task PopUp by WeCraft on Dribbble](https://images.openai.com/static-rsc-4/PQketThmT3JMq-IxI9WylqgvkWIREAUvO1GLTk3n-yumHB2-j744xo43yhFT3aYswcES4KPpLnXhNNHbBA1AnFSNS5VAgeA80xMSPOllkSDOO4M5NzzGHc1bZ7JrnKWUt0RiQ8Fcir1zFQf-ABzuaYLLzhs02NHOQn5EarBdYVA?purpose=inline)

[dribbble.com](https://dribbble.com/shots/20565391-Create-New-Task-PopUp?utm_source=chatgpt.com)

### **2.1. Overlay et arrière-plan**

| Élément           | Déclencheur            | Animation (départ → arrivée)                             | Durée et easing          | Délai / enchaînement        |
| ----------------- | ---------------------- | -------------------------------------------------------- | ------------------------ | --------------------------- |
| Overlay           | Ouverture de la modale | Opacité 0 → 1 ; fond transparent → `rgba(11,18,32,0.30)` | 300 ms — power2.out      | Immédiat                    |
| Flou arrière-plan | Ouverture              | `filter: blur(0px)` → `blur(3px)`                        | 350 ms — power2.out      | En parallèle de l'overlay   |
| Page arrière-plan | Ouverture              | Saturation 100 % → 85 %                                  | 300 ms — power2.out      | En parallèle                |
| Scroll de la page | Ouverture              | Verrouillage du scroll arrière-plan                      | Immédiat, sans animation | Dès activation de la modale |

### **2.2. Conteneur principal**

| Élément            | Déclencheur    | Animation (départ → arrivée)        | Durée et easing     | Délai / enchaînement |
| ------------------ | -------------- | ----------------------------------- | ------------------- | -------------------- |
| Fenêtre modale     | Overlay activé | Opacité 0 → 1                       | 250 ms — power2.out | 50 ms                |
| Position verticale | Ouverture      | `y: 24px` → `y: 0`                  | 400 ms — power3.out | 30 ms                |
| Échelle            | Ouverture      | `scale: 0.97` → `scale: 1`          | 400 ms — power3.out | 30 ms                |
| Ombre              | Ouverture      | Ombre légère → ombre finale diffuse | 350 ms — power2.out | En parallèle         |
| Bordure            | Ouverture      | Transparence → `#E2E8F0`            | 250 ms — power2.out | 100 ms               |

Le conteneur doit conserver son rayon de 16 px.

### **2.3. Entrée des sections**

Les éléments doivent apparaître dans un ordre logique, sans attendre la fin de chaque animation pour devenir utilisables.

| Élément                 | Déclencheur          | Animation (départ → arrivée)  | Durée et easing     | Délai / enchaînement |
| ----------------------- | -------------------- | ----------------------------- | ------------------- | -------------------- |
| Titre et bouton fermer  | Modale ouverte       | Opacité 0 → 1 ; `y: 8px` → 0  | 250 ms — power2.out | 100 ms               |
| Carte de rappel         | Titre lancé          | Opacité 0 → 1 ; `y: 12px` → 0 | 300 ms — power3.out | 140 ms               |
| Label du type de preuve | Carte lancée         | Opacité 0 → 1                 | 200 ms — power2.out | 190 ms               |
| Sélecteur de type       | Label lancé          | Opacité 0 → 1 ; `y: 10px` → 0 | 300 ms — power3.out | 220 ms               |
| Champ intitulé          | Sélecteur lancé      | Opacité 0 → 1 ; `y: 10px` → 0 | 280 ms — power2.out | 270 ms               |
| Zone de justification   | Intitulé lancé       | Opacité 0 → 1 ; `y: 10px` → 0 | 280 ms — power2.out | 320 ms               |
| Encadré informatif      | Justification lancée | Opacité 0 → 1 ; `y: 8px` → 0  | 280 ms — power2.out | 370 ms               |
| Pied de modale          | Encadré lancé        | Opacité 0 → 1 ; `y: 8px` → 0  | 300 ms — power2.out | 420 ms               |

**Préférences d'accessibilité :** avec `prefers-reduced-motion: reduce`, supprimer les déplacements, les changements d'échelle et les séquences décalées. Afficher immédiatement les éléments avec une transition d'opacité de 150 ms maximum.

# **3. Rappel de l'exigence d'origine**

Cette carte est importante : elle rappelle précisément quelle exigence le collaborateur souhaite remplacer.

Contenu :

- Icône document.
- « Support de présentation PDF ».
- Badge « Toutes requises ».
- Consigne : « PDF de la présentation remise au client ».

### **Animations**

| Élément               | Déclencheur           | Animation (départ → arrivée)     | Durée et easing        | Délai / enchaînement      |
| --------------------- | --------------------- | -------------------------------- | ---------------------- | ------------------------- |
| Carte                 | Entrée dans la modale | Opacité 0 → 1 ; `y: 12px` → 0    | 300 ms — power3.out    | Selon séquence principale |
| Icône document        | Entrée de la carte    | Opacité 0 → 1 ; `scale: 0.9` → 1 | 250 ms — power2.out    | 50 ms                     |
| Intitulé              | Entrée de la carte    | Opacité 0 → 1                    | 250 ms — power2.out    | 80 ms                     |
| Badge Toutes requises | Entrée de la carte    | `scale: 0.9` → 1 ; opacité 0 → 1 | 250 ms — back.out(1.3) | 120 ms                    |
| Consigne              | Entrée de la carte    | Opacité 0 → 1 ; `y: 4px` → 0     | 250 ms — power2.out    | 140 ms                    |
| Carte au survol       | Survol souris         | Fond `#F1F5F9` → `#E9EFF8`       | 200 ms — power2.out    | Immédiat                  |

**Reduced motion :** supprimer les déplacements et échelles ; conserver uniquement une transition de couleur de 150 ms.

# **4. Choix du type de preuve alternative**

Le sélecteur comporte quatre options :

**Lien**

Sélectionné

**Fichier**

**Texte**

**Checklist**

### **4.1. Sélection et changement de type**

| Élément                 | Déclencheur | Animation (départ → arrivée)            | Durée et easing        | Délai / enchaînement |
| ----------------------- | ----------- | --------------------------------------- | ---------------------- | -------------------- |
| Option non sélectionnée | Survol      | Fond blanc → `#F8FAFC`                  | 150 ms — power2.out    | Immédiat             |
| Bordure                 | Survol      | `#CBD5E1` → `#94A3B8`                   | 150 ms — power2.out    | Immédiat             |
| Option sélectionnée     | Clic        | Fond blanc → `#EFF6FF`                  | 200 ms — power2.out    | Immédiat             |
| Bordure sélectionnée    | Clic        | `#CBD5E1` → `#2563EB`                   | 200 ms — power2.out    | En parallèle         |
| Icône                   | Clic        | Opacité 0.75 → 1 ; `scale: 0.95` → 1    | 200 ms — back.out(1.3) | Immédiat             |
| Indicateur de sélection | Changement  | Position précédente → nouvelle position | 250 ms — power3.out    | En parallèle         |
| Texte de l'option       | Clic        | Couleur `#64748B` → `#2563EB`           | 180 ms — power2.out    | Immédiat             |

Utiliser GSAP Flip pour animer l'indicateur de sélection si celui-ci est un élément mobile partagé.

### **4.2. Transition entre les champs**

Chaque type déclenche une zone de saisie spécifique.

| Type      | Contenu attendu                                 |
| --------- | ----------------------------------------------- |
| Lien      | Champ URL et intitulé                           |
| Fichier   | Zone de dépôt, sélection du fichier et intitulé |
| Texte     | Zone de texte et intitulé                       |
| Checklist | Liste d'éléments à renseigner et intitulé       |

| Élément         | Déclencheur            | Animation (départ → arrivée)          | Durée et easing     | Délai / enchaînement               |
| --------------- | ---------------------- | ------------------------------------- | ------------------- | ---------------------------------- |
| Zone précédente | Changement de type     | Opacité 1 → 0 ; `y: 0` → -6px         | 150 ms — power2.in  | Immédiat                           |
| Nouvelle zone   | Changement de type     | Opacité 0 → 1 ; `y: 8px` → 0          | 250 ms — power3.out | Après retrait visuel de l'ancienne |
| Conteneur       | Changement de type     | Hauteur actuelle → hauteur nécessaire | 300 ms — power2.out | En parallèle                       |
| Focus du champ  | Nouvelle zone affichée | Bordure normale → bordure bleue       | 200 ms — power2.out | Après affichage                    |

Important : ne pas vider les données saisies lorsqu'un collaborateur change temporairement de type. Conserver les valeurs dans l'état React par type, sauf suppression explicitement demandée.

**Reduced motion :** pas de transition de hauteur ni de déplacement ; remplacer les zones immédiatement avec une opacité de 150 ms.

# **5. Zone de dépôt de fichier**

Cette section concerne uniquement le type « Fichier ».

Elle doit présenter une expérience similaire à celle d'un outil moderne de gestion documentaire.

### **5.1. État initial**

Zone avec :

- Icône de téléchargement.
- Texte « Glissez-déposez votre fichier ici ».
- Texte secondaire « ou parcourez vos fichiers ».
- Formats autorisés et taille maximale.

| Élément              | Déclencheur | Animation (départ → arrivée)       | Durée et easing        | Délai / enchaînement |
| -------------------- | ----------- | ---------------------------------- | ---------------------- | -------------------- |
| Zone de dépôt        | Affichage   | Opacité 0 → 1 ; `y: 8px` → 0       | 250 ms — power2.out    | À l'affichage        |
| Icône téléchargement | Affichage   | `scale: 0.9` → 1                   | 250 ms — back.out(1.3) | 50 ms                |
| Bordure              | Survol      | Pointillés gris → pointillés bleus | 180 ms — power2.out    | Immédiat             |
| Fond                 | Survol      | `#FFFFFF` → `#EFF6FF`              | 180 ms — power2.out    | En parallèle         |
| Icône                | Survol      | `y: 0` → -3px                      | 200 ms — power2.out    | Immédiat             |
| Texte secondaire     | Survol      | Couleur grise → bleu               | 180 ms — power2.out    | En parallèle         |

### **5.2. Glisser-déposer**

| Élément         | Déclencheur   | Animation (départ → arrivée)                                      | Durée et easing        | Délai / enchaînement        |
| --------------- | ------------- | ----------------------------------------------------------------- | ---------------------- | --------------------------- |
| Conteneur       | `dragenter`   | Bordure grise → bordure bleue épaisse                             | 180 ms — power2.out    | Immédiat                    |
| Fond            | `dragenter`   | Blanc → bleu très pâle                                            | 180 ms — power2.out    | En parallèle                |
| Icône           | `dragenter`   | `scale: 1` → 1.08                                                 | 200 ms — back.out(1.3) | 30 ms                       |
| Texte principal | `dragenter`   | « Glissez-déposez votre fichier ici » → « Déposez votre fichier » | 150 ms — power2.out    | Immédiat                    |
| Conteneur       | `dragleave`   | État actif → état initial                                         | 180 ms — power2.out    | Immédiat                    |
| Conteneur       | `drop` valide | Bordure bleue → bordure verte discrète                            | 200 ms — power2.out    | Après validation du fichier |

La couleur verte reste limitée à l'état de validation positive.

### **5.3. Progression de l'envoi du fichier**

La progression doit refléter le véritable avancement de l'upload, jamais une progression artificielle.

| Élément              | Déclencheur        | Animation (départ → arrivée)         | Durée et easing          | Délai / enchaînement              |
| -------------------- | ------------------ | ------------------------------------ | ------------------------ | --------------------------------- |
| Zone de dépôt        | Upload démarré     | Zone initiale → carte de progression | 250 ms — power2.out      | Dès le début de l'upload          |
| Nom du fichier       | Upload démarré     | Opacité 0 → 1                        | 200 ms — power2.out      | 50 ms                             |
| Barre de progression | Progression réseau | Largeur actuelle → pourcentage réel  | 200 ms — power2.out      | À chaque événement de progression |
| Pourcentage          | Progression réseau | Valeur précédente → nouvelle valeur  | 150 ms — power2.out      | En parallèle                      |
| Icône de chargement  | Upload démarré     | Rotation continue                    | 600 ms par tour — linear | Jusqu'à la fin de l'upload        |
| État terminé         | Upload réussi      | Barre de progression → 100 %         | 250 ms — power2.out      | Dès confirmation serveur          |
| Icône de succès      | Upload réussi      | `scale: 0.7` → 1 ; opacité 0 → 1     | 250 ms — back.out(1.3)   | 50 ms                             |

Le chargement ne doit jamais bloquer les autres champs ou la fermeture de la modale.

### **5.4. Fichier ajouté et retrait**

| Élément        | Déclencheur        | Animation (départ → arrivée)  | Durée et easing        | Délai / enchaînement |
| -------------- | ------------------ | ----------------------------- | ---------------------- | -------------------- |
| Carte fichier  | Upload réussi      | Opacité 0 → 1 ; `y: 8px` → 0  | 250 ms — power3.out    | Immédiat             |
| Icône fichier  | Carte affichée     | `scale: 0.85` → 1             | 200 ms — back.out(1.3) | 50 ms                |
| Nom et taille  | Carte affichée     | Opacité 0 → 1                 | 200 ms — power2.out    | 70 ms                |
| Bouton retirer | Survol de la carte | Opacité 0.7 → 1               | 150 ms — power2.out    | Immédiat             |
| Bouton retirer | Clic               | `scale: 1` → 0.92 → 1         | 180 ms — power2.out    | Immédiat             |
| Carte fichier  | Retrait confirmé   | Opacité 1 → 0 ; hauteur → 0   | 250 ms — power2.in     | Immédiat             |
| Zone de dépôt  | Retrait terminé    | Carte fichier → zone initiale | 250 ms — power2.out    | Après retrait        |

**Reduced motion :** toutes les transitions de déplacement, d'échelle et de hauteur sont supprimées. Les états sont remplacés instantanément avec un fondu de 150 ms maximum. La progression reste représentée par les valeurs réelles.

# **6. Champ de justification obligatoire**

Le champ est particulièrement important : il explique au responsable pourquoi la preuve initialement demandée ne convient pas.

Texte initial :

« Le client a demandé un format partageable et modifiable plutôt qu'un PDF. »

Compteur : `74 / 500`.

### **6.1. Focus et saisie**

| Élément                      | Déclencheur     | Animation (départ → arrivée)          | Durée et easing     | Délai / enchaînement  |
| ---------------------------- | --------------- | ------------------------------------- | ------------------- | --------------------- |
| Bordure du textarea          | Focus           | `#CBD5E1` → `#2563EB`                 | 180 ms — power2.out | Immédiat              |
| Ombre de focus               | Focus           | Aucune → halo bleu discret            | 200 ms — power2.out | En parallèle          |
| Label                        | Focus           | Couleur `#0F172A` → `#2563EB`         | 180 ms — power2.out | Immédiat              |
| Placeholder                  | Première saisie | Opacité 1 → 0                         | 150 ms — power2.out | Automatique           |
| Compteur                     | Saisie          | Valeur précédente → valeur actualisée | 150 ms — power2.out | À chaque modification |
| Compteur proche de la limite | 450 caractères  | Couleur normale → orange discret      | 200 ms — power2.out | À partir de 450       |
| Compteur à la limite         | 500 caractères  | Couleur orange → état limite          | 180 ms — power2.out | À 500                 |
| Bordure                      | Blur            | Bleu → gris normal                    | 180 ms — power2.out | Immédiat              |

### **6.2. Validation du champ**

| Élément          | Déclencheur                             | Animation (départ → arrivée)      | Durée et easing        | Délai / enchaînement |
| ---------------- | --------------------------------------- | --------------------------------- | ---------------------- | -------------------- |
| Bordure          | Champ obligatoire vide après validation | Gris → rouge discret              | 180 ms — power2.out    | Immédiat             |
| Message d'erreur | Champ invalide                          | Opacité 0 → 1 ; `y: -4px` → 0     | 200 ms — power2.out    | 50 ms                |
| Icône d'erreur   | Erreur détectée                         | `scale: 0.8` → 1                  | 180 ms — back.out(1.3) | En parallèle         |
| Message d'erreur | Correction                              | Opacité 1 → 0                     | 150 ms — power2.in     | Dès saisie valide    |
| Bordure          | Correction                              | Rouge → bleu si focus, gris sinon | 180 ms — power2.out    | En parallèle         |

Le compteur ne doit pas provoquer de reflow visuel à chaque caractère. Réserver sa largeur dès le rendu initial.

**Reduced motion :** transitions de couleur uniquement, 150 ms maximum. Pas de déplacement ni de secousse du champ.

# **7. Validation et erreurs globales**

La validation doit être immédiate et explicite.

Il faut distinguer :

1. Champ obligatoire non renseigné.
2. Format de lien invalide.
3. Fichier non autorisé.
4. Fichier trop volumineux.
5. Justification trop courte ou vide.
6. Erreur serveur.
7. Proposition déjà soumise.

### **Tableau des interactions**

| Élément                  | Déclencheur                   | Animation (départ → arrivée)                              | Durée et easing        | Délai / enchaînement |
| ------------------------ | ----------------------------- | --------------------------------------------------------- | ---------------------- | -------------------- |
| Bouton envoyer           | Clic avec formulaire invalide | Bouton normal → état visuel inchangé, validation affichée | 150 ms — power2.out    | Immédiat             |
| Champ invalide           | Validation                    | Bordure normale → rouge discret                           | 180 ms — power2.out    | Immédiat             |
| Message d'erreur         | Validation                    | Opacité 0 → 1 ; `y: 5px` → 0                              | 200 ms — power2.out    | 40 ms                |
| Groupe de champ          | Validation                    | Aucun déplacement brutal ; mise en évidence de la zone    | 180 ms — power2.out    | En parallèle         |
| Icône d'erreur           | Erreur                        | Opacité 0 → 1 ; `scale: 0.9` → 1                          | 180 ms — back.out(1.3) | 50 ms                |
| Message d'erreur serveur | Réponse serveur négative      | Opacité 0 → 1 ; `y: 8px` → 0                              | 250 ms — power2.out    | À réception          |
| Bouton envoyer           | Erreur résolue                | État normal → état actif                                  | 180 ms — power2.out    | Immédiat             |

Ne pas utiliser de secousse horizontale du formulaire. Cette animation est souvent inutilement agressive et peut être gênante.

**Reduced motion :** supprimer les déplacements et échelles. Les messages et bordures apparaissent avec un fondu de 150 ms maximum.

# **8. Envoi de la proposition**

C'est l'une des interactions les plus importantes de l'écran.

L'envoi doit suivre trois phases :

1. Validation locale.
2. Soumission au serveur.
3. Confirmation de réception.

La confirmation doit être liée à la réponse réelle du serveur.

### **8.1. Clic sur « Envoyer la proposition »**

| Élément                        | Déclencheur        | Animation (départ → arrivée)          | Durée et easing     | Délai / enchaînement      |
| ------------------------------ | ------------------ | ------------------------------------- | ------------------- | ------------------------- |
| Bouton primaire                | Clic valide        | `scale: 1` → 0.98 → 1                 | 180 ms — power2.out | Immédiat                  |
| Texte du bouton                | Début de requête   | « Envoyer la proposition » → masqué   | 150 ms — power2.out | Immédiat                  |
| Loader                         | Début de requête   | Opacité 0 → 1                         | 180 ms — power2.out | 50 ms                     |
| Bouton                         | Pendant la requête | Bleu normal → bleu légèrement atténué | 180 ms — power2.out | En parallèle              |
| Autres contrôles de soumission | Pendant la requête | État actif → désactivé                | Immédiat            | Sans bloquer la fermeture |
| Texte du bouton                | Réponse positive   | Loader → « Envoyée » temporairement   | 200 ms — power2.out | À réception               |

Le bouton ne doit pas être le seul indicateur de chargement : il faut conserver une indication accessible avec un libellé d'état.

### **8.2. Confirmation de l'envoi**



État cible

&#x20;Alternative proposée, en attente du relecteur.



| Élément               | Déclencheur      | Animation (départ → arrivée)               | Durée et easing        | Délai / enchaînement        |
| --------------------- | ---------------- | ------------------------------------------ | ---------------------- | --------------------------- |
| Icône de confirmation | Réponse positive | Opacité 0 → 1 ; `scale: 0.7` → 1           | 250 ms — back.out(1.3) | Immédiat                    |
| Texte de confirmation | Réponse positive | Opacité 0 → 1 ; `y: 5px` → 0               | 250 ms — power2.out    | 50 ms                       |
| Modale                | Confirmation     | Opacité 1 → 0 ; `y: 0` → 8px               | 250 ms — power2.in     | Après confirmation visuelle |
| Overlay               | Fermeture        | Opacité 1 → 0                              | 250 ms — power2.in     | En parallèle                |
| Flou arrière-plan     | Fermeture        | `blur(3px)` → `blur(0px)`                  | 250 ms — power2.out    | En parallèle                |
| Page de détail        | Fermeture        | Opacité et saturation initiales restaurées | 250 ms — power2.out    | En parallèle                |

La fermeture ne doit pas attendre inutilement une animation supplémentaire de plusieurs secondes.

**Reduced motion :** afficher la confirmation immédiatement, puis effectuer une fermeture par fondu de 150 ms maximum.

# **9. Reflet de la proposition sur l'exigence dans le détail de la tâche**

Après soumission réussie, la page de détail doit être mise à jour.

L'exigence « Support de présentation PDF » reçoit le badge :

Alternative en attente

État de l'exigence

L'exigence originale demeure active et attendue tant que Marc Koffi n'a pas accepté l'alternative.

### **9.1. Animation du badge**

| Élément             | Déclencheur                   | Animation (départ → arrivée)                | Durée et easing                  | Délai / enchaînement |
| ------------------- | ----------------------------- | ------------------------------------------- | -------------------------------- | -------------------- |
| Carte de l'exigence | Mise à jour serveur confirmée | État normal → légère mise en évidence bleue | 250 ms — power2.out              | Après fermeture      |
| Badge               | Nouvelle donnée reçue         | Opacité 0 → 1 ; `scale: 0.85` → 1           | 300 ms — back.out(1.3)           | 100 ms               |
| Fond du badge       | Apparition                    | Transparent → bleu pâle                     | 250 ms — power2.out              | En parallèle         |
| Texte du badge      | Apparition                    | Opacité 0 → 1                               | 200 ms — power2.out              | 50 ms                |
| Bordure de la carte | Mise à jour                   | Bordure normale → bleu très pâle            | 250 ms — power2.out              | En parallèle         |
| Exigence originale  | Mise à jour                   | Reste visible, sans changement de statut    | Aucune animation de remplacement | Permanent            |

### **9.2. Historique de la tâche**

Ajouter une entrée :

**Alternative de preuve proposée**

« Aujourd'hui à 09:14 — Support de présentation PDF »

| Élément                  | Déclencheur                 | Animation (départ → arrivée)  | Durée et easing        | Délai / enchaînement |
| ------------------------ | --------------------------- | ----------------------------- | ---------------------- | -------------------- |
| Nouvelle entrée          | Réception de la mise à jour | Opacité 0 → 1 ; `y: 10px` → 0 | 300 ms — power3.out    | Après badge          |
| Indicateur chronologique | Nouvelle entrée             | `scale: 0.7` → 1              | 250 ms — back.out(1.3) | 50 ms                |
| Ligne chronologique      | Nouvelle entrée             | Hauteur 0 → hauteur finale    | 300 ms — power2.out    | En parallèle         |
| Texte de l'événement     | Entrée affichée             | Opacité 0 → 1                 | 250 ms — power2.out    | 80 ms                |

Ne pas faire apparaître une entrée d'historique avant la confirmation serveur.

**Reduced motion :** apparition directe des informations, sans déplacement ni changement d'échelle. Le badge peut conserver une transition de couleur de 150 ms.

# **10. Squelettes et états de chargement**

Les squelettes sont nécessaires uniquement lorsque des données attendues ne sont pas immédiatement disponibles.

Il ne faut pas afficher de skeleton si les informations sont déjà disponibles dans les données de la tâche.

### **10.1. Chargement de la modale**

| Élément        | Déclencheur             | Animation (départ → arrivée) | Durée et easing     | Délai / enchaînement       |
| -------------- | ----------------------- | ---------------------------- | ------------------- | -------------------------- |
| Carte exigence | Données non disponibles | Skeleton gris → contenu réel | 250 ms — power2.out | Dès réception              |
| Titre          | Chargement              | Skeleton → texte réel        | 200 ms — power2.out | En parallèle               |
| Champs         | Chargement              | Skeleton → champs actifs     | 250 ms — power2.out | Après disponibilité        |
| Bouton         | Chargement              | Désactivé → actif            | 180 ms — power2.out | Dès validation des données |

### **10.2. Animation du skeleton**

| Élément        | Déclencheur | Animation (départ → arrivée)           | Durée et easing      | Délai / enchaînement |
| -------------- | ----------- | -------------------------------------- | -------------------- | -------------------- |
| Bloc principal | Chargement  | Opacité 0.55 → 1 → 0.55                | 1200 ms — sine.inOut | Répétition           |
| Ligne de texte | Chargement  | Largeur fixe, opacité 0.55 → 1 → 0.55  | 1200 ms — sine.inOut | Décalage 100 ms      |
| Icône          | Chargement  | Fond gris animé par pulsation discrète | 1200 ms — sine.inOut | Décalage 150 ms      |

**Reduced motion :** supprimer la pulsation. Utiliser une couleur statique gris clair pour les squelettes.

# **11. Retours d'action : Toasts**

Les toasts servent à informer le collaborateur du résultat d'une action.

Ne pas utiliser de toast pour chaque interaction de formulaire.

### **11.1. Toast de succès**

Texte :

« Proposition envoyée. En attente de validation par Marc Koffi. »

| Élément        | Déclencheur    | Animation (départ → arrivée)   | Durée et easing        | Délai / enchaînement |
| -------------- | -------------- | ------------------------------ | ---------------------- | -------------------- |
| Conteneur      | Envoi confirmé | Opacité 0 → 1 ; `y: -12px` → 0 | 300 ms — power3.out    | Immédiat             |
| Icône succès   | Apparition     | `scale: 0.75` → 1              | 250 ms — back.out(1.3) | 50 ms                |
| Texte          | Apparition     | Opacité 0 → 1                  | 250 ms — power2.out    | 70 ms                |
| Barre de durée | Apparition     | Largeur 100 % → 0 %            | 4500 ms — linear       | Après affichage      |
| Toast          | Expiration     | Opacité 1 → 0 ; `y: -6px` → 0  | 200 ms — power2.in     | Après 4,5 s          |

### **11.2. Toast d'erreur**

Exemple :

« Impossible d'envoyer la proposition. Veuillez réessayer. »

| Élément   | Déclencheur    | Animation (départ → arrivée)  | Durée et easing        | Délai / enchaînement                          |
| --------- | -------------- | ----------------------------- | ---------------------- | --------------------------------------------- |
| Conteneur | Erreur serveur | Opacité 0 → 1 ; `y: -8px` → 0 | 250 ms — power2.out    | Immédiat                                      |
| Icône     | Apparition     | `scale: 0.8` → 1              | 180 ms — back.out(1.3) | 30 ms                                         |
| Texte     | Apparition     | Opacité 0 → 1                 | 200 ms — power2.out    | 50 ms                                         |
| Toast     | Fermeture      | Opacité 1 → 0                 | 200 ms — power2.in     | Après durée d'affichage ou fermeture manuelle |

### **11.3. Positionnement**

- Position : haut à droite.
- Marge : 24 px.
- Largeur maximale : 400 px.
- Rayon : 12 px.
- Plusieurs notifications : empilement vertical avec 8 px d'espacement.
- Aucun toast ne doit masquer le bouton de fermeture de la modale.

**Reduced motion :** apparition et disparition par opacité uniquement, 150 ms maximum. Désactiver la barre de progression animée.

# **12. Fermeture de la modale**

La fermeture doit être possible par :

- Bouton « Annuler ».
- Icône de fermeture.
- Touche Escape.
- Clic sur l'overlay, uniquement si aucune opération critique n'est en cours.

Si une proposition a été modifiée mais pas envoyée, une fermeture peut nécessiter une confirmation pour éviter la perte accidentelle des données.

### **12.1. Fermeture normale**

| Élément              | Déclencheur | Animation (départ → arrivée)                | Durée et easing     | Délai / enchaînement     |
| -------------------- | ----------- | ------------------------------------------- | ------------------- | ------------------------ |
| Bouton fermer        | Clic        | `scale: 1` → 0.9 → 1                        | 180 ms — power2.out | Immédiat                 |
| Contenu de la modale | Fermeture   | Opacité 1 → 0                               | 180 ms — power2.in  | Immédiat                 |
| Modale               | Fermeture   | `y: 0` → 8px ; `scale: 1` → 0.985           | 200 ms — power2.in  | En parallèle             |
| Overlay              | Fermeture   | Opacité 1 → 0                               | 250 ms — power2.in  | En parallèle             |
| Flou arrière-plan    | Fermeture   | 3px → 0px                                   | 250 ms — power2.out | En parallèle             |
| Page arrière-plan    | Fermeture   | Restauration de la saturation et luminosité | 250 ms — power2.out | En parallèle             |
| Scroll               | Fermeture   | Déverrouillage                              | Immédiat            | À la fin de la fermeture |

### **12.2. Fermeture avec modifications non envoyées**

Message :

« Vous avez une proposition non envoyée. Voulez-vous vraiment quitter ? »

| Élément                  | Déclencheur          | Animation (départ → arrivée)      | Durée et easing     | Délai / enchaînement |
| ------------------------ | -------------------- | --------------------------------- | ------------------- | -------------------- |
| Dialogue de confirmation | Demande de fermeture | Opacité 0 → 1 ; `scale: 0.96` → 1 | 250 ms — power3.out | Immédiat             |
| Overlay secondaire       | Confirmation         | Opacité 0 → 1                     | 200 ms — power2.out | En parallèle         |
| Bouton conserver         | Apparition           | Opacité 0 → 1                     | 200 ms — power2.out | 50 ms                |
| Bouton quitter           | Apparition           | Opacité 0 → 1                     | 200 ms — power2.out | 80 ms                |
| Dialogue                 | Annulation           | Opacité 1 → 0                     | 180 ms — power2.in  | Immédiat             |

**Reduced motion :** aucune translation ou échelle. Les dialogues apparaissent et disparaissent par opacité en 150 ms.

# **13. Micro-interactions générales**

Ces animations concernent les petits éléments de l'interface et doivent rester presque imperceptibles.

### **13.1. Boutons**

| Élément           | Déclencheur   | Animation (départ → arrivée) | Durée et easing     | Délai / enchaînement |
| ----------------- | ------------- | ---------------------------- | ------------------- | -------------------- |
| Bouton primaire   | Survol        | Bleu `#2563EB` → `#1D4ED8`   | 180 ms — power2.out | Immédiat             |
| Bouton secondaire | Survol        | Blanc → `#F8FAFC`            | 180 ms — power2.out | Immédiat             |
| Bouton primaire   | Clic          | `scale: 1` → 0.98 → 1        | 180 ms — power2.out | Immédiat             |
| Bouton secondaire | Clic          | `scale: 1` → 0.98 → 1        | 150 ms — power2.out | Immédiat             |
| Bouton désactivé  | Désactivation | Opacité 1 → 0.55             | 150 ms — power2.out | Immédiat             |
| Icône du bouton   | Survol        | `x: 0` → 2px                 | 180 ms — power2.out | 30 ms                |

### **13.2. Champs de formulaire**

| Élément             | Déclencheur | Animation (départ → arrivée)     | Durée et easing     | Délai / enchaînement |
| ------------------- | ----------- | -------------------------------- | ------------------- | -------------------- |
| Champ               | Survol      | Bordure grise → gris foncé léger | 150 ms — power2.out | Immédiat             |
| Champ               | Focus       | Bordure grise → bleu             | 180 ms — power2.out | Immédiat             |
| Icône de champ      | Focus       | Couleur grise → bleue            | 180 ms — power2.out | Immédiat             |
| Sélecteur           | Ouverture   | Opacité 0 → 1 ; `y: -4px` → 0    | 200 ms — power2.out | Immédiat             |
| Option de sélecteur | Survol      | Fond blanc → gris très pâle      | 150 ms — power2.out | Immédiat             |
| Option sélectionnée | Clic        | Fond blanc → bleu pâle           | 180 ms — power2.out | Immédiat             |

### **13.3. Icônes**

| Élément         | Déclencheur | Animation (départ → arrivée) | Durée et easing     | Délai / enchaînement |
| --------------- | ----------- | ---------------------------- | ------------------- | -------------------- |
| Icône document  | Survol      | Opacité 0.8 → 1              | 150 ms — power2.out | Immédiat             |
| Icône lien      | Survol      | `scale: 1` → 1.08            | 180 ms — power2.out | Immédiat             |
| Icône fermeture | Survol      | Rotation 0° → 90°            | 180 ms — power2.out | Immédiat             |
| Icône info      | Survol      | Opacité 0.8 → 1              | 150 ms — power2.out | Immédiat             |
| Icône checklist | Sélection   | Opacité 0.8 → 1              | 180 ms — power2.out | Immédiat             |

**Reduced motion :** supprimer les rotations, translations et changements d'échelle. Conserver uniquement les transitions de couleurs et d'opacité, limitées à 150 ms.

# **14. Architecture d'implémentation React + GSAP**

Je recommande de séparer la logique métier de la logique d'animation.

### **14.1. Structure des composants**

```
AlternativeProofModal/
│
├── AlternativeProofModal.jsx
├── AlternativeProofModal.styles.js
│
├── components/
│   ├── ModalHeader.jsx
│   ├── OriginalRequirementCard.jsx
│   ├── ProofTypeSelector.jsx
│   ├── ProofLinkField.jsx
│   ├── ProofFileUploader.jsx
│   ├── ProofTextField.jsx
│   ├── ProofChecklistField.jsx
│   ├── JustificationField.jsx
│   ├── ReviewerNotice.jsx
│   ├── ModalFooter.jsx
│   ├── SubmissionConfirmation.jsx
│   └── UnsavedChangesDialog.jsx
│
├── hooks/
│   ├── useAlternativeProofMotion.js
│   ├── useProofFileUpload.js
│   ├── useProofValidation.js
│   └── useReducedMotion.js
│
└── animations/
    ├── modal.animations.js
    ├── form.animations.js
    ├── upload.animations.js
    └── feedback.animations.js
```

### **14.2. Gestion des états**

Prévoir les états suivants :

| État                | Type    | Description                     |
| ------------------- | ------- | ------------------------------- |
| `isOpen`            | Boolean | Ouverture de la modale          |
| `proofType`         | String  | link, file, text, checklist     |
| `proofValues`       | Object  | Valeurs propres à chaque type   |
| `justification`     | String  | Justification de l'alternative  |
| `errors`            | Object  | Erreurs de validation           |
| `uploadStatus`      | String  | idle, uploading, success, error |
| `uploadProgress`    | Number  | Progression réelle du fichier   |
| `isSubmitting`      | Boolean | Requête de soumission en cours  |
| `submissionStatus`  | String  | idle, success, error            |
| `alternativeStatus` | String  | pending, accepted, rejected     |
| `hasUnsavedChanges` | Boolean | Modifications non envoyées      |

Attention : `alternativeStatus` ne doit devenir `pending` qu'après confirmation de l'enregistrement côté serveur.

### **14.3. Exemple d'orchestration de l'ouverture**

```
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

export function useModalMotion(isOpen) {
  const modalRef = useRef(null);
  const overlayRef = useRef(null);
  const contentRef = useRef(null);

  useGSAP(
    () => {
      if (!isOpen) return;

      const elements = gsap.utils.toArray(
        contentRef.current.children
      );

      const tl = gsap.timeline();

      tl.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.3, ease: "power2.out" }
      );

      tl.fromTo(
        modalRef.current,
        {
          opacity: 0,
          y: 24,
          scale: 0.97,
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.4,
          ease: "power3.out",
        },
        "-=0.15"
      );

      tl.fromTo(
        elements,
        {
          opacity: 0,
          y: 10,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.28,
          stagger: 0.07,
          ease: "power2.out",
        },
        "-=0.15"
      );
    },
    {
      dependencies: [isOpen],
      scope: modalRef,
    }
  );

  return {
    modalRef,
    overlayRef,
    contentRef,
  };
}
```

Pour la production, prévoir également une timeline distincte pour la fermeture et gérer explicitement son nettoyage lors du démontage du composant.

### **14.4. Gestion de prefers-reduced-motion**

Chaque animation doit avoir une alternative accessible.

```
import { useEffect, useState } from "react";

export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] =
    useState(false);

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

Exemple d'utilisation :

```
const reducedMotion = useReducedMotion();

const duration = reducedMotion ? 0 : 0.4;

gsap.to(modalRef.current, {
  opacity: 1,
  y: reducedMotion ? 0 : 0,
  scale: 1,
  duration: reducedMotion ? 0.15 : duration,
  ease: "power3.out",
});
```

En mode réduit, privilégier l'absence de déplacement plutôt que de simplement accélérer toutes les animations.

# **15. Contraintes techniques impératives**

Ces règles sont importantes pour éviter que GSAP ne perturbe React ou les opérations métier.

| Domaine           | Règle d'implémentation                                                   |
| ----------------- | ------------------------------------------------------------------------ |
| Réactivité        | Les animations ne doivent jamais bloquer le thread principal inutilement |
| Requêtes API      | Ne jamais attendre la fin d'une animation pour lancer une requête        |
| Validation        | Effectuer la validation dès le clic, indépendamment des animations       |
| Upload            | La progression doit être liée au véritable upload                        |
| États React       | React reste la source de vérité des données métier                       |
| GSAP              | GSAP gère exclusivement la présentation et les transitions               |
| DOM               | Éviter de modifier directement le contenu métier avec GSAP               |
| Cleanup           | Nettoyer toutes les timelines et animations au démontage                 |
| Accessibilité     | Respecter `prefers-reduced-motion`                                       |
| Focus             | Piéger le focus dans la modale et le restaurer à la fermeture            |
| Clavier           | Escape, Tab, Shift + Tab et Enter doivent fonctionner correctement       |
| Double soumission | Empêcher les soumissions multiples                                       |
| Fermeture         | Ne pas interrompre silencieusement une opération critique                |
| Performance       | Privilégier `transform` et `opacity`                                     |
| Scroll            | Verrouiller le scroll de la page arrière-plan pendant l'ouverture        |
| Erreurs           | Ne jamais masquer une erreur serveur par une animation de succès         |

# **16. Chronologie globale de l'expérience**

Voici le déroulement attendu de l'écran.

## **Cycle de vie de la proposition**

1. **Ouverture de la modale**

   Overlay, flou arrière-plan, entrée du dialogue et apparition séquencée des sections.

   400–500 ms
2. **Lecture de l'exigence**

   Rappel du PDF initial et de la consigne associée.

   300 ms
3. **Choix de l'alternative**

   Sélection du type de preuve et apparition du formulaire adapté.

   200–300 ms
4. **Saisie et justification**

   Saisie du contenu, suivi du compteur et validation en temps réel.

   150–200 ms par interaction
5. **Soumission**

   Validation locale, requête API asynchrone et état de chargement.

   Indépendant du temps réseau
6. **Confirmation**

   Confirmation visuelle, fermeture et toast de succès.

   200–300 ms
7. **Mise à jour de la tâche**

   Badge « Alternative en attente » et nouvelle entrée dans l'historique.

   250–300 ms

## **17. Critères de validation finale (QA Motion)**

| Vérification  | Résultat attendu                                            |
| ------------- | ----------------------------------------------------------- |
| Ouverture     | Modale fluide, centrée, sans déplacement excessif           |
| Fermeture     | Retour naturel à la page de détail                          |
| Sélecteur     | Changement de type instantanément compréhensible            |
| Fichier       | Dépôt, progression, réussite et retrait correctement animés |
| Justification | Compteur réactif et erreurs clairement visibles             |
| Validation    | Aucune animation ne retarde la validation                   |
| Soumission    | Aucun double envoi possible                                 |
| Confirmation  | État de succès uniquement après réponse serveur positive    |
| Exigence      | Badge bleu « Alternative en attente » visible               |
| Historique    | Nouvelle entrée correctement ajoutée                        |
| Toast         | Message discret, lisible et temporaire                      |
| Accessibilité | Clavier, focus et reduced motion fonctionnels               |
| Performance   | Aucun clignotement, saut de layout ou animation résiduelle  |

## **18. Résultat UX recherché**

L'écran doit donner l'impression d'une action administrative simple, structurée et maîtrisée.

Trois principes doivent guider toute l'implémentation :

1. **Fluidité :** les animations accompagnent les interactions, elles ne les ralentissent jamais.
2. **Clarté :** chaque changement d'état doit être compréhensible sans nécessiter d'interprétation.
3. **Traçabilité :** une proposition reste une proposition tant que le relecteur ne l'a pas acceptée.

**Point métier particulièrement important :** le badge « Alternative en attente » ne signifie jamais que l'exigence initiale est satisfaite. Le changement de statut de l'exigence ne pourra intervenir qu'après acceptation explicite de l'alternative par Marc Koffi.

C'est cette distinction qui garantit la cohérence fonctionnelle de SOON LEDGER.
