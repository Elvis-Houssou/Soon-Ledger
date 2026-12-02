# SOON LEDGER — Proposition de MVP, modèle de données et rôles

> Statut : **PROPOSITION À VALIDER** (1er décembre 2026).
> Base : briefing v2 corrigé + décisions du porteur (module financier désactivé par défaut et activable par organisation, usage entre associés/cofondateurs, CGU de non-responsabilité, pas de procédure d'appel).

---

## 1. Objectif du MVP

> **Émetis abandonne Notion et gère 100 % de ses engagements et sanctions entre cofondateurs dans SOON LEDGER pendant 1 mois complet**, puis **3 organisations externes** l'utilisent au moins 4 semaines.

Critères de réussite mesurables :
| Indicateur | Cible |
|---|---|
| Tâches d'Émetis créées dans l'outil (et non ailleurs) | ≥ 90 % |
| Clôture mensuelle des sanctions | faite dans l'outil, **sans tableur à côté**, en moins de 30 min |
| Écarts de calcul (montants, dettes, reports) | **0** |
| Cofondateurs actifs chaque semaine | 100 % |
| Organisations externes actives après 4 semaines | ≥ 3 |
| Avis « je recommanderais » des utilisateurs | ≥ 7/10 |

---

## 2. Périmètre du MVP

### 2.1 Les 5 parcours qui DOIVENT marcher
1. **Créer et assigner un engagement** : tâche avec critères de réussite, échéance et preuves attendues, en moins d'une minute.
2. **Exécuter et prouver** : l'assigné change le statut, signale un blocage, soumet ses preuves (lien, fichier/image, texte, checklist).
3. **Vérifier** : le reviewer valide, renvoie « à corriger » avec un motif, ou pose une question.
4. **Traiter un manquement** : constat → notification → justification de la personne → décision humaine → aucune suite / avertissement / sanction.
5. **Clôturer le mois** (si le module financier est activé) : amendes du mois, plafond, report, sommes récupérées, dette restante, calculés automatiquement à partir du journal.

### 2.2 Fonctionnalités incluses ✅

| Module | Dans le MVP |
|---|---|
| **Organisation** | Création d'organisation, invitation par email, 4 rôles fixes (§4), paramètres de base (fuseau horaire, devise, jours ouvrés, jours fériés). |
| **Travail** | Projets simples (nom, responsable, membres, statut). Tâches indépendantes ou dans un projet. **Domaine** facultatif. Vues **Liste** et **Kanban**. Filtres « Mes tâches », « Mon équipe », « En retard ». |
| **Tâche** | Création rapide (titre, assigné, échéance, priorité, projet, critères, preuves attendues) + section avancée repliée (description, reviewer). Commentaires. Historique des changements (échéance, critères, preuves) **tracé et notifié**. |
| **Preuves** | Types : **lien, fichier/image, texte, checklist**. Groupes **TOUTES (ET)** / **AU MOINS UNE (OU)** / facultative. L'assigné peut **proposer une preuve alternative** ; l'assignateur accepte ou refuse. |
| **Revue** | Valider / À corriger (motif obligatoire) / Question. |
| **Responsabilisation** | Manquement potentiel créé **par une personne** (ou suggéré automatiquement pour les retards, mais jamais appliqué sans décision). Notification, délai de justification de 24 h (configurable), décision motivée, avertissement ou sanction. La personne concernée ne peut pas décider de son propre dossier. **Avertissement d'abord** : s'il n'existe aucun avertissement encore actif (selon les réglages de récidive de l'organisation), seules les options « Aucune suite » et « Avertissement » sont proposées. L'amende n'est possible qu'en cas de récidive. **Récidive paramétrable** : portée de l'avertissement (par catégorie ou toutes catégories) et durée pendant laquelle il reste actif (mois calendaire, ou N jours/mois glissants). |
| **Règlement** | Catégories avec gravité, description, exemples et conséquence (avertissement / montant). **Versionné** avec date d'effet. Chaque manquement garde la version applicable. Configuration Émetis pré-remplie (barème harmonisé §3.3 bis). |
| **Finance** *(module désactivé par défaut)* | Activation dans les paramètres par un Admin, avec acceptation d'une mention CGU. Journal d'événements financiers (sanction due, paiement/récupération, report, correction, annulation). Plafond mensuel, reports, dette restante, récapitulatif mensuel par personne. Aucune modification silencieuse : correction = écriture inverse. |
| **Tableaux de bord** | **Collaborateur** : mes tâches, échéances, preuves à soumettre, corrections demandées, dossiers me concernant. **Manager/Décideur** : validations en attente, retards, blocages, manquements à examiner, synthèse financière (si activée). |
| **Historique / audit** | Journal de toutes les actions importantes (qui, quoi, quand, avant/après), consultable et exportable en CSV. |
| **Notifications** | In-app + email : tâche assignée, échéance J-1, preuve soumise, à corriger, manquement constaté, décision rendue. |
| **Positif** | Indicateur « engagements tenus » par personne (taux de tâches validées à temps) visible sur le profil. |
| **Technique** | Français, **PWA** (installable sur mobile), mode clair, inscription réservée aux organisations, membres uniquement sur invitation, connexion e-mail + mot de passe ou Google, JWT court + refresh token (« Rester connecté »), 2FA pour les Admins. |

