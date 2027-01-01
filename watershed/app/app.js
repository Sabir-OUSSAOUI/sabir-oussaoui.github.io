"use strict";
const $ = (id) => document.getElementById(id);
const TEXTES = {
  en: { exutoire: "1. Outlet", exutoire_aide: "Tap a river on the map, or type its coordinates.", latitude: "Latitude", longitude: "Longitude", nom: "Basin name (optional)",
    zone: "2. Study area", zone_auto: "Automatic: the area grows until it contains the whole basin.", zone_main: "Drawn area. It still grows if the basin goes beyond it.", dessiner: "Draw an area", annuler: "Back to automatic", tracer: "Tap two opposite corners",
    reglages: "Settings", source: "Elevation source", resolution: "Resolution", auto: "Automatic (30 m, 90 m for large basins)", seuil: "Streams start at (km² drained)", accroche: "Snap to river within (m)",
    lancer: "Extract the watershed", couche: "Layer", opacite: "Opacity", rapport: "Report (PDF)", donnees: "All files (ZIP)", t_reponse: "Response time", csv: "Add an inflow series (CSV)",
    csv_ee: "Columns: date, inflow. Precipitation is taken from CHIRPS unless you add a precipitation column.", csv_sans: "Columns: date, precipitation, inflow. Hourly, daily or monthly.", formules: "Time of concentration from formulas",
    tc_note: "* basin area outside the formula's usual range: indicative value only.", graphes: "Hydrological charts", caracteres: "Basin characteristics", reseau: "Stream network",
    etapes: { attente: "Waiting for a free slot", relief: "Downloading SRTM", ecoulement: "Computing flow", agrandir: "Basin reaches the edge: enlarging the area", bassin: "Streams, slope and files", pluie: "CHIRPS precipitation" },
    couches: { elevation: "Elevation", slope: "Slope", aspect: "Aspect", hillshade: "Hillshade", flow_direction: "Flow direction (D8)", flow_accumulation: "Flow accumulation" }, vents: ["E", "SE", "S", "SW", "W", "NW", "N", "NE"],
    projet: "Cloud project", projet_main: "Cloud project ID", utiliser: "Use this project", changer: "Change project", quitter: "Disconnect", recentrer: "Zoom to basin", telecharger: "Downloads", rasters: "Rasters (GeoTIFF, WGS 84)", vecteurs: "Vectors", tableaux: "Tables",
    ee_non: "Sign in to use pure SRTM and CHIRPS rainfall. Without it, elevation comes from the public AWS tiles.", ee_oui: (p) => `Connected, project ${p}`, ee_projet: "Connected. Choose the Cloud project to use.", ee_aucun: "This server has no Google sign-in configured.", ee_web: "Sign in to read SRTM and CHIRPS rainfall from Earth Engine with your own account. The platform asks for one permission: read-only access to Earth Engine. The access stays in this tab and is never sent to us.", ee_id: "Type the ID of your Cloud project registered for Earth Engine.", prive: "Privacy policy", conditions: "Terms", ee_connecter: "Sign in with Google", ee_attente: "Finish in the Google window...", ee_liste: "Reading your projects...", a_enregistrer: "not registered for Earth Engine", inconnu: "status unknown", choisir: "Choose...",
    noms: { "dem.tif": "Elevation (SRTM)", "slope.tif": "Slope (degrees)", "aspect.tif": "Aspect (degrees)", "hillshade.tif": "Hillshade", "flow_direction.tif": "Flow direction (D8)", "flow_accumulation.tif": "Flow accumulation (pixels)", "stream_order.tif": "Strahler order", "dem_filled.tif": "Filled elevation", streams: "Stream network", basin: "Basin outline", longest_path: "Longest flow path", outlet: "Outlet", "hypsometry.csv": "Hypsometric curve", "long_profile.csv": "Long profile" },
    surface: "Area", perimetre: "Perimeter", alt_moy: "Mean elevation", pente: "Mean slope", chemin: "Longest flow path", densite: "Drainage density", alt: "Elevation range", mediane: "Median elevation", gravelius: "Gravelius index", forme: "Form factor", elong: "Elongation ratio", rect: "Equivalent rectangle", hypso: "Hypsometric integral", pchemin: "Slope of this path", bif: "Bifurcation ratio",
    hypsometrie: "Hypsometric curve", profil: "Longest flow path profile", pentes: "Slope distribution", pluie: "Mean precipitation, CHIRPS 1991-2020", correlogramme: "Precipitation-inflow correlation", hydrogramme: "Precipitation and inflow",
    ordre: "Order", cours: "Streams", longueur: "Length (km)", sansnom: "Watershed", tronque: "The basin extends beyond the computed area: its values are incomplete.", deplace: (m) => `outlet moved ${m} m to the river`, temps: (a, b) => `${a} s download, ${b} s computing`,
    saison: "Monthly means removed before the calculation.", court: "Less than three years of data: seasonality is not removed and may inflate the correlation.", bord: "The maximum is at the end of the tested window: the true lag may be longer.", seuil_r: "5% level", nombre: "Check the numbers in the form.", reseau_err: "The server does not respond.", plat: "1 pixel" },
  fr: { exutoire: "1. Exutoire", exutoire_aide: "Touchez une rivière sur la carte, ou tapez ses coordonnées.", latitude: "Latitude", longitude: "Longitude", nom: "Nom du bassin (facultatif)",
    zone: "2. Zone d'étude", zone_auto: "Automatique : la zone s'agrandit jusqu'à contenir tout le bassin.", zone_main: "Zone dessinée. Elle s'agrandit encore si le bassin la dépasse.", dessiner: "Dessiner une zone", annuler: "Revenir à l'automatique", tracer: "Touchez deux coins opposés",
    reglages: "Réglages", source: "Source du relief", resolution: "Résolution", auto: "Automatique (30 m, 90 m pour un grand bassin)", seuil: "Le réseau commence à (km² drainés)", accroche: "Accrocher à la rivière à moins de (m)",
    lancer: "Extraire le bassin", couche: "Couche", opacite: "Opacité", rapport: "Rapport (PDF)", donnees: "Tous les fichiers (ZIP)", t_reponse: "Temps de réponse", csv: "Ajouter une série d'apports (CSV)",
    csv_ee: "Colonnes : date, apport. La pluie vient de CHIRPS, sauf si vous ajoutez une colonne pluie.", csv_sans: "Colonnes : date, pluie, apport. Pas horaire, journalier ou mensuel.", formules: "Temps de concentration par les formules",
    tc_note: "* surface hors de la gamme habituelle de la formule : valeur indicative.", graphes: "Graphes hydrologiques", caracteres: "Caractéristiques du bassin", reseau: "Réseau hydrographique",
    etapes: { attente: "En attente d'une place", relief: "Téléchargement de SRTM", ecoulement: "Calcul de l'écoulement", agrandir: "Le bassin touche le bord : la zone s'agrandit", bassin: "Réseau, pente et fichiers", pluie: "Pluie CHIRPS" },
    couches: { elevation: "Altitude", slope: "Pente", aspect: "Exposition", hillshade: "Ombrage", flow_direction: "Direction d'écoulement (D8)", flow_accumulation: "Accumulation" }, vents: ["E", "SE", "S", "SO", "O", "NO", "N", "NE"],
    projet: "Projet Cloud", projet_main: "Identifiant du projet Cloud", utiliser: "Utiliser ce projet", changer: "Changer de projet", quitter: "Se déconnecter", recentrer: "Zoomer sur le bassin", telecharger: "Télécharger", rasters: "Rasters (GeoTIFF, WGS 84)", vecteurs: "Vecteurs", tableaux: "Tableaux",
    ee_non: "Connectez-vous pour utiliser SRTM pur et la pluie CHIRPS. Sinon, le relief vient des tuiles publiques d'AWS.", ee_oui: (p) => `Connecté, projet ${p}`, ee_projet: "Connecté. Choisissez le projet Cloud à utiliser.", ee_aucun: "La connexion Google n'est pas configurée sur ce serveur.", ee_web: "Connectez-vous pour lire SRTM et la pluie CHIRPS dans Earth Engine avec votre compte. La plateforme demande une seule autorisation : la lecture seule d'Earth Engine. L'accès reste dans cet onglet et ne nous est jamais envoyé.", ee_id: "Tapez l'identifiant de votre projet Cloud inscrit à Earth Engine.", prive: "Confidentialité", conditions: "Conditions", ee_connecter: "Se connecter avec Google", ee_attente: "Terminez dans la fenêtre de Google...", ee_liste: "Lecture de vos projets...", a_enregistrer: "non inscrit à Earth Engine", inconnu: "état inconnu", choisir: "Choisir...",
    noms: { "dem.tif": "Altitude (SRTM)", "slope.tif": "Pente (degrés)", "aspect.tif": "Exposition (degrés)", "hillshade.tif": "Ombrage", "flow_direction.tif": "Direction d'écoulement (D8)", "flow_accumulation.tif": "Accumulation (pixels)", "stream_order.tif": "Ordre de Strahler", "dem_filled.tif": "Altitude comblée", streams: "Réseau hydrographique", basin: "Contour du bassin", longest_path: "Plus long chemin", outlet: "Exutoire", "hypsometry.csv": "Courbe hypsométrique", "long_profile.csv": "Profil en long" },
    surface: "Surface", perimetre: "Périmètre", alt_moy: "Altitude moyenne", pente: "Pente moyenne", chemin: "Plus long chemin", densite: "Densité de drainage", alt: "Altitudes", mediane: "Altitude médiane", gravelius: "Indice de Gravelius", forme: "Facteur de forme", elong: "Rapport d'élongation", rect: "Rectangle équivalent", hypso: "Intégrale hypsométrique", pchemin: "Pente de ce chemin", bif: "Rapport de bifurcation",
    hypsometrie: "Courbe hypsométrique", profil: "Profil du plus long chemin", pentes: "Répartition des pentes", pluie: "Pluie moyenne, CHIRPS 1991-2020", correlogramme: "Corrélation pluie-apports", hydrogramme: "Pluie et apports",
    ordre: "Ordre", cours: "Cours d'eau", longueur: "Longueur (km)", sansnom: "Bassin versant", tronque: "Le bassin dépasse la zone calculée : ses valeurs sont incomplètes.", deplace: (m) => `exutoire déplacé de ${m} m jusqu'à la rivière`, temps: (a, b) => `${a} s de téléchargement, ${b} s de calcul`,
    saison: "Moyenne de chaque mois retirée avant le calcul.", court: "Moins de trois ans de données : la saisonnalité n'est pas retirée et peut gonfler la corrélation.", bord: "Le maximum est au bout de la fenêtre étudiée : le vrai décalage est peut-être plus long.", seuil_r: "seuil à 5 %", nombre: "Vérifiez les nombres du formulaire.", reseau_err: "Le serveur ne répond pas.", plat: "1 pixel" },
};
const RELIEF = "#347854,#7ea862,#ceca84,#c49e62,#9c6e4a,#ac968c,#f4f2f0", PENTE = "#faf6e2,#f6d68c,#eea052,#d45c38,#942638,#4e0e36", ACC = "#f0f6fa,#b6d4e8,#60a0d2,#1e62aa,#08245c";
const ROSE = ["#e2b83e", "#de7e32", "#c84646", "#9e4a8c", "#5c58a8", "#3a80b8", "#42a494", "#8cb652"];
let langue = "en", T = TEXTES.en, etat = { sources: [] }, ee = {}, projets = null, zone = null, coins = null, id = null, fini = null, reponse = null, calcul = 0;
try { if (localStorage.getItem("gwp-langue") === "fr") langue = "fr"; } catch { /* stockage refusé */ }

