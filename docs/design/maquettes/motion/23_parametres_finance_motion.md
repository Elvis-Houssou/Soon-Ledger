SPÉCIFICATION MOTION — SOON LEDGER
Écran : Paramètres → Finance

Technologies : React + GSAP + GSAP Context + Flip + ScrollTrigger (si nécessaire).

Objectif : donner à SOON LEDGER une expérience fluide, moderne et précise, avec des animations discrètes qui accompagnent les actions sans ralentir l'utilisateur.

L'interface doit transmettre trois sensations :

Clarté : chaque changement d'état est compréhensible.

Réactivité : les interactions répondent immédiatement.

Continuité : les composants apparaissent, évoluent et disparaissent naturellement.

1. Direction artistique et règles motion

Paramètre

	

Spécification




Durée minimale

	

150 ms




Durée standard

	

250–350 ms




Durée maximale

	

600 ms




Easing principal

	

power2.out




Easing d'entrée

	

power3.out




Easing de sortie

	

power2.in




Easing ressort

	

back.out(1.4) avec parcimonie




Déplacement standard

	

8 à 20 px




Scale d'entrée

	

0.97 → 1




Opacité d'entrée

	

0 → 1




Opacité de sortie

	

1 → 0




Couleur

	

Transitions douces de 150 à 250 ms




Stagger

	

40 à 70 ms

Règles impératives :

Aucun mouvement ne doit bloquer une interaction.

Les données et les états React changent immédiatement, même si leur représentation visuelle est animée.

Aucun bouton ne doit attendre la fin d'une animation pour devenir fonctionnel.

Les animations ne doivent jamais déplacer brutalement le contenu déjà consulté.

Une animation ne doit jamais être le seul moyen de communiquer un changement d'état.

Chaque animation doit disposer d'une alternative pour prefers-reduced-motion.

2. Séquence d'entrée orchestrée

L'entrée de la page doit être orchestrée en cascade. L'utilisateur doit découvrir progressivement la structure de la page sans attendre inutilement.

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Conteneur principal

	

Montage de la page

	

Opacité 0 → 1

	

250 ms, power2.out

	

0 ms




Sidebar

	

Montage

	

X -16 px → 0, opacité 0 → 1

	

350 ms, power3.out

	

0 ms




Logo SOON LEDGER

	

Sidebar visible

	

Opacité 0 → 1, scale 0.96 → 1

	

250 ms, power2.out

	

80 ms




Organisation Émetis

	

Sidebar visible

	

Y 8 px → 0, opacité 0 → 1

	

250 ms, power2.out

	

120 ms




Navigation

	

Sidebar visible

	

Entrée successive des éléments avec Y 8 px → 0

	

250 ms, power2.out

	

Stagger 45 ms




Profil utilisateur

	

Sidebar visible

	

Opacité 0 → 1

	

250 ms, power2.out

	

Après navigation




Barre supérieure

	

Montage

	

Y -8 px → 0, opacité 0 → 1

	

250 ms, power2.out

	

60 ms




Titre Paramètres

	

Barre supérieure visible

	

Y 12 px → 0, opacité 0 → 1

	

300 ms, power3.out

	

100 ms




Description

	

Titre visible

	

Opacité 0 → 1, Y 6 px → 0

	

250 ms, power2.out

	

50 ms




Onglets

	

Description visible

	

Y 8 px → 0, opacité 0 → 1

	

250 ms, power2.out

	

80 ms




Indicateur onglet Finance

	

Onglets visibles

	

ScaleX 0 → 1

	

250 ms, power2.out

	

Simultané




Carte Module financier

	

Onglets visibles

	

Y 14 px → 0, opacity 0 → 1, scale 0.99 → 1

	

350 ms, power3.out

	

120 ms




Carte Plafond mensuel

	

Module visible

	

Y 14 px → 0, opacité 0 → 1

	

300 ms, power3.out

	

70 ms




Carte Excédent

	

Module visible

	

Y 14 px → 0, opacité 0 → 1

	

300 ms, power3.out

	

110 ms




Carte Répartition

	

Cartes précédentes

	

Y 14 px → 0, opacité 0 → 1

	

300 ms, power3.out

	

150 ms




Carte Historique

	

Répartition visible

	

Y 14 px → 0, opacité 0 → 1

	

350 ms, power3.out

	

180 ms




Lignes du tableau

	

Historique visible

	

Y 6 px → 0, opacité 0 → 1

	

250 ms, power2.out

	

Stagger 45 ms




Pied de page fixe

	

Montage

	

Y 10 px → 0, opacité 0 → 1

	

300 ms, power2.out

	

100 ms

Orchestration GSAP recommandée
JavaScript
const tl = gsap.timeline({
  defaults: {
    ease: "power3.out"
  }
});

tl.from(".sidebar", {
  x: -16,
  opacity: 0,
  duration: 0.35
})
.from(".sidebar-nav-item", {
  y: 8,
  opacity: 0,
  stagger: 0.045,
  duration: 0.25
}, "-=0.20")
.from(".topbar", {
  y: -8,
  opacity: 0,
  duration: 0.25
}, "-=0.15")
.from(".page-heading", {
  y: 12,
  opacity: 0,
  duration: 0.3
}, "-=0.10")
.from(".settings-tabs", {
  y: 8,
  opacity: 0,
  duration: 0.25
}, "-=0.10")
.from(".finance-card", {
  y: 14,
  opacity: 0,
  scale: 0.99,
  stagger: 0.07,
  duration: 0.3
}, "-=0.05");

Reduced motion : supprimer les translations, les scales et les staggers. Afficher directement les éléments avec une transition d'opacité de 150 ms maximum, ou sans animation.

