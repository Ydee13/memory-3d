# Memory 3D

Un jeu de Memory en 3D, à jouer dans le navigateur ou à installer sur son téléphone.

**▶ Jouer : https://angelovds.me/memory-3d/**

![Icône du jeu](icons/icon-192.png)

## Le jeu

- Retourne deux cartes : si elles sont pareilles, elles restent ouvertes. Trouve toutes les paires en un minimum de coups.
- Enchaîne les paires sans te tromper pour faire monter ton combo et ton aura.

### Les modes

- **Chill** : 6 paires, tranquille. La toute première partie a un petit tutoriel.
- **Tryhard** : 100 niveaux dans 10 mondes (les bases, les pros, les légendes, la jungle, l'océan, le volcan, la banquise, l'espace, le labyrinthe, le trône). Chaque niveau gagné ouvre le suivant et donne jusqu'à 3 étoiles. Les pièges : chrono ⏱️, coups comptés 🎯, cartes qui se mélangent 🔀, plateau qui tourne 🌀, cartes montrées quelques secondes au début 📸.
- **Boss** : 10 monstres à battre, du loup au roi des monstres. Chaque erreur, le boss t'attaque et tu perds une vie ; bats-le pour débloquer le suivant.
- **Survie** : le temps file, chaque paire en rajoute, les plateaux grandissent. Tiens le plus longtemps possible.
- **Mort subite** : une seule erreur et c'est fini ; chaque plateau fini en amène un plus grand.
- **Mémoire photo** : les cartes se montrent quelques secondes au début de chaque manche, puis à toi (3 vies).
- **Contre-la-montre** : 8, 12 ou 16 paires, le plus vite possible, avec un record pour chaque taille.
- **Maths** : chaque calcul va avec son résultat (additions, soustractions, multiplications).
- **Anglais** : chaque mot anglais va avec son dessin (les animaux, à manger, le monde).
- **Robot** : contre l'ordinateur, chacun son tour, en Facile, Moyen ou Fort (sa mémoire est plus ou moins bonne).
- **Entre amis** : de 2 à 4 joueurs sur le même écran, chacun son tour.
- **Défi du jour** : le même plateau pour tout le monde, une règle différente chaque jour, une grosse récompense.
- **Battle 1 contre 1** : une course en ligne contre de vrais joueurs. Chacun a son plateau, départ en même temps (3, 2, 1, GO), et le premier qui trouve toutes ses paires gagne. Partie rapide, ou défi entre amis avec un code.
- **Classement** : toute l'aura gagnée en jouant, seulement pour les comptes vérifiés.

### Le pass de combat

- Une nouvelle saison chaque mois, 12 saisons différentes : le royaume des glaces, cœurs et bonbons, le printemps fleuri, la chasse aux œufs, la jungle sauvage, vacances à la plage, feux d'artifice, le Far West, la rentrée des génies, la nuit hantée, robots et néons, le village du Père Noël.
- 30 paliers : on monte en jouant (l'XP des parties et des missions).
- Un parcours gratuit (aura, bonus, un titre et une table de la saison) et un parcours Premium à 9,99 € pour le mois (une carte, une carte légendaire, un thème, un tapis, une mascotte, un effet et un titre exclusifs, plus de l'aura et des bonus). Un seul paiement, pas d'abonnement.
- Les objets gagnés restent pour toujours ; ceux des autres mois n'apparaissent dans la boutique que quand on les a.

### La progression

- **Niveau du joueur** (jusqu'au niveau 100) : chaque partie donne de l'XP, chaque niveau donne de l'aura et des bonus.
- **Missions du jour** : trois missions (facile, moyenne, dure) et un coffre quand les trois sont réussies.
- **Succès** : 60 défis pour toujours, chacun rapporte de l'aura.
- **Cadeau du jour** : 7 jours de cadeaux de plus en plus gros (si on rate un jour, ça recommence).
- **Statistiques** : parties, victoires, paires, meilleur combo, record de survie, robots battus…
- **Menu** : le bouton 🏠 Menu, en haut (ou en bas sur téléphone), ramène à l'accueil dans tous les modes. La partie est mise en pause, « Reprendre la partie » la relance. En fin de partie, « Retour au menu » fait pareil. Pendant une battle en ligne, Menu quitte la course (en touchant deux fois).
- **Réglages** : sons, musique (fabriquée par le navigateur), vibrations, animations douces, tutoriel, règles.

### La boutique (avec l'aura gagnée en jouant)

- 200 objets dans chaque rayon (cartes, thèmes, tapis, tables, mascottes, effets, sons, titres, bonus) : 1 800 objets, du commun au mythique, plus ceux du pass de combat.
- Dos de cartes en 16 finitions : holo, métal, galaxie, néon, marbre, carbone, arc-en-ciel, paillettes, lave, glace, camouflage, bois, plasma, pixel, nacre et tigre.
- Thèmes de cartes : les dessins changent (animaux, Noël, espace, desserts, sport, Halloween, méga mix…), et des thèmes qui mélangent deux familles (ferme et océan, chiffres et mains, magie et trésors…).
- Tapis à 14 motifs, tables de toutes les couleurs, 200 mascottes, pluies de fin de partie, sons (piano, harpe, gong, laser…), titres et packs de bonus.
- Chaque jour, trois promos (-50 %, -40 % et -30 %), les mêmes pour tout le monde.

### Le Magasin (avec du vrai argent, toujours avec un adulte)

- **Offres** : Pack de départ, Pack Licornes, Pack Pirates, Pack Champion, Pack Royal et Pack Ultime, avec des étoiles, des bonus et des objets qu'on ne trouve que là (thèmes Licornes et Pirates, cartes, tapis, mascottes, effets, sons, titres).
- **Pass de combat Premium** : 9,99 € pour le mois en cours.
- **Étoiles** : 6 packs, de 0,99 € à 49,99 €.
- **Pass VIP** : 3 abonnements (Bronze, Argent, Or).
- Paiement par Stripe, avec une question pour les parents avant chaque achat. Tout est expliqué dans `PAIEMENTS.md`.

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
- `WORLDS` et `LEVELS` : les mondes et les niveaux tryhard (paires, chrono, coups, mélange, plateau qui tourne, flash).
- `ROBOT`, `SURVIE`, `DEFIS`, `BOSSES`, `SUBITE`, `PHOTO`, `CHRONO`, `MATHS`, `ANGLAIS` : les réglages des autres modes.
- `BATTLE` : la taille d'une battle et ce qu'elle rapporte.
- `SHOP` : les articles écrits à la main et leurs prix. Tu peux ajouter les tiens.
- `SHOP_SIZE` et les listes `GEN_…` (couleurs, finitions, motifs, mascottes, pluies, sons, héros, familles d'emojis) : les objets fabriqués pour remplir chaque rayon. Ne change pas ces listes (les objets déjà achetés en dépendent) : pour en avoir plus, augmente `SHOP_SIZE` (les rayons dont la liste est finie s'arrêtent avant).
- `SEASONS` : les 12 saisons du pass de combat et leurs objets (`BP_TIERS`, `BP_TIER_XP` pour les paliers).
- `PAYMENTS` : les packs d'étoiles, les offres du Magasin, les Pass et le pass de combat vendus avec de l'argent.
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