// ------------------------------------------------ carte
const carte = L.map("carte", { zoomControl: false, worldCopyJump: true, maxZoom: 18 }).setView([31.8, -6.4], 6);
L.control.zoom({ position: "topright" }).addTo(carte);
L.control.scale({ imperial: false }).addTo(carte);
const esri = (n, a) => L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/${n}/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 18, maxNativeZoom: 17, attribution: a });
const fonds = { "Topo": esri("World_Topo_Map", "Esri"), "Satellite": esri("World_Imagery", "Esri, Maxar"), "OpenStreetMap": L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap" }) };
fonds.Topo.addTo(carte);
L.control.layers(fonds, null, { position: "topleft" }).addTo(carte);
const calques = L.layerGroup().addTo(carte), cadre = L.layerGroup().addTo(carte);
const point = L.circleMarker([0, 0], { radius: 7, color: "#fff", weight: 2, fillColor: "#d9571a", fillOpacity: 1 });
let image = null;

carte.on("click", (e) => {
  const p = e.latlng.wrap();
  if (coins) {
    coins.push(p);
    cadre.clearLayers();
    if (coins.length === 1) return void L.circleMarker(p, { radius: 4, color: "#1463b8" }).addTo(cadre);
    const b = L.latLngBounds(coins);
    coins = null;
    if (b.getNorth() - b.getSouth() > 0.005 && b.getEast() - b.getWest() > 0.005) zone = [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()];
    return montrerZone();
  }
  $("lat").value = p.lat.toFixed(5); $("lon").value = p.lng.toFixed(5);
  poser();
});
const nombre = (e) => { const s = $(e).value.trim().replace(",", "."); return s === "" ? NaN : Number(s); };
function poser() {
  const a = nombre("lat"), o = nombre("lon");
  if (Math.abs(a) <= 90 && Math.abs(o) <= 180) point.setLatLng([a, o]).addTo(carte);
}
for (const e of ["lat", "lon"]) $(e).addEventListener("change", poser);
function montrerZone() {
  cadre.clearLayers();
  if (zone) L.rectangle([[zone[1], zone[0]], [zone[3], zone[2]]], { color: "#1463b8", weight: 2, fill: false, dashArray: "6 4", interactive: false }).addTo(cadre);
  $("carte").classList.toggle("dessin", !!coins);
  $("dessiner").setAttribute("aria-pressed", !!coins);
  $("dessiner").textContent = coins ? T.tracer : zone ? T.annuler : T.dessiner;
  $("zone_aide").textContent = zone ? T.zone_main : T.zone_auto;
}
$("dessiner").onclick = () => { if (coins) coins = null; else if (zone) zone = null; else coins = []; montrerZone(); };

// ------------------------------------------------ serveur
/** Les messages du serveur sont écrits « français || anglais » quand les deux existent. */
const message = (m) => { const p = String(m).split(" || "); return p.length > 1 && langue === "en" ? p[1] : p[0]; };
async function api(url, corps) {
  if (window.GWP) return GWP.api(url, corps); // version en ligne : tout se passe dans le navigateur
  let r;
  try { r = await fetch("api/" + url, corps && { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corps) }); }
  catch { throw new Error(T.reseau_err); }
  const v = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(v.erreur || `HTTP ${r.status}`);
  return v;
}
const attendre = (ms) => new Promise((f) => setTimeout(f, ms));
function erreur(e, m) { $(e).hidden = !m; $(e).textContent = m ? message(m) : ""; }

