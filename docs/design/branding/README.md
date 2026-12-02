# Kit de marque SOON LEDGER (v1)

Récupéré et produit le 2 décembre 2026 à partir de la conversation ChatGPT « Améliorer le cahier de sanctions » (projet « Book of Sanction »).

## Fichiers
| Dossier / fichier | Contenu | Origine |
|---|---|---|
| `chatgpt/01_symbole_transparent.png` | Symbole S seul, fond transparent (1254×1254) | Généré par ChatGPT |
| `chatgpt/02_logo_horizontal_transparent.png` | Symbole + « SOON LEDGER », fond transparent (1536×1024) | Généré par ChatGPT |
| `kit/symbole_couleur_1024.png` | Symbole recadré et centré | Dérivé |
| `kit/symbole_noir / blanc / bleu_1024.png` | Symbole monochrome | Dérivé (couleur exacte de la charte) |
| `kit/logo_horizontal_couleur.png` | Logo horizontal recadré, pour fond clair | Dérivé |
| `kit/logo_horizontal_inverse_blanc.png` | Texte blanc + symbole bleu, pour fond navy | Dérivé |
| `kit/logo_horizontal_noir / blanc.png` | Logo monochrome | Dérivé |
| `kit/icone_app_navy / blanc / noir_1024.png` | Icônes d'application (coins arrondis) | Dérivé |
| `kit/favicon.ico`, `kit/favicon_16…512.png` | Favicons (16, 32, 48) et icônes PWA/Apple (180, 192, 512) | Dérivé |
| `kit/_apercu_kit.png`, `kit/_apercu_logos.png` | Planches d'aperçu | Dérivé |
| `tokens.css` | Couleurs, typo, espacements, rayons, motion (+ variantes accessibles et dark mode) | Repris de la conversation |
| `prompts_maquettes.md` | Prompts utilisés pour les maquettes | — |

## Ce qui était dans la conversation et pas dans le Word
- Neutres supplémentaires : surface secondaire `#F1F5F9`, texte discret `#94A3B8`, dark surface `#111827`, dark border `#273449`.
- Tailles de titres : H1 32–40, H2 24–28, H3 18–22, texte 14–16, légende 12–13 px.
- 3 univers visuels : *Clear Structure* (light, usage quotidien), *Control Room* (dark, tableaux de bord), *Architectural System* (marketing).
- Correspondance des icônes Lucide (Dashboard → layout-dashboard, Tâches → check-square, Projets → layers, Objectifs → target, Vérification → clipboard-check, Historique → history, Règles → book-open…).

## Limites à connaître
- Ce sont des **PNG** (images en pixels), pas des fichiers **vectoriels**. Pour l'impression grand format et un rendu net à toutes les tailles, il faudra faire redessiner le symbole en **SVG** par un designer (ou dans Figma/Illustrator). ChatGPT le recommande aussi.
- La police du logo généré est une sans-serif géométrique **proche d'Inter, mais pas exactement Inter**. Lors de la vectorisation, recomposer le texte avec Inter SemiBold.
- En monochrome, le pli intérieur du S disparaît : il ne reste que la silhouette, ce qui est normal pour un logo monochrome.
