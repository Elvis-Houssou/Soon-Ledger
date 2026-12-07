SPÉCIFICATION MOTION — SOON LEDGER
Écran : Centre de notifications (maquette 26)

Technologies : React + GSAP + @gsap/react
Rédigée par Claude d'après la maquette 26 (la conversation ChatGPT d'origine a été perdue) ; mêmes règles que les specs 08 à 23.

1. Cloche
- Arrivée d'une nouvelle notification (compteur qui augmente) : badge en scale 0.6 → 1 (back.out(2), 350 ms) et cloche en rotation −12° → 12° → 0 (400 ms). Une seule fois, jamais en boucle.
- Compteur > 9 : « 9+ ».

2. Panneau (420 px, ancré sous la cloche)
| Moment | Effet | Durée |
|---|---|---|
| Ouverture | fondu + y −6 → 0 + scale 0.98 → 1, origine haut-droite | 200 ms, power3.out |
| Lignes | fondu, y 6 → 0, stagger 25 ms | 200 ms |
| Fermeture (clic extérieur, Échap) | fondu + y −4 | 150 ms, power2.in |

3. Interactions
- Onglets Toutes / Non lues : soulignement qui glisse 200 ms ; liste en fondu.
- Clic sur une ligne : le point bleu disparaît (scale 1 → 0, 150 ms), puis navigation immédiate (sans attendre l'animation).
- « Tout marquer comme lu » : points bleus en scale 0, stagger 20 ms ; compteur à 0.
- Survol d'une ligne : fond surface-2 150 ms.

4. États
- Vide : icône coche + « Vous êtes à jour » en fondu 250 ms.
- prefers-reduced-motion : panneau et badge apparaissent sans mouvement ; cloche immobile.