### 2.2 bis Politique de responsabilisation : réglable par chaque organisation

**Principe (décision du 2 déc. 2026)** : SOON LEDGER n'impose aucun modèle. Chaque organisation règle sa politique selon sa vision, dans **Paramètres → Responsabilisation**. Elle part d'un **modèle prêt à l'emploi**, puis ajuste chaque réglage. Chaque changement crée une nouvelle **version** du règlement, avec une date d'effet et sans effet rétroactif.

#### Les réglages
| Réglage | Choix possibles |
|---|---|
| Avertissement avant amende | Oui / Non |
| Portée de l'avertissement | Toutes catégories confondues / Par catégorie |
| Durée de validité de l'avertissement | Mois calendaire / N jours glissants / N mois glissants |
| Délai de justification | N heures ou N jours ; heures calendaires ou ouvrées ; suspendu pendant une absence déclarée (oui/non) |
| Tolérance de retard | 0 à N jours de grâce avant qu'un retard soit constaté |
| Décision | Nombre de décideurs (1 ou 2), réglable **séparément pour les avertissements et pour les amendes** ; la personne concernée est toujours exclue. Si 2 décideurs ne sont pas d'accord, le dossier se clôt sans suite. |
| Conséquences disponibles | Avertissement, entretien, plan d'amélioration, amende (si le module financier est activé) |
| Module financier | Désactivé (défaut) / Activé |
| Plafond mensuel | Aucun / montant |
| Excédent au-dessus du plafond | Compte dans le plafond du mois suivant / Ajouté directement à la dette / Abandonné |
| Répartition des sommes récupérées | % caisse et % personnes éligibles ; règle d'éligibilité |
| Non-cumul d'un même fait | Oui (défaut) / Non |
| Visibilité des dossiers | Personne concernée + décideurs (défaut) / Toute l'équipe |
| Calendrier | Jours ouvrés, jours fériés, fuseau horaire |

#### Les modèles proposés au démarrage
| Modèle | Pour qui | Réglages principaux |
|---|---|---|
| **Strict — Associés** | Cofondateurs et associés liés par un accord signé | 1 avertissement par mois, toutes catégories ; justification sous 24 h ; 2 décideurs ; module financier activé, plafond et report |
| **Équilibré** *(défaut)* | La plupart des équipes | Avertissement par catégorie, valable 3 mois ; justification sous 2 jours ouvrés ; 1 jour de grâce ; sans module financier |
| **Souple — Accompagnement** | Équipes qui veulent surtout progresser | Avertissement par catégorie, valable 1 mois ; justification sous 3 jours ouvrés ; conséquences : entretien et plan d'amélioration ; sans amende |
| **Personnalisé** | Toute organisation | Tous les réglages sont libres |

#### Configuration Émetis (pilote)
Modèle **Strict — Associés**, avec :
- **1 seul avertissement par mois calendaire, toutes catégories confondues** ;
- justification sous **24 h** ;
- **2 décideurs** (autres que la personne concernée) pour les avertissements comme pour les amendes ;
- module financier activé, plafond de **50 000 FCFA**, excédent compté dans le plafond du mois suivant ;
- répartition 50 % caisse / 50 % cofondateurs éligibles ;
- barème du §3.3 bis du briefing v2.

### 2.3 Hors MVP (V1 / V2) ⏳

