// Memory 3D : le programme qui reçoit les paiements de Stripe (version Cloudflare Workers, gratuite).
// Stripe l'appelle après chaque paiement ; il vérifie la signature de Stripe, puis écrit dans Firestore,
// dans wallets/{uid} :
//   - bought : l'aura achetée en packs et en offres (le jeu l'ajoute à la banque du joueur) ;
//   - offers : combien de fois chaque offre du Magasin a été payée (le jeu donne ses objets et ses bonus) ;
//   - bp : les pass de combat Premium payés, un par mois (bp.s2026_12 = true pour décembre 2026) ;
//   - sub : le Pass (abonnement) du joueur et sa date de fin, mise à jour à chaque mois payé ou arrêté.
// Personne d'autre ne peut écrire dans wallets : les règles Firestore l'interdisent aux joueurs.
//
// Deux secrets à mettre dans Cloudflare (Worker → Paramètres → Variables et secrets) :
//   STRIPE_WEBHOOK_SECRET : le « secret de signature » du webhook Stripe (whsec_...)
//   FIREBASE_SERVICE_ACCOUNT : le fichier JSON du compte de service Firebase (copié en entier)
// Et, seulement pendant les essais avec la fausse carte : la variable ALLOW_TEST = 1 (à enlever ensuite).

// Le prix payé (en centimes, avant taxes) → ce qu'on donne. Les mêmes que PAYMENTS.packs et PAYMENTS.offers dans index.html.
// Chaque prix doit être différent : c'est lui qui dit ce qui a été acheté.
const PRODUCTS = {
  99: { aura: 2500 },                        // 0,99 €   Poignée d'étoiles
  249: { aura: 7000 },                       // 2,49 €   Sac d'étoiles
  499: { aura: 16000 },                      // 4,99 €   Coffre d'étoiles
  899: { aura: 35000 },                      // 8,99 €   Trésor d'étoiles
  999: { aura: 0, battlepass: true },        // 9,99 €   Pass de combat Premium du mois en cours
  1999: { aura: 80000 },                     // 19,99 €  Montagne d'étoiles
  4999: { aura: 220000 },                    // 49,99 €  Galaxie d'étoiles
  199: { aura: 6000, offer: "depart" },      // 1,99 €   Pack de départ
  299: { aura: 3000, offer: "licornes" },    // 2,99 €   Pack Licornes
  349: { aura: 4000, offer: "pirates" },     // 3,49 €   Pack Pirates
  599: { aura: 20000, offer: "champion" },   // 5,99 €   Pack Champion
  799: { aura: 25000, offer: "royal" },      // 7,99 €   Pack Royal
  1499: { aura: 60000, offer: "ultime" },    // 14,99 €  Pack Ultime
};
// Le prix mensuel du Pass (en centimes, avant taxes) → le Pass. Les mêmes que PAYMENTS.passes dans index.html.
const PASSES = {
  199: "bronze",   // 1,99 € / mois
  399: "argent",   // 3,99 € / mois
  699: "or",       // 6,99 € / mois
};
const DAY = 24 * 3600 * 1000;

export default {
  async fetch(request, env) {
    if (request.method !== "POST") { return new Response("Le programme de paiement du Memory 3D marche.", { status: 200 }); }
    const raw = await request.text();
    const secret = env.STRIPE_WEBHOOK_SECRET;
    if (!secret || !(await fromStripe(raw, request.headers.get("stripe-signature") || "", secret))) {
      return new Response("signature invalide", { status: 400 });
    }
    const event = JSON.parse(raw);
    // Les paiements de test (fausse carte 4242…) ne donnent rien, sauf pendant les essais (ALLOW_TEST = 1)
    if (event.livemode === false && env.ALLOW_TEST !== "1") { return Response.json({ ignore: "paiement de test" }); }
    const db = new Firestore(JSON.parse(env.FIREBASE_SERVICE_ACCOUNT));
    try {
      return Response.json(await handle(event, db));
    } catch (e) {
      console.error("Erreur", e && e.message);
      return new Response("erreur, Stripe va réessayer", { status: 500 });
    }
  },
};

