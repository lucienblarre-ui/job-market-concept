# Maquette de site universitaire

Concept **non officiel**, inspiré de londonmet.ac.uk. Aucune dépendance à installer, Node 24 minimum.

## Lancer
`PORT=3001 node --watch server.js`, puis http://localhost:3001. Tests : `node --test`.

Explication complète du projet, en anglais : `HOW-IT-WORKS.md`.

## Fichiers
| Fichier | Rôle |
|---|---|
| `server.js` | Reçoit les demandes et choisit la page |
| `pages.js` | Le contenu HTML de chaque page |
| `content.js` | Photos, textes des matières et thèmes des formations |
| `db.js` | Le catalogue de formations (SQLite) et la recherche |
| `jobmarket.js` | **Le score d'employabilité** et le salaire par expérience |
| `jobmarket-pages.js` | Les pages de l'onglet Job Market |
| `jobmarket.json` | Les données officielles enregistrées |
| `tools/import-jobmarket.js` | Met à jour ces données |
| `public/jobmarket-client.js` | La courbe, les onglets et le bouton de résumé |
| `public/jobmarket-search.js` | Les suggestions pendant la frappe |
| `public/style.css` | Couleurs et mise en page |
| `public/app.js` | Menu, carrousel et « My Prospectus » |
| `site.test.js` | Vérifie les liens, la recherche et la sécurité |

## Ce qui est réel et ce qui ne l'est pas
- **Réels** (relevés en décembre 2026) : noms des formations, chiffres de « Reasons to join us », téléphone du standard.
- **Rédigés pour la maquette** : tous les textes, à partir de faits lus sur le site officiel. Les thèmes de chaque formation sont généraux, pas les modules officiels.
- **Photos** : Wikimedia Commons, sous licence libre. La page `/credits/` est obligatoire, ne la supprime pas. Les photos demandent une connexion Internet.
- **Non repris** : logo, photos officielles, articles, frais et conditions d'admission. Les pages renvoient au site officiel.

## Avant une mise en ligne
Demande l'accord de l'université pour son nom, et garde le bandeau « Unofficial ». Sinon, montre la maquette en local ou en vidéo.

## Le score d'employabilité
`score = 40 % × emplois par diplômé + 30 % × salaire + 30 % × évolution de carrière`

- **Emplois** : offres du secteur ÷ nouveaux diplômés du domaine en un an (4 ou plus = 100 points).
- **Salaire** : salaire médian 1 an après le diplôme (de 20 000 £ = 0 à 40 000 £ = 100).
- **Évolution** : différence de salaire entre 1 et 10 ans (20 000 £ ou plus = 100).

Les poids et les échelles sont un choix personnel : ils se changent dans `WEIGHTS` et `SCALES` (`jobmarket.js`). S'il manque un chiffre officiel, la formation n'a pas de score.

Sources : Discover Uni (HESA, CC BY 4.0), ONS, Department for Education (données LEO) et Office for Students (Open Government Licence v3.0). Garde ces mentions sur le site. Pour actualiser : `node tools/import-jobmarket.js` (environ une minute), ou avec `--vacancies` pour tout sauf Discover Uni.
