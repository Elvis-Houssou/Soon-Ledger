# Maquettes SOON LEDGER (v1, générées avec ChatGPT le 2 décembre 2026)

Les prompts envoyés sont dans [../branding/prompts_maquettes.md](../branding/prompts_maquettes.md).
Ce sont des **images** (pas des fichiers Figma) : elles servent à valider la direction et les parcours avec les utilisateurs, pas à être découpées par un développeur.

| # | Fichier | Écran |
|---|---|---|
| 1 | [01_dashboard_collaborateur.png](01_dashboard_collaborateur.png) | Tableau de bord collaborateur |
| 2 | [02_dashboard_manager.png](02_dashboard_manager.png) | Tableau de bord manager / décideur |
| 3 | [03_kanban_taches.png](03_kanban_taches.png) | Kanban des tâches |
| 4 | [04_creation_tache.png](04_creation_tache.png) | Création rapide de tâche (preuves ET/OU) |
| 5 | [05_revue_tache.png](05_revue_tache.png) | Revue d'une tâche (preuves attendues vs soumises) |
| 6 | [06_dossier_manquement.png](06_dossier_manquement.png) | Dossier de manquement et décision |
| 7 | [07_synthese_financiere.png](07_synthese_financiere.png) | Synthèse financière mensuelle (module activé) |

## Sprint 1 (générées le 3 décembre 2026, avec leur spécification motion)

Règle depuis le 3 déc. 2026 : **aucun écran n'est codé sans maquette ChatGPT validée**, et chaque maquette est accompagnée d'une spécification d'animation élément par élément (dossier [motion/](motion/)), implémentée avec GSAP.

| # | Maquette | Spécification motion | Écran |
|---|---|---|---|
| 8 | [08_liste_taches.png](08_liste_taches.png) | [motion/08_liste_taches_motion.md](motion/08_liste_taches_motion.md) | Liste des tâches groupée par échéance, sélection multiple |
| 9 | [09_kanban_taches.png](09_kanban_taches.png) | [motion/09_kanban_taches_motion.md](motion/09_kanban_taches_motion.md) | Kanban corrigé (remplace la 3) : retards ambre, blocages, glisser-déposer |
| 10 | [10_creation_tache.png](10_creation_tache.png) | [motion/10_creation_tache_motion.md](motion/10_creation_tache_motion.md) | Création rapide corrigée (remplace la 4) : sans cases cochées, assignation tracée |
| 11 | [11_detail_tache.png](11_detail_tache.png) | [motion/11_detail_tache_motion.md](motion/11_detail_tache_motion.md) | Détail d'une tâche : critères, preuves, commentaires, historique |
| 12 | [12_projets.png](12_projets.png) | [motion/12_projets_motion.md](motion/12_projets_motion.md) | Projets : grille de cartes (progression, retards, blocages) et panneau « Nouveau projet » |
| 13 | [13_revues.png](13_revues.png) | [motion/13_revues_motion.md](motion/13_revues_motion.md) | Revues : file des tâches soumises, alternatives proposées, indicateurs de la semaine |
| 14 | [14_revue_tache.png](14_revue_tache.png) | [motion/14_revue_tache_motion.md](motion/14_revue_tache_motion.md) | Revue d'une tâche : critères, preuves soumises par version, décision Valider / À corriger / Question |
| 15 | [15_alternative.png](15_alternative.png) | [motion/15_alternative_motion.md](motion/15_alternative_motion.md) | Proposer une preuve alternative : type, contenu, justification obligatoire |