$("demande").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  erreur("erreur");
  const d = { lat: nombre("lat"), lon: nombre("lon"), nom: $("nom").value, emprise: zone, resolution: Number($("resolution").value) || null, source: $("source").value || null, seuil_km2: nombre("seuil"), accroche_m: nombre("accroche") };
  if ([d.lat, d.lon, d.seuil_km2, d.accroche_m].some(Number.isNaN)) return erreur("erreur", T.nombre);
  const moi = ++calcul;
  $("lancer").disabled = true; $("suivi").hidden = false; avancer("attente", 0);
  try {
    const n = (await api("bassins", d)).id;
    for (;;) {
      const v = await api("bassins/" + n);
      if (moi !== calcul) return;
      if (v.etat === "echec") throw new Error(v.erreur);
      if (v.etat === "fini") { id = n; fini = v; reponse = null; if (!window.GWP) history.replaceState(null, "", "#" + n); afficher(true); break; }
      avancer(v.etape, v.part);
      await attendre(400);
    }
  } catch (e) { erreur("erreur", e.message); }
  $("lancer").disabled = false; $("suivi").hidden = true;
});
function avancer(etape, part) {
  $("suivi").querySelector("p").textContent = T.etapes[etape] + (etape === "relief" && part ? ` ${Math.round(part * 100)} %` : "");
  $("suivi").querySelector("i").style.width = { attente: 2, relief: 5 + 60 * part, ecoulement: 70, agrandir: 30, bassin: 82, pluie: 94 }[etape] + "%";
}

