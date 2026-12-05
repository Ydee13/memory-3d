// Memory 3D : la fonction qui reçoit les paiements de Stripe.
// Elle tourne sur Google Cloud (Cloud Run functions), dans le même projet que Firebase.
// Stripe l'appelle après chaque paiement ; elle vérifie la signature de Stripe, puis écrit dans wallets/{uid} :
//   - bought : l'aura achetée en packs (le jeu l'ajoute à la banque du joueur) ;
//   - sub : le Pass (abonnement) du joueur et sa date de fin, mise à jour à chaque mois payé ou arrêté.
// Personne d'autre ne peut écrire dans wallets : les règles Firestore l'interdisent aux joueurs.

const functions = require("@google-cloud/functions-framework");
const crypto = require("crypto");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue, Timestamp } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();

// Le prix payé (en centimes, avant taxes) → ce qu'on donne.
// Garde exactement les mêmes que PAYMENTS.packs et PAYMENTS.offers dans index.html (et que worker.js).
const PRODUCTS = {
  99: { aura: 2500 }, 249: { aura: 7000 }, 499: { aura: 16000 }, 899: { aura: 35000 }, 1999: { aura: 80000 }, 4999: { aura: 220000 },
  999: { aura: 0, battlepass: true },   // le pass de combat Premium du mois en cours
  199: { aura: 6000, offer: "depart" }, 299: { aura: 3000, offer: "licornes" }, 349: { aura: 4000, offer: "pirates" },
  599: { aura: 20000, offer: "champion" }, 799: { aura: 25000, offer: "royal" }, 1499: { aura: 60000, offer: "ultime" },
};

// Le prix mensuel du Pass (en centimes, avant taxes) → le Pass. Les mêmes que PAYMENTS.passes dans index.html.
const PASSES = {
  199: "bronze",   // 1,99 € / mois
  399: "argent",   // 3,99 € / mois
  699: "or",       // 6,99 € / mois
};
const DAY = 24 * 3600 * 1000;

// Vérifie que le message vient bien de Stripe (en-tête Stripe-Signature : t=...,v1=...)
function fromStripe(raw, header, secret) {
  const parts = {};
  header.split(",").forEach(function (kv) {
    const i = kv.indexOf("=");
    if (i > 0) { (parts[kv.slice(0, i)] = parts[kv.slice(0, i)] || []).push(kv.slice(i + 1)); }
  });
  const t = parts.t && parts.t[0];
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) { return false; }
  const expected = crypto.createHmac("sha256", secret).update(t + "." + raw, "utf8").digest("hex");
  return (parts.v1 || []).some(function (sig) {
    return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  });
}

functions.http("stripeWebhook", async function (req, res) {
  if (req.method !== "POST") { res.status(405).send("POST seulement"); return; }
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const raw = req.rawBody ? req.rawBody.toString("utf8") : "";
  if (!secret || !fromStripe(raw, req.get("stripe-signature") || "", secret)) {
    res.status(400).send("signature invalide");
    return;
  }
  const event = JSON.parse(raw);
  const type = event.type;
  if (type.indexOf("customer.subscription.") === 0) {
    res.json(await subscriptionChanged(event.data.object, type));
    return;
  }
  if (type !== "checkout.session.completed" && type !== "checkout.session.async_payment_succeeded") {
    res.json({ ignore: type });
    return;
  }
  const session = event.data.object;
  if (session.payment_status !== "paid" && session.payment_status !== "no_payment_required") { res.json({ attente: true }); return; }
  const uid = session.client_reference_id;
  if (session.mode === "subscription") {
    res.json(await subscriptionStarted(session, uid));
    return;
  }
  const product = PRODUCTS[session.amount_subtotal];
  const aura = product ? product.aura : 0;
  if (!uid || !product) {
    console.error("Paiement sans joueur ou pack inconnu", session.id, session.amount_subtotal);
    res.json({ inconnu: true });
    return;
  }
  // Une seule fois par paiement, même si Stripe renvoie le message
  const payment = db.collection("payments").doc(session.id);
  const wallet = db.collection("wallets").doc(uid);
  await db.runTransaction(async function (tx) {
    const done = await tx.get(payment);
    if (done.exists) { return; }
    tx.set(payment, {
      uid: uid, aura: aura, amount: session.amount_total, currency: session.currency,
      email: (session.customer_details && session.customer_details.email) || "",
      created: FieldValue.serverTimestamp(),
    });
    const gift = { bought: FieldValue.increment(aura), purchases: FieldValue.increment(1), updated: FieldValue.serverTimestamp() };
    if (product.offer) { gift.offers = { [product.offer]: FieldValue.increment(1) }; }
    if (product.battlepass) {
      const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit" }).formatToParts(new Date((session.created || Date.now() / 1000) * 1000));
      const get = function (t) { return parts.find(function (p) { return p.type === t; }).value; };
      gift.bp = { ["s" + get("year") + "_" + get("month")]: true };
    }
    tx.set(wallet, gift, { merge: true });
  });
  res.json({ ok: true });
});

// Un abonnement vient d'être payé pour la première fois : on note à qui il appartient
async function subscriptionStarted(session, uid) {
  const tier = PASSES[session.amount_subtotal];
  if (!uid || !tier || !session.subscription) {
    console.error("Abonnement sans joueur ou Pass inconnu", session.id, session.amount_subtotal);
    return { inconnu: true };
  }
  await db.collection("subs").doc(session.subscription).set({
    uid: uid, tier: tier, email: (session.customer_details && session.customer_details.email) || "", created: FieldValue.serverTimestamp(),
  }, { merge: true });
  // en attendant la date exacte (envoyée par Stripe juste après), le Pass vaut un mois
  await db.collection("wallets").doc(uid).set({
    sub: { tier: tier, status: "active", id: session.subscription, until: Timestamp.fromMillis(Date.now() + 33 * DAY) },
    updated: FieldValue.serverTimestamp(),
  }, { merge: true });
  return { pass: tier };
}

// Chaque mois payé, chaque changement de Pass ou chaque arrêt : on met à jour la date de fin
async function subscriptionChanged(sub, type) {
  const link = await db.collection("subs").doc(sub.id).get();
  if (!link.exists) { return { attente: "le paiement va arriver" }; }
  const uid = link.data().uid;
  const item = sub.items && sub.items.data && sub.items.data[0];
  const tier = PASSES[item && item.price && item.price.unit_amount] || link.data().tier;
  const end = (sub.current_period_end || (item && item.current_period_end) || 0) * 1000;
  const alive = type !== "customer.subscription.deleted" && ["active", "trialing", "past_due"].indexOf(sub.status) >= 0;
  const wallet = db.collection("wallets").doc(uid);
  const now = await wallet.get();
  const current = now.exists && now.data().sub;
  // l'arrêt d'un ancien abonnement ne coupe pas un Pass plus récent
  if (!alive && current && current.id && current.id !== sub.id) { return { ancien: true }; }
  await wallet.set({
    sub: { tier: tier, status: sub.status, id: sub.id, until: Timestamp.fromMillis(alive ? (end ? end + DAY : Date.now() + 33 * DAY) : Date.now()) },
    updated: FieldValue.serverTimestamp(),
  }, { merge: true });
  await link.ref.set({ tier: tier, status: sub.status }, { merge: true });
  return { pass: alive ? tier : "fini" };
}