3. Sidebar et navigation

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Élément de navigation

	

Survol

	

Fond transparent → navy légèrement éclairci

	

180 ms, power2.out

	

Immédiat




Icône de navigation

	

Survol

	

Opacité 0.75 → 1

	

180 ms, power2.out

	

Simultané




Texte de navigation

	

Survol

	

Couleur secondaire → blanc

	

180 ms, power2.out

	

Simultané




Paramètres actif

	

Chargement

	

Fond bleu translucide → fond bleu stable

	

250 ms, power2.out

	

À l'entrée




Barre de sélection

	

Changement de page

	

Position Y précédente → nouvelle position

	

300 ms, power2.out

	

Immédiat




Icône active

	

Changement de page

	

Scale 0.95 → 1

	

200 ms, power2.out

	

Simultané




Organisation Émetis

	

Clic

	

Chevron rotation 0° → 180°

	

200 ms, power2.out

	

Immédiat




Menu organisation

	

Ouverture

	

Opacité 0 → 1, Y -5 px → 0

	

200 ms, power2.out

	

Immédiat




Menu organisation

	

Fermeture

	

Opacité 1 → 0, Y 0 → -5 px

	

150 ms, power2.in

	

Immédiat

Reduced motion : conserver les changements de fond et de couleur, supprimer les déplacements et rotations décoratives.

4. En-tête et onglets Paramètres

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Champ de recherche

	

Focus

	

Bordure grise → bleu #2563EB

	

180 ms, power2.out

	

Immédiat




Champ de recherche

	

Focus

	

Ombre légère 0 → halo bleu discret

	

180 ms, power2.out

	

Simultané




Icône recherche

	

Focus

	

Couleur secondaire → bleu

	

180 ms, power2.out

	

Simultané




Avatar

	

Survol

	

Scale 1 → 1.04

	

180 ms, power2.out

	

Immédiat




Notifications

	

Survol

	

Scale 1 → 1.08

	

180 ms, power2.out

	

Immédiat




Onglet inactif

	

Survol

	

Fond transparent → gris clair

	

180 ms, power2.out

	

Immédiat




Onglet actif

	

Clic

	

Indicateur bleu glisse vers le nouvel onglet

	

300 ms, power3.out

	

Immédiat




Contenu de l'onglet

	

Changement d'onglet

	

Opacité 0 → 1, Y 8 px → 0

	

250 ms, power2.out

	

Après changement d'état




Ancien contenu

	

Changement d'onglet

	

Opacité 1 → 0

	

150 ms, power2.in

	

Simultané

Important : le changement d'onglet doit être immédiat du point de vue fonctionnel. Il ne faut pas attendre que l'animation de sortie soit terminée pour afficher le nouvel onglet.

Reduced motion : indicateur sans déplacement, changement instantané de couleur, contenu affiché sans translation.

5. Carte Module financier

Cette section constitue le point de contrôle principal du module financier.

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Carte entière

	

Survol

	

Ombre 0 → ombre très légère

	

200 ms, power2.out

	

Immédiat




Icône financière

	

Apparition

	

Scale 0.9 → 1, opacité 0 → 1

	

250 ms, back.out(1.4)

	

À l'entrée




Interrupteur activé

	

Clic

	

Curseur glisse de gauche à droite

	

200 ms, power2.out

	

Immédiat




Fond interrupteur

	

Activation

	

Gris → bleu #2563EB

	

200 ms, power2.out

	

Simultané




Interrupteur désactivé

	

Clic

	

Curseur glisse de droite à gauche

	

200 ms, power2.out

	

Immédiat




Fond interrupteur

	

Désactivation

	

Bleu → gris

	

200 ms, power2.out

	

Simultané




Badge Activé

	

Activation confirmée

	

Scale 0.9 → 1, opacité 0 → 1

	

200 ms, power2.out

	

Après confirmation




Badge Activé

	

Désactivation

	

Opacité 1 → 0

	

150 ms, power2.in

	

Immédiat




Date d'activation

	

Activation réussie

	

Opacité 0 → 1

	

200 ms, power2.out

	

Après confirmation




Nom de l'Admin

	

Activation réussie

	

Opacité 0 → 1

	

200 ms, power2.out

	

Simultané




Mention d'usage

	

Première activation

	

Opacité 0 → 1, Y 8 px → 0

	

250 ms, power2.out

	

Après ouverture du dialogue




Case à cocher

	

Clic

	

Case vide → case cochée, icône check scale 0.5 → 1

	

180 ms, power2.out

	

Immédiat




Texte de confirmation

	

Case cochée

	

Couleur secondaire → texte foncé

	

180 ms, power2.out

	

Simultané




Bouton de confirmation

	

Case non cochée

	

Apparence désactivée, opacité 0.65

	

150 ms, power2.out

	

Immédiat




Bouton de confirmation

	

Case cochée

	

Opacité 0.65 → 1, fond gris → bleu

	

180 ms, power2.out

	

Immédiat

5.1. Activation du module : dialogue de confirmation

L'activation du module financier nécessite une confirmation explicite de la mention d'usage.

Interaction prioritaire

Le processus comporte trois étapes :

L'utilisateur clique sur l'interrupteur.

Un dialogue présente les conditions d'utilisation.

L'utilisateur coche la case et confirme.

Tableau motion du dialogue

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Overlay

	

Ouverture

	

Opacité 0 → 1

	

200 ms, power2.out

	

0 ms




Dialogue

	

Ouverture

	

Scale 0.97 → 1, Y 10 px → 0

	

250 ms, power3.out

	

