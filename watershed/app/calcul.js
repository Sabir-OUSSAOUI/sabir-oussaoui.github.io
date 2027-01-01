// Fil de calcul : charge le moteur (C et Rust en WebAssembly) et répond aux demandes de navigateur.js.
"use strict";
let moteur = null;
const charger = async () => {
  const r = await fetch("gwp.wasm");
  if (!r.ok) throw new Error("gwp.wasm : HTTP " + r.status);
  return (await WebAssembly.instantiate(await r.arrayBuffer(), {})).instance.exports;
};
onmessage = async ({ data: { n, requete, octets } }) => {
  try {
    moteur ??= await charger();
    const poser = (o) => { const p = moteur.gwp_reserver(o.length); new Uint8Array(moteur.memory.buffer, p, o.length).set(o); return p; };
    const q = new TextEncoder().encode(JSON.stringify(requete)), d = octets ? new Uint8Array(octets) : new Uint8Array();
    const pq = poser(q), pd = d.length ? poser(d) : 0;
    const ok = moteur.gwp_appel(pq, q.length, pd, d.length);
    const s = new Uint8Array(moteur.memory.buffer, moteur.gwp_sortie(), moteur.gwp_taille()).slice();
    if (ok) postMessage({ n, s }, [s.buffer]);
    else postMessage({ n, erreur: new TextDecoder().decode(s) });
  } catch (e) {
    moteur = null; // après un arrêt brutal, la mémoire du module n'est plus sûre
    postMessage({ n, perdu: true, erreur: e instanceof WebAssembly.RuntimeError ? "Mémoire insuffisante pour ce bassin. Choisissez une zone plus petite. || Not enough memory for this basin. Choose a smaller area." : String(e.message || e) });
  }
};