### Écarts relevés sur 8 à 12 (corrigés au développement)
| Écran | Écart | Correction |
|---|---|---|
| 8, 9, 11 | Badge de priorité « Haute » en rouge | Rouge réservé aux vrais incidents : « Haute » en ambre foncé, texte #B45309 |
| 11 | Titre « Préparer de démo client » | « Préparer la démo client SOON TRADE » |
| 11 | Les preuves (dépôt, groupes satisfaits) relèvent du Sprint 2 | Au Sprint 1, la section affiche les preuves attendues en lecture ; le dépôt arrive au Sprint 2 |
| 10 | Une carte en cours de glisser-déposer reste visible derrière le panneau | Artefact de la maquette, sans effet |
| 12 | Onglet « Actifs (3) » sélectionné mais les 5 projets affichés (en pause et terminé compris) | L'onglet filtre réellement : « Actifs » n'affiche que les projets actifs |
| 12 | Description et membres marqués obligatoires | Optionnels (l'API les accepte vides) ; seuls le nom et le responsable sont requis |
| 12 | Champ « Statut » à la création (Terminé possible) | Un projet naît Actif ; le statut se change ensuite depuis le menu ⋮ de la carte |
| 12 | Mêmes chiffres sur toutes les cartes (69 %, 18/26, 3 en retard) | Valeurs réelles calculées à partir des tâches de chaque projet |
| 12 | Lien « Ouvrir le projet » | Ouvre la liste des tâches filtrée sur ce projet (pas de page projet dédiée au Sprint 1) |

### Écarts relevés sur 13 à 15 (corrigés au développement)
| Écran | Écart | Correction |
|---|---|---|
| 13 | Tâche soumise avec « 1 exigence manquante » | Impossible : on ne soumet que lorsque toutes les preuves exigées sont fournies |
| 15 | Bouton d'en-tête « Marquer comme terminée » | Pas de statut « terminée » : l'assigné soumet pour validation |
| 14 | Cases à cocher sur les critères | Aide visuelle pour le reviewer, non enregistrée (la décision et son motif font foi) |
| 15 | Exigence « Vidéo de la démo » avec icône lecture | Pas de preuve vidéo au MVP : types lien, fichier, texte, checklist |
| 15 | Page de fond (onglets Détails, Livrables attendus, Informations) différente de la 11 | La page de détail reste celle de la maquette 11 ; seul le dialogue est repris |
| 15 | Spec motion : champ URL / zone de dépôt dans le dialogue | La proposition définit la preuve (type, intitulé, motif) ; le dépôt se fait une fois l'alternative acceptée |
| 14 | Bouton « Tâche suivante » | Affiché seulement si la file actualisée contient une autre tâche à revoir |

## Sprint 3 (générées le 4 décembre 2026, avec leur spécification motion)

Prompts : [../branding/prompts_maquettes.md](../branding/prompts_maquettes.md#sprint-3-préparés-le-4-décembre-2026-à-générer). Les cinq écrans sont codés (`apps/web/src/features/accountability/`).

| # | Maquette | Spécification motion | Écran |
|---|---|---|---|
| 16 | `16_responsabilisation.png` | `motion/16_responsabilisation_motion.md` | Liste des dossiers, suggestions de retard, indicateurs du mois |
| 17 | `17_dossier_manquement.png` | `motion/17_dossier_manquement_motion.md` | Dossier : faits, règle et version, justification, chronologie, décision à 2 décideurs (remplace la 6) |
| 18 | `18_constater_manquement.png` | `motion/18_constater_manquement_motion.md` | Panneau « Constater un manquement » |
| 19 | `19_reglement.png` | `motion/19_reglement_motion.md` | Règlement en vigueur, brouillon, versions |
| 20 | `20_parametres_responsabilisation.png` | `motion/20_parametres_responsabilisation_motion.md` | Modèles et réglages de la politique |

### Écarts relevés sur 16 à 20 (corrigés au développement)
| Écran | Écart | Correction |
|---|---|---|
| 16 | « 1 / 2 décideurs » sur chaque ligne | La liste de l'API ne donne que le nombre de décisions : « n décisions » |
| 16 | Pagination sous le tableau | Non implémentée au MVP (filtres et recherche suffisent au volume attendu) |
| 17 | Motif de décision limité à 500 caractères | 2 000, comme l'API |
| 18 | « La personne sera notifiée » | Les notifications arrivent au Sprint 5 : « pourra se justifier… » |
| 18 | Date de fin exacte du délai | Affichée seulement en heures calendaires (en heures ouvrées, elle dépend des absences) |
| 19 | Réordonner les règles par glisser-déposer | Non implémenté : l'ordre suit la saisie |
| 19 | Coquille « Reviues » | « Reviews » |
| 20 | Icône balance sur « Équilibré » | Icône jauge (la balance évoque la justice, hors ton) |
| 20 | Onglets Général, Notifications, Facturation… | Seuls les modules livrés : Membres et Responsabilisation |
| 20 | Coquille « responsabiliisation » | « responsabilisation » |

## Sprint 4 (générées le 4 décembre 2026, avec leur spécification motion)

Prompts : [../branding/prompts_maquettes.md](../branding/prompts_maquettes.md). Les trois écrans sont codés (`apps/web/src/features/finance/`).

| # | Maquette | Spécification motion | Écran |
|---|---|---|---|
| 21 | `21_finance.png` | `motion/21_finance_motion.md` | Synthèse du mois : indicateurs, tableau par personne, répartition, clôture |
| 22 | `22_journal_financier.png` | `motion/22_journal_financier_motion.md` | Journal en ajout seul, filtres, panneau « Enregistrer une écriture » |
| 23 | `23_parametres_finance.png` | `motion/23_parametres_finance_motion.md` | Activation du module, plafond, excédent, part de la caisse, soldes d'ouverture |

### Écarts relevés sur 21 à 23 (corrigés au développement)
| Écran | Écart | Correction |
|---|---|---|
| 21 | Chiffres par ligne incohérents (comptabilisé + en attente ≠ base du mois) | Toutes les valeurs sont recalculées depuis le journal par l'API |
| 22 | Écriture enregistrée par un « Manager » | Seuls Admin et Décideur enregistrent ; les autres voient leurs seules écritures |
| 22 | Pagination et bouton Exporter | Non implémentés au MVP (filtres suffisants ; export prévu avec les rapports) |
| 23 | Utilisateur affiché « Manager » | Seul l'Admin modifie ces réglages |
| 23 | Coquilles « engagement financiers », « n'éxécute » | « engagements financiers », « n'exécute » |
| 23 | Import Notion complet (tâches, historique) | Limité aux soldes d'ouverture ; l'import des tâches attend l'export Notion réel |

## Sprint 5 (générées le 4 décembre 2026)

Prompts : [../branding/prompts_maquettes.md](../branding/prompts_maquettes.md). Les trois écrans sont codés (`apps/web/src/features/organizations/components/dashboard.tsx`, `apps/web/src/features/notifications/`). Les spécifications motion ont été rédigées par Claude d'après les maquettes : la session ChatGPT anonyme qui les générait a été perdue à la fermeture du navigateur.

| # | Maquette | Spécification motion | Écran |
|---|---|---|---|
| 24 | `24_dashboard_collaborateur.png` | `motion/24_dashboard_collaborateur_motion.md` | Vue d'ensemble d'un collaborateur : indicateurs, anneau de respect des délais, mes tâches, corrections, dossiers, 7 prochains jours |
| 25 | `25_dashboard_manager.png` | `motion/25_dashboard_manager_motion.md` | Vue d'ensemble manager / décideur / admin : indicateurs d'équipe, validations, blocages, dossiers, barres sur 8 semaines, finance du mois |
| 26 | `26_notifications.png` | `motion/26_notifications_motion.md` | Cloche de l'en-tête et centre de notifications (Toutes / Non lues, Aujourd'hui / Plus tôt) |

### Écarts relevés sur 24 à 26
| Écran | Écart | Choix au développement |
|---|---|---|
| 24, 25 | Recherche globale et sélecteur de période | Non implémentés au MVP |
| 25 | Vue manager séparée de la vue personnelle | Les managers voient la vue 25 puis « Mon travail » (blocs de la 24) en dessous |
| 25 | Carte finance pour tous les managers | Réservée aux trésoriers (Admin, Décideur), finance activée |
| 24, 25 | API dédiée au tableau de bord | Composé côté client à partir des listes existantes (tâches, revues, dossiers, mois financier) |
| 26 | E-mails dans la langue de chaque personne | E-mails en français pour l'instant (pas encore de langue par utilisateur) |

## Ce qui est réussi
- Identité respectée partout : sidebar navy, symbole S, Inter, Lucide, bleu #2563EB, ton neutre.
- Les parcours clés du MVP sont lisibles : preuves ET/OU, revue côte à côte, chronologie du dossier, mention « Vous ne pouvez pas décider d'un dossier qui vous concerne », journal financier non modifiable.
- Synthèse financière **cohérente** : totaux des cartes = somme du tableau (25 000 / 10 000 / 15 000 / 20 000 FCFA) et chaque ligne respecte *nouvelles + report − récupéré = dette*.

## Écarts à corriger (à la prochaine itération ou directement en développement)
| Écran | Écart | Correction |
|---|---|---|
| 2, 6, 7 | Icônes **marteau** (Manquements, Décision) et **balance** (Règle applicable, Dette restante) : contraires à la charte | `clipboard-check`, `file-search`, `shield-check`, `wallet` |
| 2, 5, 6, 7 | L'utilisateur connecté est « Marc Koffi — **Manager** » alors que seul un **Décideur/Admin** peut décider et clôturer le mois | Afficher « Décideur » sur les écrans 6 et 7 |
| 6 | Délai de justification « 48 h » | « 24 h » (décision du 2 déc. 2026) |
| 6 | Constat daté du 28 nov. alors que la tâche est soumise le 2 déc. | Le constat se fait après l'échéance ; dates à rendre cohérentes |
| 3 | Le badge discret « En retard » demandé n'apparaît pas | Ajouter un badge ambre sur les cartes dont l'échéance est dépassée |
| 4 | Les critères de réussite et les preuves ont des **cases cochées** à la création, ce qui laisse croire qu'ils sont déjà validés | À la création : simples lignes éditables ; les cases n'apparaissent qu'à la revue (écran 5) |
| 2 | Carte KPI « En retard » en rouge | Ambre (#F59E0B) : le rouge est réservé aux vrais incidents |

---

# Guide de test utilisateurs (à mener par vous)

**Objectif** : vérifier, **avant de coder**, que les utilisateurs comprennent les écrans et que le produit résout leur problème.

**Qui** : 2 cofondateurs d'Émetis + 3 à 5 personnes d'autres organisations (un dirigeant, un manager, un collaborateur).
**Format** : 30 min par personne, en tête-à-tête ou en visio, maquettes affichées une par une. Prenez des notes, ne défendez pas le design.

## Déroulé
1. **Contexte (3 min)** : « Comment suivez-vous aujourd'hui les tâches et les engagements ? Qu'est-ce qui coince ? »
2. **Test des écrans (20 min)** : pour chaque maquette, demandez d'abord « Que voyez-vous ? Que feriez-vous ici ? », puis la tâche ci-dessous.

| Maquette | Tâche à demander | Ce qu'on vérifie |
|---|---|---|
| 1 | « Quelle est votre priorité aujourd'hui ? » | La personne trouve ses tâches et ses preuves à soumettre en moins de 10 s |
| 2 | « Qu'est-ce qui demande votre attention ? » | Validations et blocages sont compris |
| 3 | « Quelle tâche est bloquée, et pourquoi ? » | Les colonnes de statut sont claires |
| 4 | « Créez une tâche qui exige un PDF et, au choix, un lien ou une capture » | La logique « Toutes requises / Au moins une » est comprise **sans explication** |
| 5 | « Ce travail est-il conforme ? Que faites-vous ? » | La comparaison preuves attendues/soumises est claire |
| 6 | « Que s'est-il passé, et quelle décision prendriez-vous ? » | Le dossier paraît **juste** et non punitif |
| 7 | « Combien doit Charles, et pourquoi ? » | Le calcul plafond / report / dette est compris |

3. **Questions de fin (7 min)** :
   - « Sur 10, à quel point cet outil vous serait utile ? Pourquoi pas 10 ? »
   - « Qu'est-ce qui vous ferait refuser de l'utiliser ? »
   - « Qu'est-ce qui manque absolument ? »
   - Pour les collaborateurs : « Vous sentiriez-vous surveillé ou protégé ? »
   - « Combien paieriez-vous par mois pour votre équipe ? »

## Ce qu'on en tire
- Un problème vu par **3 personnes ou plus** est à corriger avant de coder.
- Notez les mots que les gens utilisent : ils doivent devenir les libellés de l'interface.
- Décision finale : on garde le périmètre MVP, on l'ajuste, ou on retire quelque chose.

## Sprint 6 (générées le 7 décembre 2026, avec leur spécification motion)

Prompts : [../branding/prompts_maquettes.md](../branding/prompts_maquettes.md). Les quatre écrans sont codés (`apps/web/src/features/audit/`, `apps/web/src/features/security/`, `apps/web/src/features/auth/components/mfa-step.tsx`, `apps/web/src/features/organizations/components/general-settings.tsx`).

| # | Maquette | Spécification motion | Écran |
|---|---|---|---|
| 27 | `27_journal_audit.png` | `motion/27_journal_audit_motion.md` | Journal d'audit : filtres période, personne, type ; badge d'intégrité de la chaîne ; détail avant / après ; export CSV |
| 28 | `28_mon_compte_securite.png` | `motion/28_mon_compte_securite_motion.md` | Mon compte : profil et engagements tenus, double vérification (QR code, 6 cases), codes de secours, sessions |
| 29 | `29_connexion_2fa.png` | `motion/29_connexion_2fa_motion.md` | Deuxième étape de connexion : code de l'application ou code de secours |
| 30 | `30_parametres_general.png` | `motion/30_parametres_general_motion.md` | Paramètres généraux : nom, fuseau, devise, jours ouvrés, jours fériés, pied de page des modifications |

### Écarts relevés sur 27 à 30
| Écran | Écart | Choix au développement |
|---|---|---|
| 27 | Vue d'équipe pour les managers | Un manager ou un membre ne voit que ses propres actions ; vue complète pour Admin et Décideur |
| 27, 28 | Activation et retrait de la 2FA dans le journal | Non journalisés : la 2FA est propre à la personne, le journal est propre à l'organisation |
| 28 | Onglets Préférences, Notifications, Intégrations ; bouton « Modifier » du profil ; lieu des sessions | Non implémentés au MVP |
| 28 | « Obligatoire pour les Admins » | 2FA facultative, présentée comme fortement recommandée ; l'écran d'activation imposé n'apparaît que si `REQUIRE_ADMIN_2FA=true` |
| 29 | Mise en page dédiée | Reprend le cadre des écrans de connexion existants |
| 30 | Onglets en pilule | Onglets soulignés existants conservés, « Général » ajouté en premier |
| 30 | Fuseau en liste stylisée | Liste native (environ 400 fuseaux, recherche au clavier) |

## Réunions (générées le 7 décembre 2026, avec leur spécification motion)

Prompts : [../branding/prompts_maquettes.md](../branding/prompts_maquettes.md). Écran codé dans `apps/web/src/features/meetings/`.

| # | Maquette | Spécification motion | Écran |
|---|---|---|---|
| 31 | `31_reunions.png` | `motion/31_reunions_motion.md` | Réunions : prochaine réunion avec compte à rebours, planning (rappels, prochaine date, activation), récapitulatifs par mois, semaine en cours, calendrier |
| 32 | `32_planifier_reunion.png` | `motion/32_planifier_reunion_motion.md` | Planifier une réunion : fréquence hebdomadaire ou date unique, jours, heure, durée, lieu, jusqu'à 3 rappels, prochaines dates |
| 33 | `33_recapitulatif_reunion.png` | `motion/33_recapitulatif_reunion_motion.md` | Publier un récapitulatif : réunion liée, date, titre, source, lien, compte rendu collé ; aperçu de lecture |

### Écarts relevés sur 31 à 33
| Écran | Écart | Choix au développement |
|---|---|---|
| 31 | Tri du planning ; menu déroulant sur « Modifier » | Filtre par état seulement ; « Modifier » ouvre directement le panneau |
| 32 | Tableau avec colonne « Participants », fréquence « Chaque mois » | Liste de cartes de la maquette 31 ; tous les membres actifs sont conviés, fréquence hebdomadaire ou date unique seulement |
| 33 | Onglets Agenda / Récapitulatifs / Paramètres, fil d'Ariane | Une seule page ; l'aperçu de lecture est le dépliage d'un récapitulatif dans la liste |
| 33 | Réunion liée obligatoire ; tableau des actions | Réunion liée facultative ; le compte rendu reste du texte collé (listes et intitulés reconnus, pas de tableau) |
| 33 | Coquille « d'ernegistrement » dans l'image | Libellé corrigé |