| Plus tard | Pourquoi attendre |
|---|---|
| Objectifs & Key Results | Utile mais pas nécessaire pour remplacer Notion |
| Réunions & présence, Livrables comme objets séparés *(propositions)* | En MVP, une réunion ou un livrable = une tâche avec une preuve |
| Congés / absences *(proposition)* | En MVP : simple case « absent du … au … » qui suspend les délais |
| Acceptation formelle des tâches *(proposition)* | En MVP : l'assignation vaut engagement ; la proposition de preuve alternative couvre le désaccord |
| Templates de tâches par métier | Après avoir observé les tâches réelles d'Émetis |
| Sous-tâches, dépendances, récurrence | Complexité élevée |
| Vues Calendrier et Timeline/Gantt | Liste + Kanban suffisent au début |
| Preuves vidéo, audio, signature, preuves automatiques (GitHub, CRM) | Stockage coûteux, intégrations |
| WhatsApp, Slack, Teams, Google Calendar | Après validation du cœur |
| Rôles personnalisés, départements | 4 rôles suffisent pour < 50 personnes |
| Rapports et analytics avancés, tableau de bord Direction | Besoin d'historique d'abord |
| Anglais, mode sombre | Facile à ajouter si prévu dès le départ (i18n + tokens) |
| Facturation / abonnements | Le MVP est gratuit pour les pilotes |

---

## 3. Modèle de données (ERD du MVP)

Toutes les tables (sauf `organization` et `user`) portent un `organization_id` : c'est ce qui isole chaque entreprise (sécurité RLS PostgreSQL).

```mermaid
erDiagram
    ORGANIZATION ||--o{ MEMBERSHIP : "a"
    USER ||--o{ MEMBERSHIP : "appartient"
    ORGANIZATION ||--o{ PROJECT : "a"
    ORGANIZATION ||--o{ WORK_AREA : "a"
    PROJECT ||--o{ TASK : "contient"
    WORK_AREA ||--o{ TASK : "classe"
    TASK ||--o{ PROOF_GROUP : "exige"
    PROOF_GROUP ||--o{ PROOF_REQUIREMENT : "contient"
    TASK ||--o{ PROOF_SUBMISSION : "reçoit"
    PROOF_REQUIREMENT ||--o{ PROOF_SUBMISSION : "satisfait"
    TASK ||--o{ REVIEW : "est revue"
    TASK ||--o{ COMMENT : "a"
    TASK ||--o{ BLOCKER : "a"
    ORGANIZATION ||--o{ RULEBOOK : "a"
    RULEBOOK ||--o{ RULEBOOK_VERSION : "versionne"
    RULEBOOK_VERSION ||--o{ RULE : "contient"
    RULE ||--o{ BREACH : "fonde"
    RULEBOOK_VERSION ||--o{ BREACH : "s'applique à"
    TASK ||--o{ BREACH : "concerne"
    BREACH ||--o{ JUSTIFICATION : "reçoit"
    BREACH ||--o| DECISION : "aboutit à"
    DECISION ||--o{ FINANCIAL_EVENT : "génère"
    MEMBERSHIP ||--o{ FINANCIAL_EVENT : "concerne"
    ORGANIZATION ||--o{ AUDIT_EVENT : "trace"
    USER ||--o{ NOTIFICATION : "reçoit"
```

### 3.1 Détail des entités