async function handle(event, db) {
  const type = event.type;
  if (type.indexOf("customer.subscription.") === 0) { return subscriptionChanged(event.data.object, type, db); }
  if (type !== "checkout.session.completed" && type !== "checkout.session.async_payment_succeeded") { return { ignore: type }; }
  const session = event.data.object;
  if (session.payment_status !== "paid" && session.payment_status !== "no_payment_required") { return { attente: true }; }
  const uid = session.client_reference_id;
  if (session.mode === "subscription") { return subscriptionStarted(session, uid, db); }
  const product = PRODUCTS[session.amount_subtotal];
  if (!uid || !product) {
    console.error("Paiement sans joueur ou pack inconnu", session.id, session.amount_subtotal);
    return { inconnu: true };
  }
  const aura = product.aura;
  const gifts = [
    { fieldPath: "bought", increment: { integerValue: String(aura) } },
    { fieldPath: "purchases", increment: { integerValue: "1" } },
    { fieldPath: "updated", setToServerValue: "REQUEST_TIME" },
  ];
  if (product.offer) { gifts.push({ fieldPath: "offers." + product.offer, increment: { integerValue: "1" } }); }
  // le pass de combat : celui du mois du paiement (à l'heure de Paris)
  const season = product.battlepass ? seasonKey((session.created || Date.now() / 1000) * 1000) : "";
  // Une seule fois par paiement : le document payments/{id} ne doit pas déjà exister
  const done = await db.commit([
    {
      update: db.doc("payments/" + session.id, {
        uid: uid, aura: aura, offer: product.offer || "", season: season, amount: session.amount_total || 0, currency: session.currency || "",
        email: (session.customer_details && session.customer_details.email) || "",
      }),
      currentDocument: { exists: false },
      updateTransforms: [{ fieldPath: "created", setToServerValue: "REQUEST_TIME" }],
    },
    {
      update: db.doc("wallets/" + uid, season ? { bp: { [season]: true } } : {}),
      updateMask: { fieldPaths: season ? ["bp." + season] : [] },
      updateTransforms: gifts,
    },
  ]);
  return done ? { ok: true } : { deja: true };
}

// Le mois à Paris (« s2026_12 ») : c'est le pass de combat de ce mois-là qui est débloqué
function seasonKey(ms) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit" }).formatToParts(new Date(ms));
  const get = function (t) { return parts.find(function (p) { return p.type === t; }).value; };
  return "s" + get("year") + "_" + get("month");
}

// Un abonnement vient d'être payé pour la première fois : on note à qui il appartient
async function subscriptionStarted(session, uid, db) {
  const tier = PASSES[session.amount_subtotal];
  if (!uid || !tier || !session.subscription) {
    console.error("Abonnement sans joueur ou Pass inconnu", session.id, session.amount_subtotal);
    return { inconnu: true };
  }
  await db.commit([
    {
      update: db.doc("subs/" + session.subscription, { uid: uid, tier: tier, email: (session.customer_details && session.customer_details.email) || "" }),
      updateMask: { fieldPaths: ["uid", "tier", "email"] },
      updateTransforms: [{ fieldPath: "created", setToServerValue: "REQUEST_TIME" }],
    },
    // en attendant la date exacte (envoyée par Stripe juste après), le Pass vaut un mois
    passWrite(db, uid, { tier: tier, status: "active", id: session.subscription, until: new Date(Date.now() + 33 * DAY) }),
  ]);
  return { pass: tier };
}

// Chaque mois payé, chaque changement de Pass ou chaque arrêt : on met à jour la date de fin
async function subscriptionChanged(sub, type, db) {
  const link = await db.get("subs/" + sub.id);
  if (!link) { return { attente: "le paiement va arriver" }; }
  const uid = link.uid;
  const item = sub.items && sub.items.data && sub.items.data[0];
  const tier = PASSES[item && item.price && item.price.unit_amount] || link.tier;
  const end = (sub.current_period_end || (item && item.current_period_end) || 0) * 1000;
  const alive = type !== "customer.subscription.deleted" && ["active", "trialing", "past_due"].indexOf(sub.status) >= 0;
  const wallet = await db.get("wallets/" + uid);
  const current = wallet && wallet.sub;
  // l'arrêt d'un ancien abonnement ne coupe pas un Pass plus récent
  if (!alive && current && current.id && current.id !== sub.id) { return { ancien: true }; }
  await db.commit([
    passWrite(db, uid, { tier: tier, status: sub.status, id: sub.id, until: new Date(alive ? (end ? end + DAY : Date.now() + 33 * DAY) : Date.now()) }),
    { update: db.doc("subs/" + sub.id, { tier: tier, status: sub.status }), updateMask: { fieldPaths: ["tier", "status"] } },
  ]);
  return { pass: alive ? tier : "fini" };
}
function passWrite(db, uid, sub) {
  return {
    update: db.doc("wallets/" + uid, { sub: sub }),
    updateMask: { fieldPaths: ["sub"] },
    updateTransforms: [{ fieldPath: "updated", setToServerValue: "REQUEST_TIME" }],
  };
}

