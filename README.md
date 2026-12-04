# Memory 3D

Un jeu de Memory en 3D, à jouer dans le navigateur ou à installer sur son téléphone.

**▶ Jouer : https://angelovds.me/memory-3d/**

![Icône du jeu](icons/icon-192.png)

## Le jeu

- Retourne deux cartes : si elles sont pareilles, elles restent ouvertes. Trouve toutes les paires en un minimum de coups.
- Enchaîne les paires sans te tromper pour faire monter ton combo et ton aura.
- Dépense ton aura à la boutique : dos de cartes (holo, chrome, or, galaxie…), tapis, mascottes et bonus.
- Deux modes : Chill (6 paires) et Tryhard (8 paires).

La 3D (cartes en volume, lumière, ombres, confettis) est dessinée par un petit moteur WebGL 2 écrit dans `index.html`, sans aucune bibliothèque à télécharger.

## L'installer sur son téléphone

- **Android (Chrome)** : ouvre le lien, puis touche « Installer sur le téléphone » sur l'écran d'accueil du jeu.
- **iPhone et iPad (Safari)** : ouvre le lien, touche Partager, puis « Sur l'écran d'accueil ».

Une fois installé, le jeu s'ouvre en plein écran et marche sans internet.

## Les comptes

On peut jouer sans compte (la progression reste sur l'appareil), ou se connecter avec une adresse mail
et un mot de passe, Google, Apple ou Facebook pour retrouver sa progression partout.
Les comptes passent par Firebase : la configuration est en haut de `index.html` (`ACCOUNTS`),
les règles de sécurité sont dans `firestore.rules`, et la page de confidentialité dans `confidentialite.html`.

Le créateur du jeu a toute la boutique gratuitement : son compte est déclaré dans la collection
`admins` de Firestore, que seule la console Firebase peut modifier.

## Le modifier

Tout est dans `index.html`, en haut du code :

- `SETTINGS` : le titre, la mascotte, les icônes 3D des cartes (etoile, coeur, diamant, donut, cube, planete, eclair, glace), les couleurs, les sons.
- `SHOP` : les articles de la boutique et leurs prix. Tu peux ajouter les tiens.
- Le défi d'une ligne : cherche `DÉFI` et déclenche un super-pouvoir (`confetti()`, `snowStorm()`, `shake()`, `rainbowSky()`, `giant()`, `disco()`, `peek()`).

Le site se met à jour tout seul à chaque modification envoyée sur la branche `main`.

## Les fichiers

| Fichier | À quoi il sert |
| --- | --- |
| `index.html` | le jeu |
| `manifest.webmanifest` | le nom, l'icône et les couleurs de l'appli installée |
| `sw.js` | garde une copie du jeu dans le téléphone pour jouer hors ligne |
| `firestore.rules` | les règles de sécurité des comptes (à coller dans Firebase) |
| `confidentialite.html` | la page de confidentialité |
| `icons/` | les icônes de l'appli |

---

Fait à partir du modèle Memory de Professeur Binoclard.
