"use strict";
/* Gestionnaire de sauvegardes - LCDStef (version 1.0.0)
   Menu principal : bouton "Sauvegardes en lot", mondes regroupes,
   cases a cocher, confirmation, suppression via window.electron.deleteSave(id),
   la fonction du jeu lui-meme (gere aussi le cloud). */
const api = sandkit.api;
const COULEURS = { fond: "rgba(13,22,28,0.96)", panneau: "rgba(28,42,52,0.9)", cyan: "#9fd8e8", dore: "#ffd76a", texte: "#f2f6f8", rouge: "#8f1d2c" };
const LANGUE = (navigator.language || "en").slice(0, 2);
const TEXTES = {
  fr: { bouton: "🗑 Supprimer des sauvegardes", titre: "Supprimer des sauvegardes", sous: "Cochez une sauvegarde, plusieurs, un monde entier ou plusieurs mondes, puis supprimez en une fois. Glissez le bouton du menu pour le déplacer, tirez son coin doré pour le redimensionner, double-clic pour le remettre en place. - LCDStef", aucune: "Aucune sauvegarde trouvée.", saves: "sauvegarde(s)", jeu: "de jeu", tout: "Tout cocher", rien: "Tout décocher", cochees: "sauvegarde(s) cochée(s)", supprimer: "Supprimer la sélection", fermer: "Fermer", confirmer: "Supprimer définitivement", supprimees: "sauvegarde(s) supprimée(s).", echecs: "Échecs :", reste: "Reste", dansListe: "sauvegarde(s) dans la liste.", chargement: "Chargement des sauvegardes...", erreur: "Erreur : " },
  en: { bouton: "🗑 Delete saves", titre: "Delete saves", sous: "Tick one save, several, a whole world or several worlds, then delete them all at once. Drag the menu button to move it, pull its golden corner to resize it, double-click to reset it. - LCDStef", aucune: "No saves found.", saves: "save(s)", jeu: "played", tout: "Select all", rien: "Select none", cochees: "save(s) selected", supprimer: "Delete selection", fermer: "Close", confirmer: "Permanently delete", supprimees: "save(s) deleted.", echecs: "Failures:", reste: "Remaining:", dansListe: "save(s) in the list.", chargement: "Loading saves...", erreur: "Error: " },
  de: { bouton: "🗑 Spielstände löschen", titre: "Spielstände löschen", sous: "Einen Spielstand, mehrere, eine ganze Welt oder mehrere Welten ankreuzen und alles auf einmal löschen. Menüknopf ziehen zum Verschieben, goldene Ecke ziehen zum Ändern der Größe, Doppelklick zum Zurücksetzen. - LCDStef", aucune: "Keine Spielstände gefunden.", saves: "Spielstand/Spielstände", jeu: "Spielzeit", tout: "Alle auswählen", rien: "Auswahl aufheben", cochees: "Spielstand/Spielstände ausgewählt", supprimer: "Auswahl löschen", fermer: "Schließen", confirmer: "Endgültig löschen:", supprimees: "Spielstand/Spielstände gelöscht.", echecs: "Fehler:", reste: "Übrig:", dansListe: "Spielstand/Spielstände in der Liste.", chargement: "Spielstände werden geladen...", erreur: "Fehler: " }
};
const T = TEXTES[LANGUE] || TEXTES.en;
let sauvegardes = [];
let panneau = null;