30 ms




Titre

	

Dialogue visible

	

Opacité 0 → 1, Y 5 px → 0

	

200 ms, power2.out

	

50 ms




Texte explicatif

	

Titre visible

	

Opacité 0 → 1

	

200 ms, power2.out

	

70 ms




Mention d'usage

	

Texte visible

	

Fond neutre → fond bleu très clair

	

200 ms, power2.out

	

50 ms




Case à cocher

	

Clic

	

Check scale 0.5 → 1

	

180 ms, power2.out

	

Immédiat




Bouton Confirmer

	

Case cochée

	

Couleur désactivée → bleu

	

180 ms, power2.out

	

Immédiat




Dialogue

	

Confirmation

	

Opacité 1 → 0, scale 1 → 0.98

	

180 ms, power2.in

	

Immédiat




Overlay

	

Confirmation

	

Opacité 1 → 0

	

180 ms, power2.in

	

Simultané




Interrupteur

	

Confirmation réussie

	

Passage à l'état activé

	

200 ms, power2.out

	

Dès réception du succès




Badge Activé

	

Confirmation réussie

	

Scale 0.9 → 1, opacité 0 → 1

	

200 ms, power2.out

	

50 ms après

Cas d'annulation :

Si l'utilisateur ferme le dialogue, le module reste désactivé.

Si la case n'est pas cochée, le bouton de confirmation reste désactivé.

Si la requête échoue, le dialogue peut rester ouvert et présenter l'erreur.

Reduced motion : overlay et dialogue apparaissent sans scale ni déplacement. Le changement de visibilité peut utiliser une simple opacité de 150 ms.

5.2. Désactivation du module

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Dialogue de confirmation

	

Clic interrupteur activé

	

Apparition de l'overlay et du dialogue

	

250 ms, power2.out

	

Immédiat




Texte explicatif

	

Dialogue visible

	

Opacité 0 → 1

	

200 ms, power2.out

	

40 ms




Bouton Confirmer

	

Confirmation

	

Bleu → état de chargement

	

180 ms, power2.out

	

Immédiat




Interrupteur

	

Désactivation confirmée

	

Bleu → gris, curseur droite → gauche

	

200 ms, power2.out

	

Après succès




Badge Activé

	

Désactivation confirmée

	

Opacité 1 → 0

	

150 ms, power2.in

	

Simultané




Paramètres financiers

	

Module désactivé

	

Contenu visuellement atténué et interactions désactivées

	

250 ms, power2.out

	

Après succès

Attention : désactiver le module ne doit jamais supprimer les dettes, l'historique ou les soldes déjà enregistrés.

6. Section Plafond mensuel

Cette section propose deux modes : Aucun plafond et Montant.

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Option Aucun plafond

	

Survol

	

Fond transparent → gris clair

	

150 ms, power2.out

	

Immédiat




Option Montant

	

Survol

	

Fond transparent → gris clair

	

150 ms, power2.out

	

Immédiat




Radio Aucun plafond

	

Sélection

	

Cercle extérieur neutre → bleu

	

180 ms, power2.out

	

Immédiat




Radio Montant

	

Sélection

	

Cercle extérieur neutre → bleu, point intérieur scale 0 → 1

	

180 ms, power2.out

	

Immédiat




Ancien radio

	

Désélection

	

Point intérieur scale 1 → 0

	

150 ms, power2.in

	

Simultané




Champ Montant

	

Sélection de Montant

	

Opacité 0 → 1, width 0 → width naturelle

	

250 ms, power2.out

	

Immédiat




Champ Montant

	

Sélection de Aucun

	

Opacité 1 → 0

	

150 ms, power2.in

	

Immédiat




Champ FCFA

	

Focus

	

Bordure grise → bleu

	

180 ms, power2.out

	

Immédiat




Valeur saisie

	

Modification

	

Mise à jour immédiate de la valeur

	

Sans délai

	

Immédiat




Unité FCFA

	

Focus

	

Couleur secondaire → bleu

	

180 ms, power2.out

	

Simultané




Carte

	

Modification

	

Bordure neutre → bleu très discret

	

200 ms, power2.out

	

Immédiat

Comportement fonctionnel

Si Aucun est sélectionné, le champ Montant disparaît.

Si Montant est sélectionné, le champ apparaît.

La valeur saisie reste conservée lors d'un changement de mode, tant que l'utilisateur n'enregistre pas une nouvelle configuration.

Le changement de mode doit être instantanément visible.

Reduced motion : afficher ou masquer le champ instantanément, sans animation de largeur ni déplacement.

7. Section Excédent au-dessus du plafond

Cette section présente trois règles :

Compté dans le plafond du mois suivant.

Ajouté directement à la dette.

Abandonné.

Le point important est l'actualisation dynamique de l'exemple chiffré.

7.1. Sélection du mode

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Radio Compté dans le plafond suivant

	

Clic

	

Cercle neutre → sélection bleue

	

180 ms, power2.out

	

Immédiat




Radio Ajouté à la dette

	

Clic

	

Cercle neutre → sélection bleue

	

180 ms, power2.out

	

Immédiat




Radio Abandonné

	

Clic

	

Cercle neutre → sélection bleue

	

180 ms, power2.out

	

Immédiat




Ancien choix

	

Changement de mode

	

Point intérieur scale 1 → 0

	

150 ms, power2.in

	

Immédiat




Nouveau choix

	

Changement de mode

	

Point intérieur scale 0 → 1

	

180 ms, power2.out

	

Simultané




Texte explicatif

	

Changement de mode

	

Opacité 0.7 → 1

	

200 ms, power2.out

	

30 ms