| Entité | Champs principaux | Règles importantes |
|---|---|---|
| **organization** | nom, fuseau horaire, devise (FCFA par défaut), jours ouvrés, jours fériés, `finance_enabled` (faux par défaut), délai de justification (défaut 24 h), plafond mensuel, `warning_scope` (par catégorie ou global, défaut global), `warning_window` (mois calendaire, N jours ou N mois, défaut mois calendaire) | `finance_enabled` ne passe à vrai que par un Admin, avec horodatage de l'acceptation de la mention CGU |
| **user** | nom, email, avatar, langue | Un utilisateur peut appartenir à plusieurs organisations |
| **membership** | user, organisation, rôle, statut (invité/actif/désactivé), absent_du, absent_au | On **désactive**, on ne supprime jamais (l'historique doit rester lisible) |
| **project** | nom, description, responsable, membres, statut, dates | Facultatif pour une tâche |
| **work_area** | nom (Commercial, Dev…) | Facultatif |
| **task** | titre, description, critères de réussite, assigné, créateur, **assigné par + date d'assignation**, reviewer, échéance, priorité, statut, projet?, domaine?, date de début réelle, date de validation | Modifier échéance/critères/preuves après assignation ⇒ événement d'audit + notification. Chaque assignation ou réassignation est tracée (qui, à qui, quand) et visible dans l'historique de la tâche. |
| **proof_group** | tâche, logique (TOUTES / AU_MOINS_UNE), facultatif oui/non | Une tâche peut avoir 0..n groupes |
| **proof_requirement** | groupe, type (lien/fichier/texte/checklist), libellé, consignes, statut (exigée / alternative proposée / acceptée / refusée) | Les alternatives proposées par l'assigné passent par ce statut |
| **proof_submission** | tâche, exigence, soumis par, contenu (url / fichier / texte / cases cochées), date | Jamais modifiée après soumission : on soumet une nouvelle version |
| **review** | tâche, reviewer, résultat (validé / à corriger / question), motif, date | Motif obligatoire si « à corriger » |
| **comment / blocker** | tâche, auteur, texte, (blocker : levé le / par) | Un blocage ouvert est visible dans le dossier d'un manquement |
| **rulebook / rulebook_version** | nom ; version n°, date d'effet, auteur, approbateur, notes de changement | Une version publiée est **figée** |
| **rule** | version, catégorie, gravité, description, exemples, conséquence (avertissement / montant), règle de récidive | Ex. : « Retard 3–6 jours ouvrés → 5 000 FCFA » |
| **breach** (manquement potentiel) | tâche?, personne concernée, règle, version de règlement, faits constatés, constaté par, date, échéance de justification, statut | Statuts : constaté → en attente de justification → à examiner → décidé / classé |
| **justification** | manquement, auteur, texte, pièces, date | La personne concernée peut en soumettre plusieurs avant la date limite |
| **decision** | manquement, décideur(s), issue (aucune suite / correction / avertissement / sanction), montant, motif, date | Décideur ≠ personne concernée (contrôle bloquant) ; motif obligatoire |
| **financial_event** | personne, type (sanction_due / paiement / report / correction / annulation), montant, mois, référence décision, pièce, auteur | **Ajout seul** : jamais modifié ni supprimé. Soldes et dettes = calculés |
| **audit_event** | acteur, action, objet, avant, après, date, empreinte (hash chaîné) | Couvre aussi les actions des Admins |
| **notification** | destinataire, type, objet, lu oui/non, canal | |

### 3.2 Cycles de vie (états)

**Tâche**
```
À faire → En cours ⇄ Bloquée → Soumise → (À corriger → En cours …) → Validée
                                     ↘ Annulée (par l'assignateur, motif obligatoire)
« En retard » = indicateur calculé (échéance dépassée et pas Validée), pas un statut.
```

**Manquement**
```
Constaté → Notifié / en attente de justification → À examiner → Décidé
                                                            ↘ Classé sans suite
Si la date limite de justification passe : passage automatique à « À examiner » (jamais à « Décidé »).
```

**Finance (calcul mensuel par personne)**
D'après les deux règlements d'Émetis (vérifiés le 2 décembre 2026) :
```
à_imputer             = excédent_reporté_entrant + somme(sanctions validées dans le mois)
comptabilisé_ce_mois  = min(à_imputer, plafond)            # plafond = 50 000 FCFA
excédent_reporté      = à_imputer − comptabilisé_ce_mois   # → imputé sur le plafond du mois suivant
dette_restante        = dette_mois_précédent + comptabilisé_ce_mois − récupéré_ce_mois ± corrections
```
**Décision (2 déc. 2026)** : l'excédent reporté **compte dans le plafond du mois suivant**. Exemple : 65 000 FCFA en novembre donnent 50 000 comptabilisés en novembre et 15 000 imputés en décembre. Si 40 000 FCFA de nouvelles sanctions arrivent en décembre, 50 000 sont comptabilisés en décembre et 5 000 sont reportés en janvier. L'excédent en attente n'est **pas encore une dette** : il est affiché à part (« en attente d'imputation »).

**Répartition des sommes récupérées** : on ne répartit que l'argent réellement récupéré. 50 % vont aux cofondateurs **éligibles**, c'est-à-dire sans amende impayée au moment de la répartition, à parts égales. Les autres 50 % vont à la caisse d'Émetis. S'il n'y a aucun éligible, la part est mise en attente. Le règlement A indique « 0 % » pour la caisse dans son tableau : c'est une coquille, puisque l'en-tête et l'exemple disent 50 %.

**Règlement par déduction sur les bénéfices** : SOON LEDGER enregistre la déduction comme un événement « récupération » avec sa référence. Il n'exécute aucun paiement.

---

## 4. Rôles et permissions

4 rôles fixes au MVP + une règle transversale : **personne ne décide de son propre dossier**.

