// Remplace le serveur dans la version en ligne : télécharge le relief, pilote le calcul, parle à Earth Engine.
// Rien n'est envoyé à l'éditeur du site. Le jeton Google reste dans une variable de cet onglet.
"use strict";
window.GWP = (() => {
  const PORTEE = "https://www.googleapis.com/auth/earthengine.readonly";
  const EE = "https://earthengine-highvolume.googleapis.com/v1/projects/";
  const AWS = "https://s3.amazonaws.com/elevation-tiles-prod/skadi/";
  const identifiant = (window.GWP_REGLAGES || {}).identifiant || "";
  const attendre = (ms) => new Promise((f) => setTimeout(f, ms));
  const texte = (o) => new TextDecoder().decode(o);
  const memoire = { lire: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, ecrire: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* stockage refusé */ } } };

  // ------------------------------------------------ fil de calcul
  const fil = new Worker("calcul.js"), attentes = new Map();
  let compteur = 0, courant = null;
  fil.onmessage = ({ data }) => {
    const [ok, non] = attentes.get(data.n);
    attentes.delete(data.n);
    if (data.perdu) courant = null;
    data.erreur !== undefined ? non(new Error(data.erreur)) : ok(data.s);
  };
  fil.onerror = (e) => { for (const [, non] of attentes.values()) non(new Error(e.message || "calcul.js")); attentes.clear(); };
  const calculer = (requete, octets) => new Promise((ok, non) => { attentes.set(++compteur, [ok, non]); fil.postMessage({ n: compteur, requete, octets }, octets ? [octets] : []); });
  const json = async (requete, octets) => { const s = await calculer(requete, octets); return s.length ? JSON.parse(texte(s)) : null; };

  // ------------------------------------------------ Google
  let jeton = null, fin = 0, projet = "", pret = null;
  const vivant = () => jeton && Date.now() < fin;
  const oublier = () => { jeton = null; projet = ""; };
  if (identifiant) {
    pret = new Promise((ok, non) => { const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.onload = ok; s.onerror = () => non(new Error("La page de connexion de Google n'a pas pu être chargée. || Google's sign-in could not be loaded.")); document.head.append(s); });
    pret.catch(() => {});
  }
  const connecter = async () => {
    await pret;
    const r = await new Promise((ok, non) => {
      const refus = () => non(new Error("La connexion n'a pas abouti. || Sign-in did not complete."));
      google.accounts.oauth2.initTokenClient({ client_id: identifiant, scope: PORTEE, callback: (r) => r.access_token ? ok(r) : refus(), error_callback: refus }).requestAccessToken();
    });
    if (!google.accounts.oauth2.hasGrantedAllScopes(r, PORTEE)) throw new Error("L'autorisation Earth Engine n'a pas été cochée : recommencez et acceptez-la. || The Earth Engine permission was not granted: try again and accept it.");
    jeton = r.access_token; fin = Date.now() + (Number(r.expires_in) - 60) * 1000;
    const p = memoire.lire("gwp-projet");
    if (p) await choisir(p).catch(() => {});
  };
  async function interroger(p, methode, corps) {
    for (let essai = 0; ; essai++) {
      if (!vivant()) { oublier(); throw new Error("La connexion à Google a expiré : reconnectez-vous. || Your Google sign-in expired: please sign in again."); }
      let r = null;
      try { r = await fetch(EE + encodeURIComponent(p) + "/" + methode, { method: "POST", headers: { authorization: "Bearer " + jeton, "content-type": "application/json", "x-goog-user-project": p }, body: corps }); } catch { /* réseau : on réessaie */ }
      if (r && r.ok) return r.arrayBuffer();
      if (r && r.status === 401) { oublier(); continue; }
      if ((r && r.status !== 429 && r.status < 500) || essai === 5) {
        const m = r ? (await r.json().catch(() => ({}))).error?.message || "HTTP " + r.status : "réseau indisponible || network unavailable";
        throw new Error("Earth Engine : " + m);
      }
      await attendre(500 * 2 ** essai);
    }
  }
  const choisir = async (p) => {
    if (!/^[A-Za-z0-9.:-]{4,60}$/.test(p)) throw new Error("Identifiant de projet non valable (exemple : ee-monnom). || Invalid project ID (example: ee-myname).");
    await interroger(p, "value:compute", '{"expression":{"result":"0","values":{"0":{"constantValue":1}}}}');
    projet = p; memoire.ecrire("gwp-projet", p);
  };
  const quitter = async () => { const j = jeton; oublier(); memoire.ecrire("gwp-projet", null); if (j && window.google) await new Promise((f) => { google.accounts.oauth2.revoke(j, f); setTimeout(f, 3000); }); };

  // ------------------------------------------------ étude d'un bassin
  async function parLots(liste, k, f) {
    let i = 0;
    await Promise.all(Array.from({ length: Math.min(k, liste.length) }, async () => { while (i < liste.length) await f(liste[i++]); }));
  }
  const nom = (r, c) => { const la = 89 - r / 2, lo = c / 2 - 180, d = (v, n) => String(Math.abs(v)).padStart(n, "0"); const ns = (la >= 0 ? "N" : "S") + d(la, 2); return `${ns}/${ns}${lo >= 0 ? "E" : "W"}${d(lo, 3)}.hgt.gz`; };
  async function telecharger(ee, { tuiles, par_degre }, dire) {
    let fait = 0;
    if (ee) return parLots(tuiles, 6, async ([r, c]) => {
      const q = await calculer({ op: "requete_tuile", par_degre, r, c });
      await calculer({ op: "poser_npy", par_degre, r, c }, await interroger(projet, "image:computePixels", texte(q)));
      dire(++fait / tuiles.length);
    });
    const degres = [...new Set(tuiles.map(([r, c]) => `${r - (r % 2)},${c - (c % 2)}`))].map((s) => s.split(",").map(Number));
    await parLots(degres, 3, async ([r, c]) => {
      const x = await fetch(AWS + nom(r, c)).catch(() => { throw new Error("Le relief n'a pas pu être téléchargé : vérifiez la connexion Internet. || Elevation could not be downloaded: check your connection."); });
      if (!x.ok && x.status !== 404 && x.status !== 403) throw new Error("Terrain Tiles : HTTP " + x.status);
      await calculer({ op: "poser_hgt", r, c }, x.ok ? await x.arrayBuffer() : undefined);
      dire(++fait / degres.length);
    });
  }
  let travail = 0;
  async function etudier(e, demande) {
    const moi = ++travail;
    try {
      const ee = demande.source === "earth-engine";
      const t0 = performance.now(); let reseau = 0;
      const dire = (etape, part = 0) => Object.assign(e, { etape, part });
      courant = null;
      let suite = await json({ op: "commencer", demande });
      for (;;) {
        dire("relief");
        const t = performance.now();
        await telecharger(ee, suite, (p) => dire("relief", p));
        reseau += performance.now() - t;
        dire("ecoulement");
        suite = await json({ op: "calculer" });
        if (moi !== travail) return;
        if (suite.fini) break;
      }
      if (ee) {
        dire("pluie");
        const o = await interroger(projet, "value:compute", texte(await calculer({ op: "requete_mois" }))).catch((x) => { console.warn(x); return null; });
        if (o) await calculer({ op: "poser_mois" }, o);
      }
      await calculer({ op: "durees", reseau: reseau / 1000, calcul: (performance.now() - t0 - reseau) / 1000 });
      courant = e.id; e.etat = "fini";
    } catch (x) { Object.assign(e, { etat: "echec", erreur: x.message }); }
  }
  let etude = null;

  async function repondre(csv) {
    const { annees } = await json({ op: "serie", csv });
    if (annees.length && !projet) throw new Error("Le fichier n'a pas de colonne de pluie, et CHIRPS demande Earth Engine : connectez-vous ou ajoutez une colonne pluie. || The file has no precipitation column, and CHIRPS needs Earth Engine: sign in or add a precipitation column.");
    await parLots(annees, 4, async (annee) => { await calculer({ op: "poser_jours" }, await interroger(projet, "value:compute", texte(await calculer({ op: "requete_jours", annee })))); });
    return json({ op: "reponse" });
  }

  async function api(url, corps) {
    if (url === "etat") return { sources: [...(vivant() && projet ? [{ id: "earth-engine", nom: "SRTM, 30 m (Google Earth Engine)" }] : []), { id: "aws", nom: "Terrain Tiles on AWS, 30 m (SRTM + other sources)" }] };
    if (url === "ee") return { mode: identifiant ? "navigateur" : "absent", connecte: !!vivant(), projet: vivant() ? projet : "" };
    if (url === "ee/connexion") return connecter();
    if (url === "ee/projets") return [];
    if (url === "ee/projet") return choisir(corps.projet.trim());
    if (url === "ee/deconnexion") return quitter();
    if (url === "bassins") { etude = { id: crypto.randomUUID(), etat: "en_cours", etape: "attente", part: 0 }; etudier(etude, corps); return { id: etude.id }; }
    if (url.endsWith("/reponse")) return repondre(corps.csv);
    if (etude && url === "bassins/" + etude.id) return etude.etat === "fini" ? json({ op: "resultat" }) : etude;
    return { etat: "absent" };
  }

  /** Contenu d'une adresse api/bassins/... : graphe, fichier, archive ou rapport. */
  async function octets(url) {
    const u = new URL(url, location.href), p = u.pathname.split("/").filter(Boolean), lang = u.searchParams.get("lang") || "en", n = p.at(-1);
    if (p.at(-2) === "graphes") return calculer({ op: "graphe", nom: n, lang });
    if (p.at(-2) === "fichiers") return calculer({ op: "fichier", nom: n });
    return calculer({ op: n === "archive.zip" ? "archive" : "rapport", lang });
  }
  document.addEventListener("click", async (ev) => {
    const a = ev.target.closest?.('a[href^="api/"]');
    if (!a) return;
    ev.preventDefault();
    if (a.ariaBusy === "true") return;
    a.ariaBusy = "true";
    try {
      const href = a.getAttribute("href"), fin = href.split("?")[0].split("/").at(-1);
      const nomFichier = fin === "archive.zip" ? "watershed.zip" : fin === "rapport.pdf" ? (href.includes("lang=fr") ? "rapport-bassin.pdf" : "watershed-report.pdf") : fin;
      const b = URL.createObjectURL(new Blob([await octets(href)], { type: fin.endsWith(".pdf") ? "application/pdf" : "application/octet-stream" }));
      const l = Object.assign(document.createElement("a"), { href: b, download: nomFichier });
      document.body.append(l); l.click(); l.remove();
      setTimeout(() => URL.revokeObjectURL(b), 60000);
    } catch (e) { const z = document.getElementById("alerte"); z.hidden = false; z.textContent = e.message.split(" || ").at(document.documentElement.lang === "en" ? -1 : 0); }
    a.ariaBusy = "false";
  }, true);

  const Couche = () => L.GridLayer.extend({
    createTile(c, fait) {
      const i = document.createElement("img"); i.alt = ""; i.width = i.height = 256;
      calculer({ op: "tuile", couche: this.options.couche, z: c.z, x: c.x, y: c.y }).then((o) => {
        if (!o.length) return fait(null, i);
        const u = URL.createObjectURL(new Blob([o], { type: "image/png" }));
        i.onload = () => { URL.revokeObjectURL(u); fait(null, i); };
        i.src = u;
      }, (e) => fait(e, i));
      return i;
    },
  });
  addEventListener("beforeunload", (e) => { if (courant) e.preventDefault(); });
  return { api, octets, couche: (couche, options) => new (Couche())({ ...options, couche }) };
})();