Exemple chiffré

	

Changement de mode

	

Opacité 0 → 1, Y 5 px → 0

	

250 ms, power2.out

	

40 ms

7.2. Actualisation dynamique de l'exemple

L'exemple doit être connecté à la configuration réelle.

Valeurs d'illustration :

Montant enregistré : 65 000 FCFA.

Plafond mensuel : 50 000 FCFA.

Excédent : 15 000 FCFA.

Exemple de rendu — mode sélectionné

Montant constaté

65 000 FCFA

Plafond mensuel

50 000 FCFA

Répartition

Mois suivant

Novembre

50 000 FCFA

Décembre

15 000 FCFA

Mode

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Mois suivant

	

Sélection du mode

	

Ancien contenu disparaît, nouveau contenu apparaît

	

250 ms, power2.out

	

Immédiat




Dette directe

	

Sélection du mode

	

Libellé de destination change, montant excédentaire apparaît dans la dette

	

250 ms, power2.out

	

30 ms




Abandonné

	

Sélection du mode

	

Montant destiné à l'imputation devient nul dans l'exemple

	

250 ms, power2.out

	

30 ms




Montant principal

	

Modification du montant

	

Nombre interpolé vers la nouvelle valeur

	

300 ms, power2.out

	

Immédiat




Excédent

	

Modification du plafond

	

Calcul actualisé et nombre interpolé

	

300 ms, power2.out

	

Simultané




Encadré exemple

	

Changement de résultat

	

Fond légèrement ajusté selon la règle sélectionnée

	

200 ms, power2.out

	

50 ms

Règle importante : le rouge ne doit jamais servir à représenter une dette ou un excédent. L'excédent en attente d'imputation utilise une couleur ambre claire.

Reduced motion : remplacer les interpolations numériques par une mise à jour instantanée et une transition d'opacité de 150 ms maximum.

8. Section Répartition des sommes récupérées

Le curseur contrôle la répartition entre :

Caisse : 50 %.

Membres éligibles : 50 %.

8.1. Interaction avec le slider

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Curseur

	

Survol

	

Scale 1 → 1.08

	

150 ms, power2.out

	

Immédiat




Curseur

	

Focus clavier

	

Halo bleu léger 0 → 1

	

180 ms, power2.out

	

Immédiat




Curseur

	

Déplacement

	

Position X précédente → nouvelle position

	

Direct, sans tween ajouté

	

Immédiat




Barre de progression

	

Déplacement

	

Largeur précédente → largeur actualisée

	

150 ms, power2.out

	

Simultané




Zone Caisse

	

Déplacement

	

Pourcentage précédent → nouveau pourcentage

	

200 ms, power2.out

	

Simultané




Zone Éligibles

	

Déplacement

	

Pourcentage précédent → nouveau pourcentage

	

200 ms, power2.out

	

Simultané




Carte Caisse

	

Mise à jour

	

Fond bleu très léger → état normal

	

180 ms, power2.out

	

Simultané




Carte Éligibles

	

Mise à jour

	

Fond neutre → état normal

	

180 ms, power2.out

	

Simultané




Valeurs affichées

	

Déplacement

	

Interpolation des chiffres

	

200 ms, power2.out

	

Immédiat




Curseur

	

Relâchement

	

Scale 1.08 → 1

	

180 ms, power2.out

	

Immédiat

Règles fonctionnelles

Caisse + Éligibles = 100 %.

Si Caisse passe à 60 %, Éligibles passe automatiquement à 40 %.

Les deux valeurs ne peuvent jamais devenir incohérentes.

La valeur doit être mise à jour pendant le déplacement, pas uniquement au relâchement.

Reduced motion : conserver le déplacement natif du curseur et mettre à jour les chiffres sans interpolation.

9. Section Reprise de l'historique (Notion)

Cette section permet de reprendre les soldes historiques des membres.

Elle contient :

Nom du membre.

Rôle.

Dette restante.

En attente d'imputation.

Bouton Importer les soldes d'ouverture.

9.1. Apparition du tableau

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




En-tête du tableau

	

Apparition de la carte

	

Opacité 0 → 1

	

200 ms, power2.out

	

Immédiat




Première ligne

	

Tableau visible

	

Y 6 px → 0, opacité 0 → 1

	

250 ms, power2.out

	

40 ms




Deuxième ligne

	

Tableau visible

	

Y 6 px → 0, opacité 0 → 1

	

250 ms, power2.out

	

85 ms




Troisième ligne

	

Tableau visible

	

Y 6 px → 0, opacité 0 → 1

	

250 ms, power2.out

	

130 ms




Quatrième ligne

	

Tableau visible

	

Y 6 px → 0, opacité 0 → 1

	

250 ms, power2.out

	

175 ms




Avatar membre

	

Ligne visible

	

Scale 0.9 → 1

	

180 ms, power2.out

	

Simultané




Badge rôle

	

Ligne visible

	

Opacité 0 → 1

	

180 ms, power2.out

	

40 ms

9.2. Champs Dette restante et En attente d'imputation

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Champ dette

	

Survol

	

Bordure neutre → bleu clair

	

150 ms, power2.out

	

Immédiat




Champ dette

	

Focus

	

Bordure grise → bleu

	

180 ms, power2.out

	

Immédiat




Champ dette

	

Saisie

	

Valeur mise à jour immédiatement

	

Sans tween

	

Immédiat




Champ excédent

	

Focus

	

Bordure ambre → bleu

	

180 ms, power2.out

	

Immédiat




Champ excédent

	

Saisie

	

Valeur mise à jour immédiatement

	

Sans tween

	

Immédiat




