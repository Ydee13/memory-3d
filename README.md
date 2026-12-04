# Memory 3D

Un jeu de Memory en 3D, à jouer dans le navigateur ou à installer sur son téléphone.

**▶ Jouer : https://angelovds.me/memory-3d/**

![Icône du jeu](icons/icon-192.png)

## Le jeu

- Retourne deux cartes : si elles sont pareilles, elles restent ouvertes. Trouve toutes les paires en un minimum de coups.
- Enchaîne les paires sans te tromper pour faire monter ton combo et ton aura.
- Dépense ton aura à la boutique : plus de 400 objets, du commun au mythique.
  - Dos de cartes en 16 finitions : holo, métal, galaxie, néon, marbre, carbone, arc-en-ciel, paillettes, lave, glace, camouflage, bois, plasma, pixel, nacre et tigre.
  - Thèmes de cartes : les dessins changent (animaux, Noël, espace, desserts, sport, Halloween, méga mix…).
  - Tapis à 14 motifs, tables, plus de 100 mascottes, effets de victoire, sons (avec écho, accords et vibrato), titres et bonus.
  - Chaque jour, trois promos (-50 %, -40 % et -30 %), les mêmes pour tout le monde, jusqu'à minuit.
- **Chill** : 6 paires, tranquille.
- **Tryhard** : 10 niveaux qui se débloquent un par un, de 8 à 18 paires, avec des niveaux contre la montre et des niveaux où les cartes cachées changent de place.
- **Battle 1 contre 1** : une course en ligne contre de vrais joueurs. Chacun a son plateau, départ en même temps (3, 2, 1, GO), et le premier qui trouve toutes ses paires gagne. On voit l'avancement de l'autre en direct. Partie rapide, ou défi entre amis avec un code.
- **Classement** : toute l'aura gagnée en jouant, seulement pour les comptes vérifiés.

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

Le créateur du jeu a toute la boutique gratuitement, tous les niveaux ouverts et 1 milliard d'aura au classement :
son compte est déclaré dans la collection `admins` de Firestore, que seule la console Firebase peut modifier.

Le classement et la battle n'acceptent que les comptes dont l'adresse mail est vérifiée (pas de robots).
Les règles de `firestore.rules` limitent aussi l'aura qu'on peut ajouter au classement à chaque partie.

## Les achats

On peut vendre des packs d'étoiles ✨ et trois Pass mensuels (Bronze 1,99 €, Argent 3,99 €, Or 6,99 €)
avec du vrai argent (carte, Apple Pay, Google Pay, PayPal) par Stripe, avec un contrôle parental avant chaque achat. C'est prêt dans le code mais pas encore branché :
tout est expliqué dans [PAIEMENTS.md](PAIEMENTS.md).

## Le modifier

Tout est dans `index.html`, en haut du code :

- `SETTINGS` : le titre, la mascotte, les icônes 3D des cartes (18 au choix), les couleurs, les sons.
- `LEVELS` : les niveaux tryhard (paires, chrono, mélange).
- `BATTLE` : la taille d'une battle et ce qu'elle rapporte.
- `SHOP` : les articles de la boutique et leurs prix. Tu peux ajouter les tiens.
- `PAYMENTS` : les packs d'étoiles et les Pass vendus avec de l'argent.
- Le défi d'une ligne : cherche `DÉFI` et déclenche un super-pouvoir (`confetti()`, `snowStorm()`, `shake()`, `rainbowSky()`, `giant()`, `disco()`, `peek()`).

Le site se met à jour tout seul à chaque modification envoyée sur la branche `main`.

## Les fichiers

| Fichier | À quoi il sert |
| --- | --- |
| `index.html` | le jeu |
| `manifest.webmanifest` | le nom, l'icône et les couleurs de l'appli installée |
| `sw.js` | garde une copie du jeu dans le téléphone pour jouer hors ligne |
| `firestore.rules` | les règles de sécurité des comptes, du classement et des battles (à coller dans Firebase) |
| `paiements/` | le programme qui donne les étoiles et les Pass après un paiement Stripe (`worker.js` pour Cloudflare, gratuit ; `index.js` pour Google Cloud) |
| `PAIEMENTS.md` | comment brancher les paiements |
| `confidentialite.html` | la page de confidentialité |
| `icons/` | les icônes de l'appli |

---

Fait à partir du modèle Memory de Professeur Binoclard.
