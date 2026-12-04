// Memory 3D : la fonction qui reçoit les paiements de Stripe et donne les étoiles ✨.
// Elle tourne sur Google Cloud (Cloud Run functions), dans le même projet que Firebase.
// Stripe l'appelle après chaque paiement réussi ; elle vérifie la signature de Stripe,
// puis ajoute l'aura dans wallets/{uid}. Le jeu voit ce document changer et ajoute les étoiles.
// Personne d'autre ne peut écrire dans wallets : les règles Firestore l'interdisent aux joueurs.

const functions = require("@google-cloud/functions-framework");
const crypto = require("crypto");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();

// Le prix payé (en centimes, avant taxes) → l'aura donnée.
// Garde exactement les mêmes packs que PAYMENTS dans index.html.
const PACKS = {
  99: 2500,     // 0,99 €  Poignée d'étoiles
  249: 7000,    // 2,49 €  Sac d'étoiles
  499: 16000,   // 4,99 €  Coffre d'étoiles
  999: 35000,   // 9,99 €  Trésor d'étoiles
};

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
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    res.json({ ignore: event.type });
    return;
  }
  const session = event.data.object;
  if (session.payment_status !== "paid") { res.json({ attente: true }); return; }
  const uid = session.client_reference_id;
  const aura = PACKS[session.amount_subtotal];
  if (!uid || !aura) {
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
    tx.set(wallet, { bought: FieldValue.increment(aura), purchases: FieldValue.increment(1), updated: FieldValue.serverTimestamp() }, { merge: true });
  });
  res.json({ ok: true });
});