Champ modifié

	

Perte de focus

	

Bordure bleue → neutre

	

180 ms, power2.out

	

Immédiat




Ligne modifiée

	

Modification

	

Fond neutre → bleu très clair

	

180 ms, power2.out

	

Immédiat




Ligne modifiée

	

Annulation de modification

	

Fond bleu clair → neutre

	

180 ms, power2.out

	

Immédiat




Infobulle d'information

	

Survol de l'icône

	

Opacité 0 → 1, Y 5 px → 0

	

180 ms, power2.out

	

50 ms




Infobulle

	

Sortie du survol

	

Opacité 1 → 0

	

150 ms, power2.in

	

Immédiat

Précision importante :

La dette restante est affichée en texte foncé. Les montants en attente d'imputation utilisent un fond ambre clair, sans alerte rouge.

Les valeurs doivent être formatées avec des espaces comme séparateurs de milliers et une police à chiffres tabulaires.

9.3. Importer les soldes d'ouverture

L'import constitue une action importante. Il doit être accompagné d'un retour visuel précis.

Étape 1 : ouverture du processus d'import

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Bouton Importer

	

Survol

	

Fond blanc → bleu très clair

	

180 ms, power2.out

	

Immédiat




Icône import

	

Survol

	

Y 0 → -2 px

	

180 ms, power2.out

	

Simultané




Dialogue d'import

	

Clic

	

Overlay 0 → 1, dialogue scale 0.97 → 1

	

250 ms, power3.out

	

Immédiat




Titre du dialogue

	

Ouverture

	

Opacité 0 → 1

	

200 ms, power2.out

	

50 ms




Zone de sélection

	

Ouverture

	

Opacité 0 → 1, Y 8 px → 0

	

250 ms, power2.out

	

80 ms

Étape 2 : sélection et validation

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Zone de dépôt

	

Survol d'un fichier

	

Bordure grise → bleue

	

180 ms, power2.out

	

Immédiat




Zone de dépôt

	

Glisser-déposer

	

Fond blanc → bleu très clair

	

180 ms, power2.out

	

Immédiat




Icône fichier

	

Fichier sélectionné

	

Scale 0.8 → 1, opacité 0 → 1

	

200 ms, back.out(1.3)

	

Immédiat




Nom du fichier

	

Sélection

	

Opacité 0 → 1

	

200 ms, power2.out

	

Simultané




Bouton Valider

	

Fichier valide

	

Opacité 0.6 → 1

	

180 ms, power2.out

	

Immédiat




Bouton Valider

	

Clic

	

Texte Valider → Importation en cours

	

180 ms, power2.out

	

Immédiat

Étape 3 : traitement

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Indicateur de chargement

	

Import lancé

	

Opacité 0 → 1

	

150 ms, power2.out

	

Immédiat




Spinner

	

Traitement

	

Rotation continue

	

600 ms par tour, linear

	

Tant que nécessaire




Barre de progression

	

Progression connue

	

Largeur 0 → progression réelle

	

250 ms, power2.out

	

Selon progression




Texte de progression

	

Changement d'état

	

Fondu entre les messages

	

180 ms, power2.out

	

Immédiat




Bouton

	

Traitement

	

Texte remplacé par état de chargement

	

180 ms, power2.out

	

Immédiat

Si la progression réelle n'est pas disponible, utiliser un indicateur indéterminé. Ne jamais afficher un faux pourcentage.

Étape 4 : résultat de l'import

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Icône de succès

	

Import réussi

	

Scale 0.7 → 1, opacité 0 → 1

	

250 ms, back.out(1.3)

	

Immédiat




Message de succès

	

Import réussi

	

Y 6 px → 0, opacité 0 → 1

	

200 ms, power2.out

	

50 ms




Tableau

	

Import réussi

	

Actualisation des valeurs

	

250 ms, power2.out

	

Immédiat




Lignes actualisées

	

Import réussi

	

Fond bleu clair → fond normal

	

300 ms, power2.out

	

Stagger 40 ms




Dialogue

	

Fermeture

	

Opacité 1 → 0

	

180 ms, power2.in

	

Après confirmation de lecture

En cas d'erreur, afficher un message explicatif dans le dialogue. Le fichier sélectionné et les données déjà saisies doivent être conservés lorsque cela est possible.

Reduced motion : supprimer le spinner décoratif si nécessaire, conserver un indicateur statique de traitement, afficher les résultats sans déplacement ni scale.

10. États de chargement et squelettes

Les squelettes doivent éviter les changements brutaux de mise en page.

Il faut prévoir des skeletons distincts pour les différentes zones.

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Skeleton titre

	

Chargement initial

	

Rectangle gris clair visible

	

150 ms, power2.out

	

Immédiat




Skeleton module

	

Chargement des paramètres

	

Cartes fantômes avec dimensions définitives

	

200 ms, power2.out

	

Simultané




Skeleton plafond

	

Chargement des règles

	

Deux lignes et un champ fantôme

	

200 ms, power2.out

	

Simultané




Skeleton excédent

	

Chargement des règles

	

Trois lignes radio fantômes

	

200 ms, power2.out

	

Simultané




Skeleton répartition

	

Chargement

	

Barre et deux valeurs fantômes

	

200 ms, power2.out

	

Simultané




Skeleton historique

	

Chargement des membres

	

Quatre lignes fantômes

	

200 ms, power2.out

	

Simultané




Shimmer

	

Pendant chargement

	

Dégradé lumineux se déplaçant de gauche à droite

	

1 200 ms, linear

	

Boucle




Fin de chargement

	

Réponse API reçue

	

Skeleton opacité 1 → 0

	