$("csv").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  erreur("csv_erreur");
  const texte = document.querySelector(".fichier span"); texte.textContent = "...";
  try { reponse = await api(`bassins/${id}/reponse`, { csv: await f.text() }); fini.a_reponse = true; montrerReponse(); }
  catch (x) { erreur("csv_erreur", x.message); }
  texte.textContent = T.csv;
});

// ------------------------------------------------ résultats
const nb = (v, d = 0) => v.toLocaleString(langue === "fr" ? "fr-FR" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const heures = (h) => h < 1 ? `${nb(h * 60)} min` : h < 48 ? `${nb(h, 1)} h` : `${nb(h)} h (${nb(h / 24, 1)} ${langue === "fr" ? "jours" : "days"})`;
const el = (n, t, a = {}) => { const e = Object.assign(document.createElement(n), a); if (t != null) e.textContent = t; return e; };
function table(e, lignes, titres) {
  $(e).replaceChildren(...(titres ? [ligne("th", titres)] : []), ...lignes.map((l) => ligne("td", l)));
}
function ligne(n, l) { const r = el("tr"); r.append(...l.map((x) => el(n, x))); return r; }
async function graphe(boite, nom) {
  const f = el("figure"); f.append(el("figcaption", T[nom])); $(boite).append(f);
  const u = `api/bassins/${id}/graphes/${nom}?lang=${langue}`;
  let t = null;
  if (window.GWP) t = await GWP.octets(u).then((o) => new TextDecoder().decode(o), () => null);
  else { const r = await fetch(u); if (r.ok) t = await r.text(); }
  if (!t) return f.remove();
  const s = new DOMParser().parseFromString(t, "image/svg+xml").documentElement;
  s.setAttribute("role", "img"); s.setAttribute("aria-label", T[nom]);
  f.append(document.importNode(s, true));
}
function montrerCouche() {
  const n = $("couche").value, [o, s, e, h] = fini.resultat.emprise, r = fini.resultat;
  if (image) image.remove();
  const options = { bounds: [[s, o], [h, e]], maxZoom: 18, maxNativeZoom: 16, zIndex: 5, className: "raster", opacity: $("opacite").value / 100 };
  image = (window.GWP ? GWP.couche(n, options) : L.tileLayer(`api/bassins/${id}/tuiles/${n}/{z}/{x}/{y}`, options)).addTo(carte);
  const g = $("legende"); g.replaceChildren();
  const barre = (c, a, b) => { const d = el("div", null, { className: "barre" }); d.style.background = `linear-gradient(90deg,${c})`; const t = el("div", null, { className: "bornes" }); t.append(el("span", a), el("span", b)); g.append(d, t); };
  if (n === "elevation") barre(RELIEF, nb(r.alt_min) + " m", nb(r.alt_max) + " m");
  if (n === "slope") barre(PENTE, "0°", "45°+");
  if (n === "flow_accumulation") barre(ACC, T.plat, nb(r.surface_km2) + " km²");
  if (n === "aspect" || n === "flow_direction") { const u = el("ul"); ROSE.forEach((c, i) => { const l = el("li"), b = el("b"); b.style.background = c; l.append(b, T.vents[i]); u.append(l); }); g.append(u); }
}
$("couche").onchange = montrerCouche;
function recentrer() { const [o, s, e, n] = fini.resultat.emprise; carte.fitBounds([[s, o], [n, e]], { animate: false, padding: [14, 14] }); }
$("recentrer").onclick = recentrer;
function telechargements() {
  const lien = (f, t) => el("a", t, { href: `api/bassins/${id}/fichiers/${f}`, download: f });
  const rang = (n, ...l) => { const e = el("li"); e.append(el("span", T.noms[n]), ...l); return e; };
  $("d_rasters").replaceChildren(...["dem", "slope", "aspect", "hillshade", "flow_direction", "flow_accumulation", "stream_order", "dem_filled"].map((n) => rang(n + ".tif", lien(n + ".tif", "GeoTIFF"))));
  $("d_vecteurs").replaceChildren(...["streams", "basin", "longest_path", "outlet"].map((n) => rang(n, lien(n + "_shapefile.zip", "Shapefile"), lien(n + ".geojson", "GeoJSON"))));
  $("d_tableaux").replaceChildren(...["hypsometry.csv", "long_profile.csv"].map((n) => rang(n, lien(n, "CSV"))));
}
$("opacite").oninput = () => image && image.setOpacity($("opacite").value / 100);

function montrerReponse() {
  $("g_reponse").replaceChildren();
  $("phrase").hidden = $("p_detail").hidden = !reponse;
  if (!fini.a_reponse) return;
  if (reponse) {
    $("phrase").textContent = reponse.phrase[langue];
    $("p_detail").textContent = [`${T.seuil_r} : r = ${nb(reponse.seuil_r, 2)}.`, reponse.desaisonnalise ? T.saison : T.court, reponse.au_bord ? T.bord : ""].join(" ");
  }
  graphe("g_reponse", "correlogramme"); graphe("g_reponse", "hydrogramme");
}
function afficher(recadrer) {
  const r = fini.resultat;
  document.body.classList.add("fini");
  $("resultats").hidden = $("couches").hidden = false;
  calques.clearLayers();
  L.geoJSON(fini.carte.bassin, { interactive: false, style: { color: "#1b2a3a", weight: 2, fill: false } }).addTo(calques);
  const haut = Math.max(1, r.ordres.length);
  L.geoJSON(fini.carte.reseau, { interactive: false, style: (f) => ({ color: "#1559b0", weight: 0.7 + 2.8 * (f.properties.order / haut) ** 2 }) }).addTo(calques);
  point.setLatLng([r.exutoire[1], r.exutoire[0]]).addTo(carte).bringToFront();
  const v = $("couche").value || "elevation";
  $("couche").replaceChildren(...Object.entries(T.couches).map(([k, n]) => el("option", n, { value: k, selected: k === v })));
  montrerCouche();
  carte.invalidateSize();
  if (recadrer) { recentrer(); cadre.clearLayers(); }
  $("r_nom").textContent = r.nom || T.sansnom;
  $("note").textContent = [r.source, T.deplace(nb(r.deplacement_m)), T.temps(nb(r.durees[0], 1), nb(r.durees[1], 1))].join(" · ");
  $("alerte").hidden = !r.tronque; $("alerte").textContent = T.tronque;
  $("pdf").href = `api/bassins/${id}/rapport.pdf?lang=${langue}`; $("zip").href = `api/bassins/${id}/archive.zip`;
  $("cles").replaceChildren(...[[T.surface, nb(r.surface_km2, r.surface_km2 < 100 ? 2 : 0) + " km²"], [T.alt_moy, nb(r.alt_moy) + " m"], [T.pente, nb(r.pente_moy_deg, 1) + "°"], [T.chemin, nb(r.chemin_km, 1) + " km"], [T.densite, nb(r.densite_drainage, 2) + " km/km²"]].map(([a, b]) => { const d = el("div"); d.append(el("dt", a), el("dd", b)); return d; }));
  table("tc", r.concentration.map((c) => [c.nom + (c.domaine ? "" : " *"), heures(c.heures)]));
  $("tc_note").hidden = r.concentration.every((c) => c.domaine);
  table("caracteres", [[T.perimetre, nb(r.perimetre_km, 1) + " km"], [T.alt, `${nb(r.alt_min)} - ${nb(r.alt_max)} m`], [T.mediane, nb(r.alt_mediane) + " m"], [T.pchemin, nb(r.chemin_pente_pct, 2) + " %"], [T.gravelius, nb(r.gravelius, 2)], [T.forme, nb(r.facteur_forme, 2)], [T.elong, nb(r.elongation, 2)], [T.rect, r.rectangle_km ? `${nb(r.rectangle_km[0], 1)} x ${nb(r.rectangle_km[1], 1)} km` : "-"], [T.hypso, nb(r.integrale_hypso, 2)], [T.bif, r.bifurcation ? nb(r.bifurcation, 2) : "-"]]);
  table("ordres", r.ordres.map(([o, n, l]) => [o, nb(n), nb(l, 1)]), [T.ordre, T.cours, T.longueur]);
  telechargements();
  $("g_bassin").replaceChildren();
  for (const g of ["hypsometrie", "profil", "pentes", ...(r.pluie_mensuelle ? ["pluie"] : [])]) graphe("g_bassin", g);
  erreur("csv_erreur");
  montrerReponse();
}

// ------------------------------------------------ Earth Engine
function montrerEe(choix) {
  const sansProjet = ee.connecte && !ee.projet, liste = sansProjet || choix, web = ee.mode === "navigateur";
  $("ee").hidden = ee.mode === "absent";
  $("ee_etat").textContent = ee.projet ? T.ee_oui(ee.projet) : ee.connecte ? (web ? T.ee_id : T.ee_projet) : ee.mode === "aucun" ? T.ee_aucun : web ? T.ee_web : T.ee_non;
  $("ee_etat").classList.toggle("oui", !!ee.projet);
  $("ee_connecter").hidden = ee.connecte || ee.mode === "aucun" || !ee.mode;
  $("ee_connecter").textContent = T.ee_connecter;
  $("ee_connecter").classList.toggle("marque", web);
  $("ee_quitter").hidden = !ee.connecte || ee.mode === "aucun";
  $("ee_changer").hidden = !ee.projet || liste || ee.mode === "aucun";
  $("ee_choix").hidden = !liste || !projets || !projets.length;
  $("ee_main").hidden = !liste || !projets;
  if (projets) $("ee_projets").replaceChildren(el("option", T.choisir, { value: "" }), ...projets.map((p) => el("option", p.id + (p.etat === "pret" ? "" : ` (${T[p.etat]})`), { value: p.id, disabled: p.etat === "a_enregistrer", selected: p.id === ee.projet })));
  $("csv_aide").textContent = ee.projet ? T.csv_ee : T.csv_sans;
}
async function actualiser() {
  ee = await api("ee"); etat = await api("etat");
  const v = $("source").value;
  $("source").replaceChildren(...etat.sources.map((s) => el("option", s.nom, { value: s.id })));
  if (etat.sources.some((s) => s.id === v) && v !== "aws") $("source").value = v;
  montrerEe();
  if (ee.connecte && !ee.projet && !projets) await listerProjets();
}
async function listerProjets() {
  $("ee_etat").textContent = T.ee_liste;
  try { projets = await api("ee/projets"); } catch (e) { projets = []; erreur("ee_erreur", e.message); }
  montrerEe(true);
}
async function agir(f) { erreur("ee_erreur"); try { await f(); } catch (e) { erreur("ee_erreur", e.message); montrerEe(); } }
$("ee_connecter").onclick = () => agir(async () => {
  if (ee.mode === "oauth") return void (location.href = "ee/connexion");
  $("ee_connecter").disabled = true; $("ee_etat").textContent = T.ee_attente;
  try { await api("ee/connexion", {}); } finally { $("ee_connecter").disabled = false; }
  projets = null; await actualiser();
});
$("ee_quitter").onclick = () => agir(async () => { await api("ee/deconnexion", {}); projets = null; await actualiser(); });
$("ee_changer").onclick = () => agir(listerProjets);
const prendre = (p) => agir(async () => { await api("ee/projet", { projet: p }); await actualiser(); });
$("ee_projets").onchange = (e) => e.target.value && prendre(e.target.value);
$("ee_main").onsubmit = (e) => { e.preventDefault(); if ($("ee_id").value.trim()) prendre($("ee_id").value.trim()); };

function traduire() {
  T = TEXTES[langue];
  document.documentElement.lang = langue;
  for (const e of document.querySelectorAll("[data-t]")) e.textContent = T[e.dataset.t];
  for (const e of document.querySelectorAll('.liens a[href^="../"]')) e.href = e.getAttribute("href").replace(/(privacy|terms)\/(fr\/)?$/, "$1/" + (langue === "fr" ? "fr/" : ""));
  $("langue").textContent = langue === "fr" ? "EN" : "FR";
  $("langue").setAttribute("aria-label", langue === "fr" ? "English" : "Français");
  montrerEe();
  montrerZone();
  if (fini) afficher(false);
}
$("langue").onclick = () => { langue = langue === "fr" ? "en" : "fr"; try { localStorage.setItem("gwp-langue", langue); } catch { /* stockage refusé */ } traduire(); };

traduire();
actualiser().then(async () => {
  const n = location.hash.slice(1); // lien direct vers un bassin déjà calculé
  if (/^[0-9a-f-]{36}$/.test(n)) { const v = await api("bassins/" + n); if (v.etat === "fini") { id = n; fini = v; afficher(true); } }
}).catch((e) => erreur("erreur", e.message));
