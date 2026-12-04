# Prompts envoyés à ChatGPT pour les maquettes SOON LEDGER

Préambule commun (ajouté à chaque prompt) :

> Maquette UI haute fidélité d'une application web SaaS B2B « SOON LEDGER », vue desktop 1536x1024. Style : light mode, fond #F8FAFC, cartes blanches radius 14px, bordures fines #E2E8F0, ombres très légères, police Inter, icônes Lucide outline, bouton primaire bleu #2563EB, texte #0F172A, texte secondaire #64748B. Barre latérale gauche navy #0B1220 avec le symbole S bleu et « SOON LEDGER », menu : Vue d'ensemble, Tâches, Projets, Revues, Responsabilisation, Règlement, Finance, Rapports, Paramètres. Tous les textes en français, lisibles et sans fautes. Pas d'emoji, pas de rouge dominant, ton factuel et non punitif. Devise FCFA.

| # | Écran | Contenu demandé |
|---|---|---|
| 1 | Tableau de bord collaborateur | Bonjour + date ; 4 KPI (tâches en cours, échéances cette semaine, preuves à soumettre, taux d'engagements tenus 92 %) ; liste « Mes tâches » avec statut, échéance, badges de preuves ; « Corrections demandées » ; « Dossiers me concernant » |
| 2 | Tableau de bord manager / décideur | KPI (en retard, à valider, manquements à examiner, blocages) ; file « Validations en attente » ; « Blocages signalés » ; graphique de livraison à temps sur 8 semaines |
| 3 | Kanban des tâches | Colonnes À faire / En cours / Bloquée / Soumise / Validée ; cartes avec assigné, échéance, badge « En retard » discret, nombre de preuves |
| 4 | Création rapide de tâche | Panneau latéral droit : titre, assigné, échéance, priorité, projet (facultatif), critères de réussite, preuves attendues avec groupes « Toutes requises » / « Au moins une », options avancées repliées |
| 5 | Revue d'une tâche | Critères à cocher, preuves attendues vs soumises côte à côte (lien PR, PDF, checklist), historique, boutons Valider / À corriger / Poser une question |
| 6 | Dossier de manquement | Faits constatés, règle et version du règlement, chronologie, justification de la personne, délai, zone de décision motivée (Aucune suite / Avertissement / Sanction) |
| 7 | Synthèse financière mensuelle | Module activé ; tableau par cofondateur : nouvelles sanctions, plafond 50 000 FCFA, report, récupéré, dette restante ; journal des événements |


## Sprint 1 (3 décembre 2026)

Même préambule, complété : « jamais de marteau ni de balance », « les retards sont en ambre #F59E0B, jamais en rouge », utilisateur affiché en haut à droite selon l'écran.

| # | Écran | Contenu demandé |
|---|---|---|
| 8 | Liste des tâches | Onglets Mes tâches / Mon équipe / En retard / Toutes, filtres, recherche, « Nouvelle tâche » (C) ; tableau groupé par échéance (En retard, Aujourd'hui, Cette semaine, Plus tard) ; colonnes assigné, assignée par, échéance, priorité, statut, preuves, commentaires ; ligne survolée ; barre d'actions flottante sur sélection multiple |
| 9 | Kanban corrigé | 5 colonnes avec compteur et « + » ; badges ambre « En retard » ; ligne de blocage avec qui l'a signalé ; « Validée par » ; carte en glisser-déposer avec emplacement en pointillés |
| 10 | Création rapide corrigée | Panneau droit sur le Kanban ; « Assignée par vous » ; critères éditables sans case ; groupes de preuves Toutes requises / Au moins une ; options avancées repliées ; « Créer la tâche » (Ctrl + Entrée) |
| 11 | Détail d'une tâche | En-tête (statut, priorité, échéance, Signaler un blocage, Soumettre pour validation) ; description, critères, preuves attendues vs soumises ; Commentaires / Historique ; carte Détails (assignée par + date, reviewer) ; historique récent |
| 12 | Projets | Grille de cartes (statut, responsable, membres, progression, retards, blocages, prochaine échéance) + panneau « Nouveau projet » — générée le 3 déc. 2026 (nouvelle conversation, 1536 × 1024) |
| 13 | Revues | File des tâches soumises (mini-barre de preuves, En retard, v2), alternatives proposées Accepter / Refuser, indicateurs « Cette semaine » — 3 déc. 2026 |
| 14 | Revue d'une tâche | Critères, preuves soumises par version (v1 / v2), message de l'assignée, décision Valider / Demander une correction / Poser une question, revues précédentes — 3 déc. 2026 |
| 15 | Proposer une preuve alternative | Dialogue sur le détail : exigence d'origine, type (lien, fichier, texte, checklist), intitulé, justification obligatoire, note sur l'assignateur — 3 déc. 2026 |

Après chaque image, demande de **spécification motion** (texte) : un tableau par zone, colonnes Élément | Déclencheur | Animation (départ → arrivée) | Durée et easing | Délai / enchaînement ; séquence d'entrée orchestrée, chaque composant, squelettes, état vide, apparition / disparition / réordonnancement, retours d'action, transitions entre vues, micro-interactions ; 150–600 ms, easing doux, rien ne retarde une action, alternative `prefers-reduced-motion` pour chaque ligne.