180 ms, power2.in

	

Immédiat




Contenu chargé

	

Réponse API reçue

	

Opacité 0 → 1

	

250 ms, power2.out

	

Simultané

Bonnes pratiques

Les skeletons doivent reprendre les dimensions exactes des éléments réels.

Ne pas utiliser de shimmer sur chaque élément individuellement : un seul mouvement continu par zone suffit.

Ne jamais masquer les zones déjà chargées lorsqu'une autre section est actualisée.

Éviter de faire clignoter les cartes.

Reduced motion : remplacer le shimmer par un fond statique gris clair.

11. État vide

L'état vide intervient notamment lorsque l'organisation ne possède aucun historique à reprendre.

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Zone vide

	

Aucun membre historique

	

Opacité 0 → 1

	

250 ms, power2.out

	

Immédiat




Icône illustrative

	

Apparition

	

Scale 0.95 → 1

	

200 ms, power2.out

	

40 ms




Titre

	

Apparition

	

Y 6 px → 0, opacité 0 → 1

	

200 ms, power2.out

	

70 ms




Description

	

Apparition

	

Opacité 0 → 1

	

200 ms, power2.out

	

100 ms




Bouton Importer

	

Apparition

	

Opacité 0 → 1, Y 5 px → 0

	

200 ms, power2.out

	

130 ms




Tableau

	

Première donnée disponible

	

Opacité 0 → 1

	

250 ms, power2.out

	

Immédiat




État vide

	

Première donnée disponible

	

Opacité 1 → 0

	

180 ms, power2.in

	

Simultané

Texte recommandé :

Aucun solde historique

Vous pouvez importer ou saisir les soldes d'ouverture des membres de votre organisation.

Bouton : « Importer les soldes d'ouverture ».

Reduced motion : afficher ou masquer instantanément l'état vide avec une transition d'opacité de 150 ms maximum.

12. Apparition, disparition et réordonnancement des éléments

Cette section concerne les changements de structure : ajout, suppression, déplacement ou actualisation des membres.

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Nouvelle ligne membre

	

Ajout

	

Y 8 px → 0, opacité 0 → 1

	

250 ms, power3.out

	

Immédiat




Ligne supprimée

	

Suppression

	

Opacité 1 → 0, hauteur → 0

	

250 ms, power2.in

	

Immédiat




Ligne déplacée

	

Réordonnancement

	

Ancienne position → nouvelle position

	

300 ms, power2.inOut

	

Flip




Badge de rôle

	

Modification

	

Ancien badge disparaît, nouveau apparaît

	

200 ms, power2.out

	

30 ms




Nouvelle valeur

	

Modification

	

Chiffre précédent → chiffre actualisé

	

250 ms, power2.out

	

Immédiat




Carte actualisée

	

Réponse API

	

Opacité 0.8 → 1

	

180 ms, power2.out

	

Immédiat




Bouton contextuel

	

Apparition

	

Opacité 0 → 1, scale 0.96 → 1

	

180 ms, power2.out

	

Immédiat




Bouton contextuel

	

Disparition

	

Opacité 1 → 0

	

150 ms, power2.in

	

Immédiat

Utilisation de GSAP Flip

Pour le réordonnancement des lignes, utiliser Flip plutôt que d'animer manuellement les coordonnées.

JavaScript
const state = Flip.getState(".member-row");

// Mise à jour de l'ordre dans React

Flip.from(state, {
  duration: 0.3,
  ease: "power2.inOut",
  absolute: false,
  stagger: 0.04
});

Attention à conserver des clés React stables sur les membres. Le réordonnancement ne doit pas provoquer de perte de focus dans un champ en cours d'édition.

Reduced motion : réordonner immédiatement les éléments, sans interpolation spatiale.

13. Retours d'action : succès, erreur et avertissement

Les retours d'action doivent être facilement identifiables, mais jamais agressifs.

13.1. Enregistrement réussi

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Bouton Enregistrer

	

Clic

	

Texte → spinner et Enregistrement...

	

180 ms, power2.out

	

Immédiat




Bouton

	

Succès API

	

État chargement → Enregistré

	

200 ms, power2.out

	

Immédiat




Icône succès

	

Succès API

	

Scale 0.7 → 1, opacité 0 → 1

	

200 ms, back.out(1.3)

	

Simultané




Bordure carte

	

Succès API

	

Bordure neutre → vert très discret

	

250 ms, power2.out

	

30 ms




Notification toast

	

Succès API

	

Y 12 px → 0, opacité 0 → 1

	

250 ms, power3.out

	

Immédiat




Notification toast

	

Expiration

	

Opacité 1 → 0, Y 0 → -5 px

	

200 ms, power2.in

	

Après 3 000 ms

Message recommandé :

« Les paramètres financiers ont été enregistrés. »

13.2. Erreur d'enregistrement

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Bouton Enregistrer

	

Erreur API

	

Chargement → état normal

	

180 ms, power2.out

	

Immédiat




Champ invalide

	

Validation

	

Bordure neutre → rouge système

	

180 ms, power2.out

	

Immédiat




Message d'erreur

	

Validation

	

Opacité 0 → 1, Y -4 px → 0

	

200 ms, power2.out

	

30 ms




Icône erreur

	

Apparition

	

Scale 0.8 → 1

	

180 ms, power2.out

	

Simultané




Toast erreur

	

Erreur API

	

Y 12 px → 0, opacité 0 → 1

	

250 ms, power3.out

	

Immédiat




Toast erreur

	

Disparition

	

Opacité 1 → 0

	

180 ms, power2.in

	

Après 4 000 ms

