SPÉCIFICATION MOTION — SOON LEDGER
Écran : Tableau de bord collaborateur (maquette 24)

Technologies : React + GSAP + @gsap/react
Rédigée par Claude d'après la maquette 24 (la conversation ChatGPT d'origine a été perdue) ; mêmes règles que les specs 08 à 23.

1. Règles
- Durées 150–600 ms ; entrées power3.out, sorties power2.in ; déplacements 6–14 px.
- prefers-reduced-motion : aucun déplacement ni scale, chiffres affichés directement, contenu jamais masqué.
- Aucune animation ne retarde un clic : liens et onglets répondent immédiatement.

2. Entrée orchestrée (≈ 600 ms au total)
| Élément | Effet | Départ | Durée |
|---|---|---|---|
| Salutation + date | fondu, y 14 → 0 | 0 | 400 ms |
| 4 cartes KPI | fondu, y 12 → 0, stagger 60 ms | 100 ms | 350 ms |
| Chiffres KPI | CountUp de 0 à la valeur | avec la carte | 600 ms |
| Anneau d'engagement | trait de 0 à la valeur (stroke-dashoffset) | 200 ms | 800 ms, power2.out |
| Blocs (tâches, corrections, dossiers, échéances) | fondu, y 10 → 0, stagger 80 ms | 250 ms | 350 ms |
| Lignes des listes | fondu, y 6 → 0, stagger 30 ms | 350 ms | 250 ms |
| Bande « 7 prochains jours » | pastilles en scale 0.9 → 1, stagger 40 ms | 400 ms | 250 ms |

3. Interactions
- Onglets « Mes tâches » : soulignement qui glisse (x/width) en 250 ms ; lignes du nouvel onglet en fondu y 6 → 0, stagger 25 ms.
- Survol d'une ligne : fond surface-2 en 150 ms, flèche qui avance de 2 px.
- Correction demandée : liseré ambre fixe, pas d'animation en boucle.
- Retour sur l'écran (données rafraîchies) : seules les valeurs changées rejouent un CountUp ; pas de nouvelle entrée orchestrée.

4. États
- Chargement : squelettes shimmer de la forme finale.
- Vide : illustration douce en fondu 300 ms, texte « Rien à traiter ».