// ----- vérifier que le message vient bien de Stripe (en-tête Stripe-Signature : t=...,v1=...) -----
async function fromStripe(raw, header, secret) {
  const parts = {};
  header.split(",").forEach(function (kv) {
    const i = kv.indexOf("=");
    if (i > 0) { (parts[kv.slice(0, i)] = parts[kv.slice(0, i)] || []).push(kv.slice(i + 1)); }
  });
  const t = parts.t && parts.t[0];
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) { return false; }
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(t + "." + raw)));
  const expected = Array.from(mac).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  return (parts.v1 || []).some(function (sig) { return sameText(sig, expected); });
}
function sameText(a, b) {
  if (a.length !== b.length) { return false; }
  let diff = 0;
  for (let i = 0; i < a.length; i++) { diff |= a.charCodeAt(i) ^ b.charCodeAt(i); }
  return diff === 0;
}

// ----- Firestore, par son API web, avec le compte de service Firebase -----
let cachedToken = null;
class Firestore {
  constructor(account) {
    this.account = account;
    this.base = "projects/" + account.project_id + "/databases/(default)/documents";
    this.url = "https://firestore.googleapis.com/v1/";
  }
  doc(path, data) { return { name: this.base + "/" + path, fields: toFields(data) }; }
  async token() {
    if (cachedToken && cachedToken.exp > Date.now() + 60000) { return cachedToken.value; }
    const now = Math.floor(Date.now() / 1000);
    const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
    const claims = b64url(JSON.stringify({
      iss: this.account.client_email, scope: "https://www.googleapis.com/auth/datastore",
      aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
    }));
    const pem = this.account.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
    const der = Uint8Array.from(atob(pem), function (c) { return c.charCodeAt(0); });
    const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
    const sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(head + "." + claims)));
    const jwt = head + "." + claims + "." + b64url(sig);
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "grant_type=" + encodeURIComponent("urn:ietf:params:oauth:grant-type:jwt-bearer") + "&assertion=" + jwt,
    });
    const data = await res.json();
    if (!data.access_token) { throw new Error("jeton Google refusé : " + JSON.stringify(data).slice(0, 200)); }
    cachedToken = { value: data.access_token, exp: Date.now() + (data.expires_in || 3600) * 1000 };
    return cachedToken.value;
  }
  async get(path) {
    const res = await fetch(this.url + this.base + "/" + path, { headers: { Authorization: "Bearer " + (await this.token()) } });
    if (res.status === 404) { return null; }
    if (!res.ok) { throw new Error("lecture " + path + " : " + res.status); }
    const doc = await res.json();
    return fromFields(doc.fields || {});
  }
  // Toutes les écritures ensemble, ou aucune. Renvoie false si une condition (document déjà là) n'est pas remplie.
  async commit(writes) {
    const res = await fetch(this.url + this.base.replace(/\/documents$/, "/documents:commit"), {
      method: "POST",
      headers: { Authorization: "Bearer " + (await this.token()), "Content-Type": "application/json" },
      body: JSON.stringify({ writes: writes }),
    });
    if (res.ok) { return true; }
    const err = await res.json().catch(function () { return {}; });
    if (err.error && (err.error.status === "FAILED_PRECONDITION" || err.error.status === "ALREADY_EXISTS")) { return false; }
    throw new Error("écriture : " + res.status + " " + JSON.stringify(err).slice(0, 200));
  }
}
function b64url(input) {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let s = "";
  bytes.forEach(function (b) { s += String.fromCharCode(b); });
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function toValue(v) {
  if (v instanceof Date) { return { timestampValue: v.toISOString() }; }
  if (typeof v === "number") { return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }; }
  if (typeof v === "boolean") { return { booleanValue: v }; }
  if (v === null || v === undefined) { return { nullValue: null }; }
  if (typeof v === "object") { return { mapValue: { fields: toFields(v) } }; }
  return { stringValue: String(v) };
}
function toFields(data) {
  const out = {};
  Object.keys(data).forEach(function (k) { out[k] = toValue(data[k]); });
  return out;
}
function fromValue(v) {
  if ("stringValue" in v) { return v.stringValue; }
  if ("integerValue" in v) { return Number(v.integerValue); }
  if ("doubleValue" in v) { return v.doubleValue; }
  if ("booleanValue" in v) { return v.booleanValue; }
  if ("timestampValue" in v) { return new Date(v.timestampValue); }
  if ("mapValue" in v) { return fromFields(v.mapValue.fields || {}); }
  return null;
}
function fromFields(fields) {
  const out = {};
  Object.keys(fields).forEach(function (k) { out[k] = fromValue(fields[k]); });
  return out;
}