Le rouge est exclusivement réservé aux erreurs système et aux validations incorrectes.

Les erreurs ne doivent pas supprimer les données saisies.

13.3. Avertissements non bloquants

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Message d'avertissement

	

Détection d'une incohérence

	

Opacité 0 → 1

	

200 ms, power2.out

	

Immédiat




Fond ambre

	

Avertissement

	

Fond blanc → ambre très clair

	

200 ms, power2.out

	

Simultané




Icône information

	

Apparition

	

Scale 0.9 → 1

	

180 ms, power2.out

	

Simultané




Message

	

Résolution

	

Opacité 1 → 0

	

180 ms, power2.in

	

Immédiat

Reduced motion : tous les retours restent visibles, mais sans translation ni scale.

14. Pied de page collant

Le pied de page contient Annuler et Enregistrer.

Il doit rester stable et accessible pendant le défilement.

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Pied de page

	

Entrée de page

	

Y 10 px → 0, opacité 0 → 1

	

250 ms, power2.out

	

À l'entrée




Bouton Annuler

	

Survol

	

Fond blanc → gris très clair

	

180 ms, power2.out

	

Immédiat




Bouton Annuler

	

Clic

	

Scale 1 → 0.98 → 1

	

180 ms, power2.out

	

Immédiat




Bouton Enregistrer

	

Survol

	

Bleu → bleu légèrement plus foncé

	

180 ms, power2.out

	

Immédiat




Bouton Enregistrer

	

Pression

	

Scale 1 → 0.97

	

120 ms, power2.out

	

Immédiat




Bouton Enregistrer

	

Relâchement

	

Scale 0.97 → 1

	

150 ms, power2.out

	

Immédiat




Bouton Enregistrer

	

Modification détectée

	

État normal → état disponible

	

180 ms, power2.out

	

Immédiat




Bouton Enregistrer

	

Aucune modification

	

Opacité 1 → 0.65

	

180 ms, power2.out

	

Immédiat




Bouton Enregistrer

	

Enregistrement

	

Texte → indicateur de chargement

	

180 ms, power2.out

	

Immédiat




Pied de page

	

Défilement

	

Position fixe, sans mouvement parasite

	

Aucune

	

Permanent

Annuler

Si l'utilisateur clique sur Annuler alors que des modifications sont présentes, ouvrir un dialogue :

« Annuler les modifications ? »

Deux choix :

Continuer les modifications.

Abandonner les modifications.

L'abandon doit restaurer les dernières valeurs enregistrées, sans animation de chiffres inutile.

Reduced motion : supprimer les scales et translations, conserver les changements de couleur et de visibilité.

15. Transitions entre vues

Les vues concernées sont :

Paramètres → Membres.

Paramètres → Responsabilisation.

Paramètres → Finance.

Finance → autre page de la sidebar.

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Ancien contenu

	

Changement d'onglet

	

Opacité 1 → 0

	

150 ms, power2.in

	

Immédiat




Nouvel onglet

	

Changement d'onglet

	

Opacité 0 → 1, Y 8 px → 0

	

250 ms, power2.out

	

Immédiat après changement




Indicateur actif

	

Changement d'onglet

	

Translation vers le nouvel onglet

	

300 ms, power3.out

	

Simultané




Sidebar

	

Navigation

	

Aucun changement structurel

	

Aucune

	

Permanent




Titre page

	

Navigation

	

Opacité 0 → 1, Y 8 px → 0

	

250 ms, power2.out

	

30 ms




Breadcrumb

	

Navigation

	

Opacité 0 → 1

	

200 ms, power2.out

	

Simultané




Nouveau contenu

	

Navigation

	

Entrée progressive des cartes

	

300 ms, power3.out

	

Stagger 60 ms

Gestion de l'historique du navigateur

Le retour navigateur restaure la vue précédente.

L'onglet actif correspond toujours à l'URL.

Les états de formulaire non enregistrés doivent être protégés.

Les transitions ne doivent pas provoquer de double requête API.

Reduced motion : remplacement par un changement instantané de vue avec éventuellement 100 ms d'opacité.

16. Micro-interactions globales

Ces interactions concernent les boutons, les cartes, les champs, les radios, les cases à cocher et les icônes.

Élément

	

Déclencheur

	

Animation (départ → arrivée)

	

Durée et easing

	

Délai / enchaînement




Bouton primaire

	

Survol

	

Bleu → bleu plus foncé

	

180 ms, power2.out

	

Immédiat




Bouton primaire

	

Pression

	

Scale 1 → 0.97

	

120 ms, power2.out

	

Immédiat




Bouton primaire

	

Relâchement

	

Scale 0.97 → 1

	

150 ms, power2.out

	

Immédiat




Bouton secondaire

	

Survol

	

Fond blanc → gris clair

	

180 ms, power2.out

	

Immédiat




Carte

	

Survol

	

Ombre très légère → légèrement renforcée

	

200 ms, power2.out

	

Immédiat




Champ de saisie

	

Focus

	

Bordure neutre → bleu

	

180 ms, power2.out

	

Immédiat




Champ de saisie

	

Perte de focus

	

Bordure bleue → neutre

	

180 ms, power2.out

	

Immédiat




Radio

	

Sélection

	

Point scale 0 → 1

	

180 ms, power2.out

	

Immédiat




Checkbox

	

Sélection

	

Check scale 0.5 → 1

	

180 ms, power2.out

	

Immédiat




Icône informative

	

Survol

	

Opacité 0.7 → 1

	

150 ms, power2.out

	

Immédiat




Badge

	

Apparition

	

Scale 0.95 → 1

	

180 ms, power2.out

	