| Action | Admin | Décideur | Manager / Reviewer | Membre |
|---|:-:|:-:|:-:|:-:|
| Paramètres de l'organisation, membres, rôles | ✅ | – | – | – |
| Activer / désactiver le module financier | ✅ | – | – | – |
| Créer / publier une version du règlement | ✅ | ✅ (proposer) | – | – |
| Créer un projet | ✅ | ✅ | ✅ | – |
| Créer et assigner une tâche | ✅ | ✅ | ✅ | ✅ (à n'importe quel membre ; l'auteur de l'assignation est tracé) |
| Soumettre des preuves sur ses tâches | ✅ | ✅ | ✅ | ✅ |
| Revoir / valider une tâche | ✅ | ✅ | ✅ (tâches qu'il a créées ou dont il est reviewer) | – |
| Constater un manquement | ✅ | ✅ | ✅ | – |
| Se justifier sur un manquement le concernant | ✅ | ✅ | ✅ | ✅ |
| **Décider** (avertissement / sanction) | – | ✅ (sauf son propre dossier) | – | – |
| Enregistrer un paiement / une récupération | ✅ | ✅ | – | – |
| Voir le journal d'audit complet | ✅ | ✅ | ses équipes | ses propres données |
| Voir la synthèse financière | ✅ | ✅ | – | sa propre dette |

**Configuration Émetis proposée** : tous les cofondateurs = **Décideur** ; le gérant = **Admin + Décideur**. Pour une décision (avertissement ou amende) : **2 décideurs autres que la personne concernée** (décision du 2 déc. 2026 ; réglable par chaque organisation).

---

## 5. Écrans du MVP (base des maquettes)

| # | Écran | Contenu clé |
|---|---|---|
| 1 | **Tableau de bord collaborateur** | Mes tâches du jour/semaine, échéances, preuves à soumettre, corrections demandées, taux d'engagements tenus |
| 2 | **Tableau de bord manager/décideur** | KPI (en retard, à valider, manquements à examiner), file de validations, blocages |
| 3 | **Liste / Kanban des tâches** | Filtres, colonnes de statut, badges retard/preuves |
| 4 | **Création rapide de tâche** (panneau latéral) | Titre, assigné, échéance, critères, preuves attendues (ET/OU), options avancées repliées |
| 5 | **Détail d'une tâche** | Critères, preuves attendues vs soumises, historique, commentaires, bouton « Soumettre pour validation » |
| 6 | **Revue d'une tâche** | Preuves côte à côte, checklist des critères, Valider / À corriger / Question |
| 7 | **Dossier de manquement** | Faits, règle et version, chronologie, justification, zone de décision motivée |
| 8 | **Règlement** | Catégories, montants, versions, date d'effet |
| 9 | **Synthèse financière mensuelle** *(module activé)* | Par cofondateur : nouvelles amendes, plafond, report, récupéré, dette |
| 10 | **Paramètres** | Organisation, membres et rôles, jours ouvrés, module financier (interrupteur + mention CGU) |

---

## 6. Plan de développement indicatif (sprints de 2 semaines)

| Sprint | Livrable | Testable par Émetis ? |
|---|---|---|
| 0 | Projet initialisé, design tokens, connexion, organisation, membres, rôles | – |
| 1 | Projets, tâches, vues Liste/Kanban, commentaires, historique | ✅ (remplace la partie tâches de Notion) |
| 2 | Preuves (4 types, ET/OU, alternatives) + revue | ✅ |
| 3 | Règlement versionné + manquements + justifications + décisions | ✅ |
| 4 | Module financier (journal, plafond, reports, clôture mensuelle) + import des données Notion | ✅ **Notion abandonné** |
| 5 | Tableaux de bord, notifications email, PWA | ✅ |
| 6 | Audit exportable, 2FA, tests de sécurité (isolation entre organisations), corrections | ✅ |
| 7 | Onboarding des 3 organisations externes, retours, corrections | 🚀 pilote externe |

Durée : **~16 semaines** pour un développeur expérimenté, **~6–8 mois** pour un débutant à temps plein assisté par IA.

---

## 7. Décisions à valider pour figer ce MVP

1. ~~Le périmètre §2.2 / §2.3 vous convient-il ?~~ Validé le 2 déc. 2026.
2. Barème harmonisé (§3.3 bis du briefing v2) : validez-vous les propositions ?
3. ~~Plafond~~ : tranché, l'excédent compte dans le plafond du mois suivant. ~~Avertissement~~ : tranché, il est conservé. ~~Délai~~ : tranché, 24 h. ~~Récidive~~ : tranché, paramétrable par organisation.
4. ~~Une sanction financière exige-t-elle 1 ou 2 décideurs ?~~ Tranché : réglable par organisation (1 ou 2, séparément pour avertissements et amendes) ; Émetis = 2 pour tout.
5. ~~Un Membre peut-il assigner des tâches à d'autres membres ?~~ Tranché : oui, tout le monde peut assigner à tout le monde ; qui a assigné, à qui et quand est toujours enregistré et visible.
6. ~~Les 3 organisations externes pilotes : avez-vous déjà des noms ?~~ Reporté : on valide d'abord chez Émetis ; les pilotes seront cherchés ensuite.
