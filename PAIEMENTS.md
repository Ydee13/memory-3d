# Vendre des étoiles ✨ et des Pass avec du vrai argent

Le jeu vend, par **Stripe** :

- des **packs d'étoiles** (l'aura ✨ de la boutique), payés une fois : 0,99 € · 2,49 € · 4,99 € · 9,99 € ;
- des **Pass** (abonnements mensuels), qu'on peut arrêter quand on veut :
  - **Pass Bronze 1,99 € / mois** : aura x1,5, 1 coup d'œil offert par jour, objets VIP Bronze ;
  - **Pass Argent 3,99 € / mois** : aura x2, 1 coup d'œil + 1 indice + 1 bouclier par jour, objets VIP Bronze et Argent, badge 🥈 ;
  - **Pass Or 6,99 € / mois** : aura x3, 2 de chaque bonus par jour, tous les objets VIP, badge 🥇.

Le bonus d'aura des Pass ne compte pas dans le classement : on ne peut pas acheter sa place.
Sur la page de paiement de Stripe, on peut payer par **carte bancaire, Apple Pay, Google Pay ou PayPal**.
Le jeu ne voit jamais la carte de personne.

Comment ça marche :

1. Dans la boutique, onglet **Étoiles** ou **Pass VIP**, le joueur choisit un pack ou un Pass.
2. Un adulte répond à une question (une multiplication) : c'est le contrôle parental.
3. La page de paiement Stripe s'ouvre, avec le compte du joueur attaché au paiement.
4. Stripe prévient la fonction `paiements/` (sur Google Cloud), qui vérifie que le message vient bien de Stripe
   puis écrit dans `wallets/{uid}` : les étoiles achetées, ou le Pass et sa date de fin.
   Chaque mois payé repousse la date de fin ; un Pass arrêté s'arrête à la fin du mois déjà payé.
5. Le jeu voit les étoiles ou le Pass arriver, et fait la fête.

Tant que les liens de paiement sont vides dans `PAYMENTS` (dans `index.html`), les onglets Étoiles et Pass VIP restent cachés pour les joueurs (toi, tu les vois).

## Avant de commencer : les choses importantes

- **Le compte Stripe doit être au nom d'un adulte** (un parent si tu as moins de 18 ans). Stripe demande une pièce d'identité et un IBAN pour verser l'argent.
- **Vendre régulièrement, c'est une activité commerciale** : en France il faut un statut (par exemple micro-entreprise) et déclarer ce que tu gagnes. Demande conseil à un adulte ou à un comptable.
- **Il faut des conditions de vente et des mentions légales** sur le site (qui vend, les prix TTC, pas de droit de rétractation une fois les étoiles reçues, comment demander un remboursement).
- **Le jeu est pour des enfants** : pas de pression pour acheter, prix clairs en euros, contrôle parental avant chaque achat (c'est déjà fait). Ne le change pas.
- Je ne suis pas avocat : vérifie ces points avant d'activer les paiements.

## 1. Stripe

1. Crée un compte sur [stripe.com](https://stripe.com) (un adulte), et termine l'activation du compte.
2. **Paramètres → Moyens de paiement** : active les cartes, Apple Pay, Google Pay et PayPal.
3. **Catalogue de produits** :
   - 4 produits avec un **prix unique** en EUR : 0,99 € · 2,49 € · 4,99 € · 9,99 € (les packs) ;
   - 3 produits avec un **prix récurrent mensuel** en EUR : 1,99 € · 3,99 € · 6,99 € (les Pass).
4. Pour chaque produit : **Créer un lien de paiement**.
   Dans « Après le paiement », choisis « Ne pas afficher de page de confirmation » et mets
   `https://angelovds.me/memory-3d/?merci=1`.
5. Garde les 7 liens (`https://buy.stripe.com/...`).
6. **Paramètres → Facturation → Portail client** : active-le (changer de Pass, l'arrêter, voir ses factures),
   puis copie le **lien de connexion** du portail (`https://billing.stripe.com/p/login/...`).
   C'est obligatoire : un abonnement doit pouvoir s'arrêter facilement.

Conseil : fais tout d'abord en **mode test** de Stripe (carte de test `4242 4242 4242 4242`), puis refais-le en mode réel.

## 2. Firebase : passer au forfait Blaze

La fonction de paiement a besoin du forfait **Blaze** (paiement à l'usage). Pour un petit jeu, ça reste gratuit
(2 millions d'appels par mois offerts), mais Google demande une carte.

Console Firebase → ⚙️ → **Utilisation et facturation** → **Modifier le forfait** → Blaze.
Ajoute tout de suite une **alerte de budget** (par exemple 1 €).

## 3. Mettre la fonction en ligne

Google Cloud Console (projet `memory-3d`) → **Cloud Run** → **Écrire une fonction** :

- Nom : `stripe-webhook`, région : `europe-west1`, environnement : **Node.js 20**
- Authentification : **Autoriser les appels non authentifiés** (Stripe doit pouvoir l'appeler)
- Point d'entrée : `stripeWebhook`
- Colle `paiements/index.js` dans `index.js` et `paiements/package.json` dans `package.json`
- Déploie, puis copie l'**URL** de la fonction.

## 4. Relier Stripe à la fonction

Stripe → **Développeurs → Webhooks → Ajouter un endpoint** :

- URL : l'URL de la fonction
- Événements : `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
  `customer.subscription.created`, `customer.subscription.updated` et `customer.subscription.deleted`

Stripe affiche alors un **secret de signature** (`whsec_...`). Copie-le toi-même dans la fonction :
Cloud Run → `stripe-webhook` → **Modifier et déployer une nouvelle révision** → **Variables et secrets** →
variable `STRIPE_WEBHOOK_SECRET` = le secret. Ne le mets jamais dans le code du jeu ni sur GitHub.

## 5. Brancher les liens dans le jeu

Dans `index.html`, colle chaque lien de pack dans `PAYMENTS.packs[...].link`, chaque lien de Pass dans
`PAYMENTS.passes[...].link`, et le lien du portail dans `PAYMENTS.portal`, puis publie le jeu.
Les prix de `PAYMENTS` et ceux de `PACKS` et `PASSES` dans `paiements/index.js` doivent rester les mêmes.

## 6. Tester

Achète le plus petit pack en mode test : les étoiles doivent arriver dans le jeu quelques secondes après le paiement.
Abonne-toi au Pass Bronze en mode test : le Pass apparaît dans « Ton compte », avec sa date de renouvellement.
Arrête-le depuis le portail : il reste actif jusqu'à la fin du mois payé, puis disparaît.
Dans la console Firebase, tu vois chaque paiement dans `payments`, les abonnements dans `subs`, et les étoiles et Pass dans `wallets`.

Les remboursements se font depuis Stripe ; les étoiles déjà données ne sont pas retirées automatiquement.