Immédiat




Tooltip

	

Apparition

	

Opacité 0 → 1, Y 4 px → 0

	

180 ms, power2.out

	

80 ms




Tooltip

	

Disparition

	

Opacité 1 → 0

	

150 ms, power2.in

	

Immédiat




Switch

	

Clic

	

Curseur glisse de sa position initiale à la nouvelle

	

200 ms, power2.out

	

Immédiat




Slider

	

Déplacement

	

Barre et valeurs actualisées

	

150 ms, power2.out

	

Immédiat




Avatar

	

Survol

	

Scale 1 → 1.04

	

180 ms, power2.out

	

Immédiat

Reduced motion : conserver les états visuels de survol, focus et clic. Supprimer les transformations géométriques.

17. Accessibilité et prefers-reduced-motion

La prise en charge de prefers-reduced-motion est obligatoire.

Il faut également respecter :

Le focus clavier.

Les éléments interactifs avec une zone de clic suffisante.

Les états désactivés.

Les annonces accessibles des retours de validation.

La navigation sans souris.

Configuration GSAP
JavaScript
const media = gsap.matchMedia();

media.add(
  "(prefers-reduced-motion: no-preference)",
  () => {
    const ctx = gsap.context(() => {
      // Animations complètes
      gsap.from(".finance-card", {
        y: 14,
        opacity: 0,
        stagger: 0.07,
        duration: 0.3,
        ease: "power3.out"
      });
    });

    return () => ctx.revert();
  }
);

media.add(
  "(prefers-reduced-motion: reduce)",
  () => {
    gsap.set(
      ".finance-card",
      {
        clearProps: "transform",
        opacity: 1
      }
    );
  }
);

Ne pas appliquer une animation de scale ou de déplacement aux utilisateurs ayant demandé une réduction des mouvements.

18. Architecture technique React + GSAP

Pour éviter les conflits entre React et GSAP, il faut séparer les responsabilités.

Technologie

	

Responsabilité




React

	

Gestion des états, formulaires et interactions




Zustand ou Context

	

État global des paramètres financiers




GSAP

	

Animations des composants




GSAP Flip

	

Réorganisation des lignes et éléments




GSAP MatchMedia

	

Gestion des préférences de mouvement




React Hook Form

	

Gestion des champs et validation




API FastAPI

	

Persistance des paramètres financiers




CSS

	

États de base, focus, hover et layout

Organisation suggérée
Texte brut
src/
├── components/
│   └── settings/
│       ├── FinanceSettings.tsx
│       ├── FinancialModuleCard.tsx
│       ├── MonthlyCapCard.tsx
│       ├── ExcessPolicyCard.tsx
│       ├── DistributionCard.tsx
│       ├── OpeningBalancesCard.tsx
│       ├── MembersBalanceTable.tsx
│       └── ImportOpeningBalancesDialog.tsx
│
├── animations/
│   ├── settings.motion.ts
│   ├── navigation.motion.ts
│   ├── dialogs.motion.ts
│   ├── forms.motion.ts
│   ├── tables.motion.ts
│   └── motion.config.ts
│
└── stores/
    └── finance-settings.store.ts
Règle d'implémentation

Chaque composant doit gérer ses propres animations locales. La timeline principale ne doit gérer que l'orchestration de l'entrée initiale.

Exemple :

TypeScript
useGSAP(() => {
  const timeline = gsap.timeline();

  timeline.fromTo(
    ".module-icon",
    {
      scale: 0.9,
      opacity: 0
    },
    {
      scale: 1,
      opacity: 1,
      duration: 0.25,
      ease: "power2.out"
    }
  );

}, {
  scope: containerRef,
  dependencies: []
});

Toujours nettoyer les animations à la destruction des composants. Ne pas multiplier les timelines concurrentes sur un même élément.

19. Récapitulatif des priorités d'implémentation

Je recommande de réaliser les animations dans cet ordre :

Priorité 1 — Essentielle

P0

Activation et désactivation du module financier.

Dialogue de confirmation et mention d'usage.

Sélection du plafond.

Mise à jour dynamique de l'excédent.

Curseur de répartition.

Enregistrement et retours d'action.

Priorité 2 — Import et données

P1

Import des soldes d'ouverture.

Chargement des données et skeletons.

Modification des champs financiers.

Apparition et réordonnancement des lignes.

États vides et erreurs.

Priorité 3 — Finition

P2

Entrée orchestrée de la page.

Navigation et transitions entre onglets.

Survol des cartes et boutons.

Tooltips et micro-interactions.

Optimisation reduced motion.

20. Critères de validation finale

Critère

	

Résultat attendu




Fluidité

	

Aucun mouvement saccadé




Réactivité

	

Actions immédiatement exécutables




Cohérence

	

Même langage motion sur toutes les cartes




Import

	

États de chargement et résultat explicites




Finance

	

Les calculs et affichages restent synchronisés




Persistance

	

Aucune donnée perdue pendant une animation




Accessibilité

	

Fonctionnement clavier et reduced motion




Performance

	

Animations privilégiant transform et opacity




Responsabilité

	

Aucune animation ne bloque les appels API




Lisibilité

	

Aucun montant ou libellé difficile à lire pendant une transition

Ma recommandation finale : pour SOON LEDGER, privilégie une motion design sobre, précise et professionnelle. Les animations les plus importantes ne sont pas les effets de déplacement des cartes, mais les changements d'état financiers : activation du module, évolution du plafond, imputation de l'excédent, répartition et import des soldes.

C'est à ces moments que l'animation doit aider l'utilisateur à comprendre exactement ce que son action vient de modifier.