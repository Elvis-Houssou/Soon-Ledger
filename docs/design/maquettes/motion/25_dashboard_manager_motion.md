SPÉCIFICATION MOTION — SOON LEDGER
Écran : Tableau de bord manager / décideur (maquette 25)

Technologies : React + GSAP + @gsap/react
Rédigée par Claude d'après la maquette 25 (la conversation ChatGPT d'origine a été perdue) ; mêmes règles que les specs 08 à 23.

1. Règles
- Identiques à la spec 24 (durées, easings, prefers-reduced-motion, aucune action retardée).

2. Entrée orchestrée
| Élément | Effet | Départ | Durée |
|---|---|---|---|
| Salutation | fondu, y 14 → 0 | 0 | 400 ms |
| 5 cartes KPI | fondu, y 12 → 0, stagger 60 ms ; CountUp | 100 ms | 350 / 600 ms |
| Blocs « Validations en attente », « Blocages », « Dossiers à examiner » | fondu, y 10 → 0, stagger 80 ms | 250 ms | 350 ms |
| Lignes | fondu, y 6 → 0, stagger 30 ms | 350 ms | 250 ms |
| Carte Finance | fondu + montant en CountUp monétaire | 400 ms | 350 / 600 ms |
| Barres « Respect des délais » (8 semaines) | scaleY 0 → 1 depuis le bas, stagger 50 ms | 450 ms | 400 ms, power2.out |

3. Interactions
- Survol d'une barre : opacité des autres barres à 0.5 en 150 ms, bulle avec la semaine et le pourcentage.
- Survol d'une ligne : fond surface-2 150 ms ; bouton « Examiner » en x 0 → 2 px.
- Badge de blocage : point rouge fixe (pas de pulsation permanente).

4. États
- Chargement : squelettes shimmer ; vide : « Aucune validation en attente » en fondu.
- Les blocs manager n'apparaissent que pour les rôles manager, décideur ou admin ; la carte Finance seulement pour un trésorier quand la finance est activée.