function sceneMenu() { try { return api.scene.getActive() === 1; } catch (_) { return false; } }
function fmtDate(ts) { const d = new Date(ts); return isNaN(d) ? "" : d.toLocaleDateString() + " " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }); }
function fmtDuree(ms) { const m = Math.floor((ms || 0) / 60000); return m >= 60 ? Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") : m + " min"; }
function el(tag, style, texte) { const e = document.createElement(tag); if (style) e.style.cssText = style; if (texte != null) e.textContent = texte; return e; }
const styleBouton = "background:" + COULEURS.panneau + ";color:" + COULEURS.texte + ";border:1px solid rgba(255,255,255,0.25);border-radius:6px;padding:6px 12px;cursor:pointer;font:13px sans-serif";

async function charger() {
  sauvegardes = await window.electron.getSaveFiles();
  if (!Array.isArray(sauvegardes)) sauvegardes = [];
  sauvegardes.sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
}
function selection() { return Array.from(panneau.querySelectorAll("input[data-save]:checked")).map(c => c.dataset.save); }
function majCompteur() {
  const n = selection().length;
  panneau.querySelector("#gs-compteur").textContent = n + " " + T.cochees;
  panneau.querySelector("#gs-supprimer").disabled = n === 0;
  panneau.querySelector("#gs-supprimer").style.opacity = n === 0 ? "0.5" : "1";
}
function dessiner() {
  panneau.innerHTML = "";
  const titre = el("div", "color:#ffffff;font:bold 20px sans-serif;margin-bottom:4px", T.titre);
  const sous = el("div", "color:#b8c8d0;font:12px sans-serif;margin-bottom:10px", T.sous);
  panneau.append(titre, sous);
  const mondes = new Map();
  for (const s of sauvegardes) {
    const cle = s.worldId || s.id;
    if (!mondes.has(cle)) mondes.set(cle, { nom: s.worldName || cle, saves: [] });
    mondes.get(cle).saves.push(s);
  }
  if (mondes.size === 0) panneau.append(el("div", "color:" + COULEURS.texte + ";font:13px sans-serif", T.aucune));
  for (const monde of mondes.values()) {
    const bloc = el("div", "border:1px solid rgba(255,255,255,0.18);border-radius:8px;padding:8px 10px;margin-bottom:8px;background:rgba(255,255,255,0.04)");
    const entete = el("label", "color:#ffffff;font:bold 14px sans-serif;cursor:pointer;display:block;margin-bottom:6px");
    const caseMonde = el("input"); caseMonde.type = "checkbox";
    caseMonde.onchange = () => { bloc.querySelectorAll("input[data-save]").forEach(c => { c.checked = caseMonde.checked; }); majCompteur(); };
    entete.append(caseMonde, document.createTextNode(" " + monde.nom + " - " + monde.saves.length + " " + T.saves));
    bloc.append(entete);
    for (const s of monde.saves) {
      const ligne = el("label", "color:" + COULEURS.texte + ";font:13px sans-serif;cursor:pointer;display:block;padding:2px 0 2px 22px");
      const c = el("input"); c.type = "checkbox"; c.dataset.save = s.id; c.onchange = majCompteur;
      ligne.append(c, document.createTextNode(" " + (s.name || s.id) + " - " + fmtDate(s.timestamp) + " - " + fmtDuree(s.playTime ?? s.playtime ) + " " + T.jeu));
      ligne.title = s.id;
      bloc.append(ligne);
    }
    panneau.append(bloc);
  }
  const barre = el("div", "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap");
  const tout = el("button", styleBouton, T.tout);
  tout.onclick = () => { panneau.querySelectorAll("input[type=checkbox]").forEach(c => { c.checked = true; }); majCompteur(); };
  const rien = el("button", styleBouton, T.rien);
  rien.onclick = () => { panneau.querySelectorAll("input[type=checkbox]").forEach(c => { c.checked = false; }); majCompteur(); };
  const compteur = el("span", "color:" + COULEURS.texte + ";font:13px sans-serif"); compteur.id = "gs-compteur";
  const supprimer = el("button", styleBouton + ";background:" + COULEURS.rouge + ";border-color:" + COULEURS.dore + ";font-weight:bold", T.supprimer);
  supprimer.id = "gs-supprimer"; supprimer.onclick = confirmer;
  const fermer = el("button", styleBouton, T.fermer);
  fermer.onclick = () => { panneau.remove(); panneau = null; };
  barre.append(tout, rien, compteur, supprimer, fermer);
  panneau.append(barre);
  const statut = el("div", "color:" + COULEURS.cyan + ";font:12px sans-serif;margin-top:8px;white-space:pre-wrap"); statut.id = "gs-statut";
  panneau.append(statut);
  majCompteur();
}
async function confirmer() {
  const ids = selection();
  if (!ids.length) return;
  const noms = sauvegardes.filter(s => ids.includes(s.id)).map(s => "- " + (s.name || s.id) + " (" + fmtDate(s.timestamp) + ")");
  if (!window.confirm(T.confirmer + " " + ids.length + " " + T.saves + " ?\n\n" + noms.join("\n"))) return;
  const statut = panneau.querySelector("#gs-statut");
  let ok = 0; const echecs = [];
  for (const id of ids) {
    try { await window.electron.deleteSave(id); ok++; }
    catch (e) { echecs.push(id + " : " + e.message); }
  }
  await charger();
  dessiner();
  panneau.querySelector("#gs-statut").textContent =
    ok + " " + T.supprimees + (echecs.length ? "\n" + T.echecs + "\n" + echecs.join("\n") : "") +
    "\n" + T.reste + " " + sauvegardes.length + " " + T.dansListe;
}
async function ouvrir() {
  if (panneau) { panneau.remove(); panneau = null; return; }
  panneau = el("div", "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;width:min(760px,94vw);max-height:88vh;overflow:auto;background:" + COULEURS.fond + ";border:1px solid rgba(255,255,255,0.22);border-radius:10px;padding:18px;box-shadow:0 8px 40px rgba(0,0,0,0.65)");
  document.body.appendChild(panneau);
  panneau.append(el("div", "color:" + COULEURS.texte + ";font:14px sans-serif", T.chargement));
  try { await charger(); dessiner(); }
  catch (e) { panneau.innerHTML = ""; panneau.append(el("div", "color:#ff9aa5;font:14px sans-serif", T.erreur + e.message)); }
}
const DEBUT = Date.now();
function menuDessine() {
  try {
    const canvas = Array.from(document.querySelectorAll("canvas")).sort((a, b) => b.width * b.height - a.width * a.height)[0];
    if (!canvas || !canvas.width) return false;
    const c = document.createElement("canvas"); c.width = 8; c.height = 8;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(canvas, canvas.width * 0.30, canvas.height * 0.45, canvas.width * 0.05, canvas.height * 0.03, 0, 0, 8, 8);
    const d = ctx.getImageData(0, 0, 8, 8).data;
    let sombres = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i] < 70 && d[i + 1] < 90 && d[i + 2] < 110) sombres++;
    ctx.drawImage(canvas, canvas.width * 0.05, canvas.height * 0.08, canvas.width * 0.05, canvas.height * 0.05, 0, 0, 8, 8);
    const ciel = ctx.getImageData(0, 0, 8, 8).data;
    let bleus = 0;
    for (let i = 0; i < ciel.length; i += 4) if (ciel[i + 2] > 150 && ciel[i] < 120) bleus++;
    return sombres > 40 && bleus > 40;
  } catch (_) { return Date.now() - DEBUT > 12000; }
}
function fenetreJeuOuverte() {
  try {
    const f = sandkit.engine.state.session.windows || {};
    return ["loader", "modsScreen", "options", "customMapsScreen"].some(nom => f[nom] && f[nom].open);
  } catch (_) { return false; }
}
function boutonMenu() {
  const existant = document.getElementById("gs-colonne");
  if (!sceneMenu() || fenetreJeuOuverte()) { if (existant) existant.remove(); return; }
  if (existant) return;
  if (!menuDessine() && Date.now() - DEBUT < 10000) return;
  let pos = { left: 25, top: 74.5, width: 17.7, height: 5.4 };
  try { const sauve = JSON.parse(localStorage.getItem("gs-bouton") || "null"); if (sauve) pos = sauve; } catch (_) {}
  const colonne = el("div", "position:fixed;z-index:999998;left:" + pos.left + "%;top:" + pos.top + "%;width:" + pos.width + "%;height:" + pos.height + "vh");
  colonne.id = "gs-colonne";
  const bouton = el("button", "width:100%;height:100%;background:#4a1620;color:#ffffff;border:2px solid #d4a017;border-radius:6px;cursor:move;font:20px sans-serif;text-align:left;padding:0 16px;box-shadow:0 2px 8px rgba(0,0,0,0.35);white-space:nowrap;overflow:hidden", T.bouton);
  const poignee = el("div", "position:absolute;right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;color:#d4a017;font:14px sans-serif;text-align:center;line-height:18px", "◢");
  colonne.append(bouton, poignee);
  const sauver = () => { try { localStorage.setItem("gs-bouton", JSON.stringify(pos)); } catch (_) {} };
  const appliquer = () => { colonne.style.left = pos.left + "%"; colonne.style.top = pos.top + "%"; colonne.style.width = pos.width + "%"; colonne.style.height = pos.height + "vh"; };
  let deplace = false;
  bouton.addEventListener("mousedown", (e) => {
    const x0 = e.clientX, y0 = e.clientY, l0 = pos.left, t0 = pos.top; deplace = false;
    const bouger = (ev) => {
      const dx = (ev.clientX - x0) / window.innerWidth * 100, dy = (ev.clientY - y0) / window.innerHeight * 100;
      if (Math.abs(dx) + Math.abs(dy) > 0.4) deplace = true;
      pos.left = Math.min(95, Math.max(0, l0 + dx)); pos.top = Math.min(95, Math.max(0, t0 + dy)); appliquer();
    };
    const lacher = () => { document.removeEventListener("mousemove", bouger); document.removeEventListener("mouseup", lacher); if (deplace) sauver(); };
    document.addEventListener("mousemove", bouger); document.addEventListener("mouseup", lacher);
  });
  bouton.onclick = () => { if (!deplace) ouvrir(); deplace = false; };
  bouton.ondblclick = () => { pos = { left: 25, top: 74.5, width: 17.7, height: 5.4 }; appliquer(); sauver(); };
  poignee.addEventListener("mousedown", (e) => {
    e.preventDefault(); e.stopPropagation();
    const x0 = e.clientX, y0 = e.clientY, w0 = pos.width, h0 = pos.height;
    const bouger = (ev) => {
      pos.width = Math.min(60, Math.max(8, w0 + (ev.clientX - x0) / window.innerWidth * 100));
      pos.height = Math.min(20, Math.max(3, h0 + (ev.clientY - y0) / window.innerHeight * 100));
      appliquer();
    };
    const lacher = () => { document.removeEventListener("mousemove", bouger); document.removeEventListener("mouseup", lacher); sauver(); };
    document.addEventListener("mousemove", bouger); document.addEventListener("mouseup", lacher);
  });
  document.body.appendChild(colonne);
}
boutonMenu();
setInterval(boutonMenu, 500);
try { console.log("[Gestionnaire sauvegardes] charge, scene " + api.scene.getActive()); } catch (_) {}
