"use strict";
/* Gestionnaire de sauvegardes - LCDStef (version 1.1.0)
   Fenetre "Charger une partie" : bouton disquette barree, mondes regroupes,
   cases a cocher, confirmation, ouverture automatique dans l'onglet Chargement, suppression via window.electron.deleteSave(id),
   la fonction du jeu lui-meme (gere aussi le cloud). */
const api = sandkit.api;
const COULEURS = { fond: "rgba(13,22,28,0.96)", panneau: "rgba(28,42,52,0.9)", cyan: "#9fd8e8", dore: "#ffd76a", texte: "#f2f6f8", rouge: "#8f1d2c" };
// langue du JEU (api.i18n.getLocale), relue a chaque ouverture : changer la
// langue dans les options du jeu suffit, sans redemarrer. Repli sur la langue
// du systeme si l'API ne repond pas, puis anglais.
// Codes du jeu : fr en de es esMX it ptBR ptPT ru uk pl cs hu tr nl da sv no
// fi ja ko zhCN zhTW (formes "pt-BR", "zh_TW" etc. aussi acceptees).
function langueDepuis(code) {
  const c = String(code || "").toLowerCase().replace(/[-_]/g, "");
  if (c.startsWith("zh")) return /tw|hk|mo|hant/.test(c) ? "zh-TW" : "zh";
  if (c.startsWith("pt")) return c === "ptpt" ? "pt-PT" : "pt";
  if (/^(nb|nn|no)/.test(c)) return "no";
  const base = c.slice(0, 2);
  return TEXTES[base] ? base : "en";
}
let LANGUE = "en";
let T = null;
function majLangue() {
  let code = "";
  try { code = api.i18n.getLocale(); } catch (_) {}
  if (!code) code = navigator.language || "en";
  const nouvelle = langueDepuis(code);
  const change = nouvelle !== LANGUE || !T;
  LANGUE = nouvelle;
  T = TEXTES[LANGUE];
  return change;
}
const TEXTES = {
  fr: { bouton: "Supprimer des sauvegardes", titre: "Supprimer des sauvegardes", aucune: "Aucune sauvegarde trouvée.", saves: "sauvegarde(s)", jeu: "de jeu", tout: "Tout cocher", rien: "Tout décocher", cochees: "sauvegarde(s) cochée(s)", supprimer: "Supprimer la sélection", fermer: "Fermer", mondes: "Mondes", annuler: "Annuler", irreversible: "Cette action est irréversible.", confirmer: "Supprimer définitivement", supprimees: "sauvegarde(s) supprimée(s).", echecs: "Échecs :", reste: "Reste", dansListe: "sauvegarde(s) dans la liste.", chargement: "Chargement des sauvegardes...", erreur: "Erreur : " },
  en: { bouton: "Delete saves", titre: "Delete saves", aucune: "No saves found.", saves: "save(s)", jeu: "played", tout: "Select all", rien: "Select none", cochees: "save(s) selected", supprimer: "Delete selection", fermer: "Close", mondes: "Worlds", annuler: "Cancel", irreversible: "This cannot be undone.", confirmer: "Permanently delete", supprimees: "save(s) deleted.", echecs: "Failures:", reste: "Remaining:", dansListe: "save(s) in the list.", chargement: "Loading saves...", erreur: "Error: " },
  de: { bouton: "Spielstände löschen", titre: "Spielstände löschen", aucune: "Keine Spielstände gefunden.", saves: "Spielstand/Spielstände", jeu: "Spielzeit", tout: "Alle auswählen", rien: "Auswahl aufheben", cochees: "Spielstand/Spielstände ausgewählt", supprimer: "Auswahl löschen", fermer: "Schließen", mondes: "Welten", annuler: "Abbrechen", irreversible: "Dies kann nicht rückgängig gemacht werden.", confirmer: "Endgültig löschen", supprimees: "Spielstand/Spielstände gelöscht.", echecs: "Fehler:", reste: "Übrig:", dansListe: "Spielstand/Spielstände in der Liste.", chargement: "Spielstände werden geladen...", erreur: "Fehler: " },
  "es": {"bouton": "Eliminar partidas", "titre": "Eliminar partidas", "aucune": "No se encontraron partidas.", "saves": "partida(s)", "jeu": "jugado", "tout": "Marcar todo", "rien": "Desmarcar todo", "cochees": "partida(s) marcada(s)", "supprimer": "Eliminar selección", "fermer": "Cerrar", "mondes": "Mundos", "annuler": "Cancelar", "irreversible": "Esta acción no se puede deshacer.", "confirmer": "Eliminar definitivamente", "supprimees": "partida(s) eliminada(s).", "echecs": "Errores:", "reste": "Quedan", "dansListe": "partida(s) en la lista.", "chargement": "Cargando partidas...", "erreur": "Error: "},
  "it": {"bouton": "Elimina salvataggi", "titre": "Elimina salvataggi", "aucune": "Nessun salvataggio trovato.", "saves": "salvataggio/i", "jeu": "di gioco", "tout": "Seleziona tutto", "rien": "Deseleziona tutto", "cochees": "salvataggio/i selezionato/i", "supprimer": "Elimina selezionati", "fermer": "Chiudi", "mondes": "Mondi", "annuler": "Annulla", "irreversible": "Questa azione è irreversibile.", "confirmer": "Elimina definitivamente", "supprimees": "salvataggio/i eliminato/i.", "echecs": "Errori:", "reste": "Restano", "dansListe": "salvataggio/i nell’elenco.", "chargement": "Caricamento salvataggi...", "erreur": "Errore: "},
  "pt": {"bouton": "Excluir jogos salvos", "titre": "Excluir jogos salvos", "aucune": "Nenhum jogo salvo encontrado.", "saves": "jogo(s) salvo(s)", "jeu": "jogado", "tout": "Marcar tudo", "rien": "Desmarcar tudo", "cochees": "jogo(s) marcado(s)", "supprimer": "Excluir seleção", "fermer": "Fechar", "mondes": "Mundos", "annuler": "Cancelar", "irreversible": "Esta ação não pode ser desfeita.", "confirmer": "Excluir permanentemente", "supprimees": "jogo(s) excluído(s).", "echecs": "Falhas:", "reste": "Restam", "dansListe": "jogo(s) na lista.", "chargement": "Carregando jogos salvos...", "erreur": "Erro: "},
  "pt-PT": {"bouton": "Eliminar gravações", "titre": "Eliminar gravações", "aucune": "Nenhuma gravação encontrada.", "saves": "gravação(ões)", "jeu": "jogado", "tout": "Selecionar tudo", "rien": "Anular seleção", "cochees": "gravação(ões) selecionada(s)", "supprimer": "Eliminar seleção", "fermer": "Fechar", "mondes": "Mundos", "annuler": "Cancelar", "irreversible": "Esta ação é irreversível.", "confirmer": "Eliminar definitivamente", "supprimees": "gravação(ões) eliminada(s).", "echecs": "Falhas:", "reste": "Restam", "dansListe": "gravação(ões) na lista.", "chargement": "A carregar gravações...", "erreur": "Erro: "},
  "ru": {"bouton": "Удаление сохранений", "titre": "Удаление сохранений", "aucune": "Сохранения не найдены.", "saves": "сохран.", "jeu": "в игре", "tout": "Выбрать все", "rien": "Снять выбор", "cochees": "сохран. выбрано", "supprimer": "Удалить выбранные", "fermer": "Закрыть", "mondes": "Миры", "annuler": "Отмена", "irreversible": "Это действие необратимо.", "confirmer": "Удалить навсегда", "supprimees": "сохран. удалено.", "echecs": "Ошибки:", "reste": "Осталось", "dansListe": "сохран. в списке.", "chargement": "Загрузка сохранений...", "erreur": "Ошибка: "},
  "uk": {"bouton": "Видалення збережень", "titre": "Видалення збережень", "aucune": "Збережень не знайдено.", "saves": "збереж.", "jeu": "у грі", "tout": "Вибрати все", "rien": "Зняти вибір", "cochees": "збереж. вибрано", "supprimer": "Видалити вибрані", "fermer": "Закрити", "mondes": "Світи", "annuler": "Скасувати", "irreversible": "Цю дію не можна скасувати.", "confirmer": "Видалити назавжди", "supprimees": "збереж. видалено.", "echecs": "Помилки:", "reste": "Залишилося", "dansListe": "збереж. у списку.", "chargement": "Завантаження збережень...", "erreur": "Помилка: "},
  "pl": {"bouton": "Usuwanie zapisów", "titre": "Usuwanie zapisów", "aucune": "Nie znaleziono zapisów.", "saves": "zapis(ów)", "jeu": "gry", "tout": "Zaznacz wszystko", "rien": "Odznacz wszystko", "cochees": "zapis(ów) zaznaczonych", "supprimer": "Usuń zaznaczone", "fermer": "Zamknij", "mondes": "Światy", "annuler": "Anuluj", "irreversible": "Tej operacji nie można cofnąć.", "confirmer": "Usunąć na stałe", "supprimees": "zapis(ów) usuniętych.", "echecs": "Błędy:", "reste": "Pozostało", "dansListe": "zapis(ów) na liście.", "chargement": "Wczytywanie zapisów...", "erreur": "Błąd: "},
  "cs": {"bouton": "Mazání uložených her", "titre": "Mazání uložených her", "aucune": "Nenalezeny žádné uložené hry.", "saves": "ulož. her", "jeu": "ve hře", "tout": "Vybrat vše", "rien": "Zrušit výběr", "cochees": "ulož. her vybráno", "supprimer": "Smazat vybrané", "fermer": "Zavřít", "mondes": "Světy", "annuler": "Zrušit", "irreversible": "Tuto akci nelze vrátit zpět.", "confirmer": "Trvale smazat", "supprimees": "ulož. her smazáno.", "echecs": "Chyby:", "reste": "Zbývá", "dansListe": "ulož. her v seznamu.", "chargement": "Načítání uložených her...", "erreur": "Chyba: "},
  "hu": {"bouton": "Mentések törlése", "titre": "Mentések törlése", "aucune": "Nem található mentés.", "saves": "mentés", "jeu": "játékidő", "tout": "Összes kijelölése", "rien": "Kijelölés törlése", "cochees": "mentés kijelölve", "supprimer": "Kijelöltek törlése", "fermer": "Bezárás", "mondes": "Világok", "annuler": "Mégse", "irreversible": "Ez a művelet nem vonható vissza.", "confirmer": "Végleges törlés", "supprimees": "mentés törölve.", "echecs": "Hibák:", "reste": "Maradt", "dansListe": "mentés a listában.", "chargement": "Mentések betöltése...", "erreur": "Hiba: "},
  "tr": {"bouton": "Kayıtları sil", "titre": "Kayıtları sil", "aucune": "Kayıt bulunamadı.", "saves": "kayıt", "jeu": "oynandı", "tout": "Tümünü seç", "rien": "Seçimi kaldır", "cochees": "kayıt seçildi", "supprimer": "Seçilenleri sil", "fermer": "Kapat", "mondes": "Dünyalar", "annuler": "İptal", "irreversible": "Bu işlem geri alınamaz.", "confirmer": "Kalıcı olarak sil", "supprimees": "kayıt silindi.", "echecs": "Hatalar:", "reste": "Listede", "dansListe": "kayıt kaldı.", "chargement": "Kayıtlar yükleniyor...", "erreur": "Hata: "},
  "nl": {"bouton": "Opgeslagen spellen verwijderen", "titre": "Opgeslagen spellen verwijderen", "aucune": "Geen opgeslagen spellen gevonden.", "saves": "opgeslagen spel(len)", "jeu": "gespeeld", "tout": "Alles selecteren", "rien": "Niets selecteren", "cochees": "opgeslagen spel(len) geselecteerd", "supprimer": "Selectie verwijderen", "fermer": "Sluiten", "mondes": "Werelden", "annuler": "Annuleren", "irreversible": "Dit kan niet ongedaan worden gemaakt.", "confirmer": "Definitief verwijderen", "supprimees": "opgeslagen spel(len) verwijderd.", "echecs": "Mislukt:", "reste": "Resterend:", "dansListe": "opgeslagen spel(len) in de lijst.", "chargement": "Opgeslagen spellen laden...", "erreur": "Fout: "},
  "da": {"bouton": "Slet gemte spil", "titre": "Slet gemte spil", "aucune": "Ingen gemte spil fundet.", "saves": "gemte spil", "jeu": "spillet", "tout": "Vælg alle", "rien": "Fravælg alle", "cochees": "gemte spil valgt", "supprimer": "Slet valgte", "fermer": "Luk", "mondes": "Verdener", "annuler": "Annuller", "irreversible": "Dette kan ikke fortrydes.", "confirmer": "Slet permanent", "supprimees": "gemte spil slettet.", "echecs": "Fejl:", "reste": "Tilbage:", "dansListe": "gemte spil på listen.", "chargement": "Indlæser gemte spil...", "erreur": "Fejl: "},
  "sv": {"bouton": "Ta bort sparfiler", "titre": "Ta bort sparfiler", "aucune": "Inga sparfiler hittades.", "saves": "sparfil(er)", "jeu": "spelat", "tout": "Markera alla", "rien": "Avmarkera alla", "cochees": "sparfil(er) markerade", "supprimer": "Ta bort markerade", "fermer": "Stäng", "mondes": "Världar", "annuler": "Avbryt", "irreversible": "Detta kan inte ångras.", "confirmer": "Ta bort permanent", "supprimees": "sparfil(er) borttagna.", "echecs": "Fel:", "reste": "Kvar:", "dansListe": "sparfil(er) i listan.", "chargement": "Läser in sparfiler...", "erreur": "Fel: "},
  "no": {"bouton": "Slett lagrede spill", "titre": "Slett lagrede spill", "aucune": "Fant ingen lagrede spill.", "saves": "lagrede spill", "jeu": "spilt", "tout": "Velg alle", "rien": "Fjern valg", "cochees": "lagrede spill valgt", "supprimer": "Slett valgte", "fermer": "Lukk", "mondes": "Verdener", "annuler": "Avbryt", "irreversible": "Dette kan ikke angres.", "confirmer": "Slett permanent", "supprimees": "lagrede spill slettet.", "echecs": "Feil:", "reste": "Gjenstår:", "dansListe": "lagrede spill i listen.", "chargement": "Laster lagrede spill...", "erreur": "Feil: "},
  "fi": {"bouton": "Poista tallennukset", "titre": "Poista tallennukset", "aucune": "Tallennuksia ei löytynyt.", "saves": "tallennus(ta)", "jeu": "pelattu", "tout": "Valitse kaikki", "rien": "Poista valinnat", "cochees": "tallennus(ta) valittu", "supprimer": "Poista valitut", "fermer": "Sulje", "mondes": "Maailmat", "annuler": "Peruuta", "irreversible": "Toimintoa ei voi kumota.", "confirmer": "Poistetaanko pysyvästi", "supprimees": "tallennus(ta) poistettu.", "echecs": "Virheet:", "reste": "Jäljellä", "dansListe": "tallennus(ta) luettelossa.", "chargement": "Ladataan tallennuksia...", "erreur": "Virhe: "},
  "ja": {"bouton": "セーブデータの削除", "titre": "セーブデータの削除", "aucune": "セーブデータがありません。", "saves": "件", "jeu": "プレイ", "tout": "すべて選択", "rien": "選択解除", "cochees": "件選択中", "supprimer": "選択したものを削除", "fermer": "閉じる", "mondes": "ワールド", "annuler": "キャンセル", "irreversible": "この操作は元に戻せません。", "confirmer": "完全に削除しますか", "supprimees": "件削除しました。", "echecs": "失敗:", "reste": "残り", "dansListe": "件です。", "chargement": "読み込み中...", "erreur": "エラー: "},
  "ko": {"bouton": "저장 파일 삭제", "titre": "저장 파일 삭제", "aucune": "저장 파일이 없습니다.", "saves": "개", "jeu": "플레이", "tout": "모두 선택", "rien": "선택 해제", "cochees": "개 선택됨", "supprimer": "선택 항목 삭제", "fermer": "닫기", "mondes": "월드", "annuler": "취소", "irreversible": "이 작업은 되돌릴 수 없습니다.", "confirmer": "영구 삭제", "supprimees": "개 삭제됨.", "echecs": "실패:", "reste": "남은 파일:", "dansListe": "개", "chargement": "저장 파일 불러오는 중...", "erreur": "오류: "},
  "zh": {"bouton": "删除存档", "titre": "删除存档", "aucune": "未找到存档。", "saves": "个存档", "jeu": "游戏时长", "tout": "全选", "rien": "取消全选", "cochees": "个存档已选中", "supprimer": "删除所选", "fermer": "关闭", "mondes": "世界", "annuler": "取消", "irreversible": "此操作无法撤销。", "confirmer": "永久删除", "supprimees": "个存档已删除。", "echecs": "失败：", "reste": "剩余", "dansListe": "个存档。", "chargement": "正在加载存档...", "erreur": "错误："},
  "zh-TW": {"bouton": "刪除存檔", "titre": "刪除存檔", "aucune": "找不到存檔。", "saves": "個存檔", "jeu": "遊戲時間", "tout": "全選", "rien": "取消全選", "cochees": "個存檔已選取", "supprimer": "刪除所選", "fermer": "關閉", "mondes": "世界", "annuler": "取消", "irreversible": "此操作無法復原。", "confirmer": "永久刪除", "supprimees": "個存檔已刪除。", "echecs": "失敗：", "reste": "剩餘", "dansListe": "個存檔。", "chargement": "正在載入存檔...", "erreur": "錯誤："}
};
majLangue();
let sauvegardes = [];
let panneau = null;
const choisis = new Set(); // sauvegardes cochees, tous mondes confondus
let mondeActif = null;
let dernierClic = { cle: null, t: 0 };

function sceneMenu() { try { return api.scene.getActive() === 1; } catch (_) { return false; } }
function fmtDate(ts) { const d = new Date(ts); return isNaN(d) ? "" : d.toLocaleDateString(LANGUE) + " " + d.toLocaleTimeString(LANGUE, { hour: "2-digit", minute: "2-digit" }); }
function fmtDuree(ms) { const m = Math.floor((ms || 0) / 60000); return m >= 60 ? Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") : m + " min"; }
function el(tag, style, texte) { const e = document.createElement(tag); if (style) e.style.cssText = style; if (texte != null) e.textContent = texte; return e; }
const STYLE = `
#gs-panneau{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;width:min(760px,94vw);height:min(520px,88vh);display:flex;flex-direction:column;background:#09090c;color:#f2f6f8;border:1px solid #4a4a52;border-radius:8px;box-shadow:0 0 0 100vmax rgba(0,0,0,.45),0 16px 50px rgba(0,0,0,.7);font-size:13px;overflow:hidden}
#gs-panneau *{box-sizing:border-box}
#gs-panneau .gs-tete{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;border-bottom:1px solid #222228}
#gs-panneau .gs-titre{font-size:18px;font-weight:bold}
#gs-panneau .gs-corps{flex:1;min-height:0;display:flex}
#gs-panneau .gs-col{display:flex;flex-direction:column;min-height:0;min-width:0}
#gs-panneau .gs-gauche{width:30%;border-right:1px solid #222228}
#gs-panneau .gs-droite{flex:1}
#gs-panneau .gs-barre{display:flex;align-items:center;gap:10px;height:42px;flex:none;padding:0 14px;border-bottom:1px solid #222228;font-weight:bold}
#gs-panneau .gs-liste{flex:1;overflow:auto;padding:10px;scrollbar-color:#3a3a42 transparent}
#gs-panneau button.gs-monde,#gs-panneau .gs-carte{display:flex;width:100%;gap:12px;margin-bottom:8px;padding:11px 12px;border:1px solid #26262d;border-radius:8px;text-align:left;cursor:pointer}
#gs-panneau button.gs-monde{flex-direction:column;gap:4px;user-select:none}
#gs-panneau button.gs-monde.gs-actif{border-color:#e8c31a;background:#141418}
#gs-panneau .gs-carte{align-items:center}
#gs-panneau .gs-carte:hover{background:#111116}
#gs-panneau .gs-carte:has(input:checked){background:#2a1117;border-color:#c0394b}
#gs-panneau .gs-nom{font-weight:bold;font-size:14px}
#gs-panneau .gs-infos{color:#9a9aa4;font-size:12px;margin-top:4px}
#gs-panneau .gs-temps{color:#5fe0a8;font-weight:bold}
#gs-panneau .gs-titre{color:#ffd76a}
#gs-panneau .gs-gauche .gs-barre{color:#fff}
#gs-panneau .gs-monde .gs-nom,#gs-panneau .gs-nom-monde{color:#6fd3ff}
#gs-panneau .gs-monde .gs-infos{color:#ffab5e}
#gs-panneau .gs-carte .gs-nom{color:#ffe38a}
#gs-panneau .gs-date{color:#8fb0ff}
#gs-panneau .gs-age{color:#ff9ed0}
#gs-panneau .gs-marque{color:#ff6b7a}
#gs-panneau .gs-age{margin-left:auto;color:#9a9aa4;font-size:12px;white-space:nowrap}
#gs-panneau input{width:16px;height:16px;margin:0;flex:none;accent-color:#e8c31a;cursor:pointer}
#gs-panneau .gs-pied{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 20px;border-top:1px solid #222228}
#gs-panneau button{font:inherit;color:#f2f6f8;background:transparent;border:1px solid #45454e;border-radius:6px;padding:7px 14px;cursor:pointer}
#gs-panneau button:hover:not(:disabled){border-color:#e8c31a}
#gs-panneau button:disabled{opacity:.4;cursor:default}
#gs-panneau button.gs-danger{background:#8f1d2c;border-color:#c0394b;font-weight:bold}
#gs-panneau button.gs-croix{border:none;font-size:34px;line-height:1;padding:2px 10px;color:#9a9aa4}
#gs-panneau .gs-compteur{margin-left:auto;color:#e8c31a}
#gs-panneau .gs-statut{color:#9fd8e8;font-size:12px;padding:0 20px 10px;white-space:pre-wrap}
#gs-panneau .gs-statut:empty{display:none}
#gs-panneau .gs-voile{position:absolute;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;padding:20px}
#gs-panneau .gs-boite{width:min(460px,100%);max-height:100%;display:flex;flex-direction:column;gap:12px;background:#121216;border:1px solid #c0394b;border-radius:8px;padding:18px}
#gs-panneau .gs-noms{overflow:auto;min-height:40px;color:#c8c8d0;white-space:pre-wrap}
#gs-panneau .gs-actions{display:flex;justify-content:flex-end;gap:8px}
`;
function bouton(texte, action, classe) { const b = el("button", null, texte); if (classe) b.className = classe; b.onclick = action; return b; }
function div(classe, texte) { const d = el("div", null, texte); d.className = classe; return d; }
function fermerPanneau() { if (panneau) { panneau.remove(); panneau = null; } }

async function charger() {
  sauvegardes = await window.electron.getSaveFiles();
  if (!Array.isArray(sauvegardes)) sauvegardes = [];
  sauvegardes.sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
}
function fmtAge(ts) {
  const min = Math.round((new Date(ts) - Date.now()) / 60000);
  if (isNaN(min)) return "";
  const f = new Intl.RelativeTimeFormat(LANGUE, { style: "short" });
  return Math.abs(min) < 60 ? f.format(min, "minute") : Math.abs(min) < 1440 ? f.format(Math.round(min / 60), "hour") : f.format(Math.round(min / 1440), "day");
}
function grouper() {
  const mondes = new Map();
  for (const s of sauvegardes) {
    const cle = s.worldId || s.id;
    if (!mondes.has(cle)) mondes.set(cle, { cle, nom: s.worldName || cle, saves: [] });
    mondes.get(cle).saves.push(s);
  }
  return mondes;
}
function cocher(saves, etat) { for (const s of saves) etat ? choisis.add(s.id) : choisis.delete(s.id); dessiner(); }
function entetePanneau() {
  const tete = div("gs-tete"), textes = div("");
  textes.append(div("gs-titre", T.titre));
  const croix = bouton("×", fermerPanneau, "gs-croix"); croix.title = T.fermer;
  tete.append(textes, croix);
  return tete;
}
function dessiner() {
  const defilement = Array.from(panneau.querySelectorAll(".gs-liste"), l => l.scrollTop);
  const memeMonde = panneau.dataset.monde;
  panneau.innerHTML = "";
  const mondes = grouper();
  if (!mondes.has(mondeActif)) mondeActif = mondes.keys().next().value ?? null;
  const monde = mondes.get(mondeActif);
  const corps = div("gs-corps"), gauche = div("gs-col gs-gauche"), droite = div("gs-col gs-droite");
  const listeMondes = div("gs-liste"), listeSaves = div("gs-liste"), barre = div("gs-barre");
  gauche.append(div("gs-barre", T.mondes), listeMondes);
  droite.append(barre, listeSaves);
  for (const m of mondes.values()) {
    const n = m.saves.filter(s => choisis.has(s.id)).length;
    const b = bouton("", () => {
      mondeActif = m.cle;
      const double = dernierClic.cle === m.cle && Date.now() - dernierClic.t < 400;
      dernierClic = { cle: double ? null : m.cle, t: Date.now() };
      if (double) cocher(m.saves, !m.saves.every(s => choisis.has(s.id))); else dessiner();
    }, "gs-monde" + (m.cle === mondeActif ? " gs-actif" : ""));
    const infos = div("gs-infos", m.saves.length + " " + T.saves);
    if (n) { const marque = el("span", null, "  ·  " + n + " ✕"); marque.className = "gs-marque"; infos.append(marque); }
    b.append(div("gs-nom", m.nom), infos);
    listeMondes.append(b);
  }
  if (monde) {
    const nomMonde = el("span", null, monde.nom); nomMonde.className = "gs-nom-monde";
    barre.append(nomMonde);
    for (const s of monde.saves) {
      const carte = el("label"); carte.className = "gs-carte"; carte.title = s.id;
      const c = el("input"); c.type = "checkbox"; c.checked = choisis.has(s.id); c.onchange = () => cocher([s], c.checked);
      const texte = div("");
      const infos = div("gs-infos");
      const date = el("span", null, fmtDate(s.timestamp)); date.className = "gs-date";
      const temps = el("span", null, "⏱ " + fmtDuree(s.playTime ?? s.playtime) + " " + T.jeu); temps.className = "gs-temps";
      infos.append(date, "  ·  ", temps);
      texte.append(div("gs-nom", s.name || s.id), infos);
      const age = el("span", null, fmtAge(s.timestamp)); age.className = "gs-age";
      carte.append(c, texte, age);
      listeSaves.append(carte);
    }
  } else listeSaves.append(div("", T.aucune));
  corps.append(gauche, droite);
  const pied = div("gs-pied");
  const compteur = el("span", null, choisis.size + " " + T.cochees); compteur.id = "gs-compteur"; compteur.className = "gs-compteur";
  const supprimer = bouton(T.supprimer, confirmer, "gs-danger"); supprimer.id = "gs-supprimer"; supprimer.disabled = !choisis.size;
  pied.append(bouton(T.tout, () => cocher(sauvegardes, true)), bouton(T.rien, () => cocher(sauvegardes, false)), compteur, supprimer);
  const statut = div("gs-statut"); statut.id = "gs-statut";
  panneau.append(entetePanneau(), corps, statut, pied);
  listeMondes.scrollTop = defilement[0] || 0;
  if (memeMonde === String(mondeActif)) listeSaves.scrollTop = defilement[1] || 0;
  panneau.dataset.monde = String(mondeActif);
}
// confirmation affichee dans le menu (Annuler est selectionne par defaut)
function demander(titre, noms) {
  return new Promise(resoudre => {
    const voile = div("gs-voile"), boite = div("gs-boite"), actions = div("gs-actions");
    const repondre = (oui) => { voile.remove(); resoudre(oui); };
    const annuler = bouton(T.annuler, () => repondre(false));
    actions.append(annuler, bouton(T.supprimer, () => repondre(true), "gs-danger"));
    boite.append(div("gs-titre", titre), div("", T.irreversible), div("gs-noms", noms.join("\n")), actions);
    voile.append(boite); panneau.append(voile); annuler.focus();
  });
}
async function confirmer() {
  const ids = Array.from(choisis);
  if (!ids.length) return;
  const noms = sauvegardes.filter(s => ids.includes(s.id)).map(s => "• " + (s.name || s.id) + " (" + fmtDate(s.timestamp) + ")");
  if (!(await demander(T.confirmer + " " + ids.length + " " + T.saves + (LANGUE === "fr" ? " ?" : /^(ja|zh)/.test(LANGUE) ? "？" : "?"), noms))) return;
  panneau.querySelectorAll("button:not(.gs-croix), input").forEach(e => { e.disabled = true; });
  let ok = 0; const echecs = [];
  for (const id of ids) {
    try { await window.electron.deleteSave(id); ok++; }
    catch (e) { echecs.push(id + " : " + e.message); }
  }
  await charger();
  choisis.clear();
  if (!panneau) return;
  dessiner();
  panneau.querySelector("#gs-statut").textContent =
    ok + " " + T.supprimees + (echecs.length ? "\n" + T.echecs + "\n" + echecs.join("\n") : "") +
    "\n" + T.reste + " " + sauvegardes.length + " " + T.dansListe;
}
async function ouvrir() {
  majLangue();
  if (panneau) { fermerPanneau(); return; }
  choisis.clear(); mondeActif = null;
  panneau = el("div"); panneau.id = "gs-panneau";
  // meme police que la fenetre du jeu
  const fenetre = fenetreChargement();
  if (fenetre) panneau.style.fontFamily = getComputedStyle(fenetre).fontFamily;
  isoler(panneau);
  document.body.appendChild(panneau);
  panneau.append(entetePanneau(), div("gs-liste", T.chargement));
  try { await charger(); if (panneau) dessiner(); }
  catch (e) { if (panneau) panneau.querySelector(".gs-liste").textContent = T.erreur + e.message; }
}
document.head.appendChild(el("style", null, STYLE));
const ICONE = '<svg viewBox="0 0 48 40" style="height:92%;display:block;margin:auto;filter:drop-shadow(0 2px 2px rgba(0,0,0,.6))" aria-hidden="true">' +
  '<path d="M7 2h25l8 8v24a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3z" fill="#2f8cff" stroke="#bfe0ff" stroke-width="1.5"/>' +
  '<path d="M11 2.8h19v11a1.5 1.5 0 0 1-1.500 1.500h-16a1.500 1.500 0 0 1-1.500-1.500z" fill="#e8eef5"/>' +
  '<rect x="22.500" y="4.500" width="4.500" height="8.500" rx="1" fill="#1d4f99"/>' +
  '<rect x="10" y="21" width="24" height="15.500" rx="1.500" fill="#fff6d8"/>' +
  '<path d="M13.500 26h17M13.500 31h11" stroke="#c9a227" stroke-width="2" stroke-linecap="round"/>' +
  '<circle cx="35" cy="28" r="11" fill="#ff2d43" stroke="#ffffff" stroke-width="2"/>' +
  '<path d="M30.500 23.500l9 9M39.500 23.500l-9 9" stroke="#ffffff" stroke-width="3.500" stroke-linecap="round"/></svg>';

// les clics sur nos elements ne doivent pas atteindre le jeu (il pourrait fermer sa fenetre)
function isoler(e) { for (const t of ["pointerdown", "mousedown", "mouseup", "click"]) e.addEventListener(t, ev => ev.stopPropagation()); }

/* La fenetre "Charger une partie" est reconnue a son lien "Importer un .save". */
function fenetreChargement() {
  const marcheur = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) {
    if (!/\.save\b/i.test(n.nodeValue)) continue;
    let e = n.parentElement;
    if ((panneau && panneau.contains(e)) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    // on remonte jusqu'au premier cadre assez grand pour etre la fenetre
    while (e && e !== document.body) {
      const r = e.getBoundingClientRect();
      if (r.height > window.innerHeight * 0.3 && r.width > window.innerWidth * 0.25) return e;
      e = e.parentElement;
    }
  }
  return null;
}
function creerBouton() {
  majLangue();
  const bouton = el("button", "position:fixed;z-index:999998;display:none;padding:0;background:linear-gradient(#2a2a34,#121218);border:2px solid #e8c31a;border-radius:8px;cursor:pointer;box-shadow:0 0 10px rgba(232,195,26,.35)");
  bouton.id = "gs-bouton";
  bouton.innerHTML = ICONE;
  bouton.title = T.bouton;
  bouton.setAttribute("aria-label", T.bouton);
  bouton.onclick = () => { ouvrir(); };
  bouton.onmouseenter = () => { bouton.style.filter = "brightness(1.35)"; };
  bouton.onmouseleave = () => { bouton.style.filter = ""; };
  isoler(bouton);
  document.body.appendChild(bouton);
  return bouton;
}
/* Fermeture : on retire le bouton et le panneau des que la fenetre commence a disparaitre. */
let suivie = null, opaciteMax = 0, bloqueJusqua = 0;
function opacite(e) {
  let o = 1;
  for (; e; e = e.parentElement) {
    const s = getComputedStyle(e);
    if (s.display === "none" || s.visibility === "hidden") return 0;
    o *= parseFloat(s.opacity);
  }
  return o;
}
function enFermeture(f) {
  if (f !== suivie) { suivie = f; opaciteMax = 0; }
  if (!f.isConnected) return true;
  const o = opacite(f);
  opaciteMax = Math.max(opaciteMax, o);
  return o === 0 || o < opaciteMax - 0.02 || getComputedStyle(f).pointerEvents === "none";
}
function retirer() {
  const b = document.getElementById("gs-bouton");
  if (b) b.remove();
  fermerPanneau();
}
function suivre() {
  if (document.getElementById("gs-bouton") && suivie && (!sceneMenu() || enFermeture(suivie))) retirer();
  requestAnimationFrame(suivre);
}
// clic sur le bouton "Fermer" du jeu, ou touche Echap : retrait sans attendre
function anticiper() { bloqueJusqua = Date.now() + 400; retirer(); }
document.addEventListener("click", ev => {
  const b = ev.target.closest && ev.target.closest("button, [role=button]");
  if (b && suivie && suivie.contains(b) && /^(atrás|back|bezárás|cerrar|chiudi|close|fechar|fermer|geri|indietro|kapat|luk|lukk|powrót|retour|schliessen|schließen|sluiten|stäng|sulje|takaisin|terug|tilbage|tilbake|tillbaka|vissza|voltar|volver|wstecz|x|zamknij|zavřít|zpět|zurück|×|закрити|закрыть|назад|✕|关闭|戻る|返回|閉じる|關閉|닫기|뒤로)$/i.test(b.textContent.trim())) anticiper();
}, true);
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && document.getElementById("gs-bouton")) anticiper(); }, true);
function surveiller() {
  if (Date.now() < bloqueJusqua) return;
  if (majLangue()) {
    const b = document.getElementById("gs-bouton");
    if (b) { b.title = T.bouton; b.setAttribute("aria-label", T.bouton); }
    if (panneau && !panneau.querySelector(".gs-voile") && panneau.querySelector(".gs-corps")) dessiner();
  }
  let fenetre = sceneMenu() ? fenetreChargement() : null;
  if (fenetre && enFermeture(fenetre)) fenetre = null;
  const bouton = document.getElementById("gs-bouton") || (fenetre ? creerBouton() : null);
  if (fenetre) {
    // place relative a la fenetre : en bas a gauche, sous la liste des mondes
    const r = fenetre.getBoundingClientRect();
    bouton.style.left = (r.left + r.width * 0.029) + "px";
    bouton.style.top = (r.top + r.height * 0.882) + "px";
    bouton.style.width = (r.width * 0.22) + "px";
    bouton.style.height = (r.height * 0.092) + "px";
    bouton.style.display = "block";
  } else {
    if (bouton) bouton.remove();
    if (panneau) { panneau.remove(); panneau = null; }
  }
}
surveiller();
setInterval(surveiller, 200);
requestAnimationFrame(suivre);
try { console.log("[Gestionnaire sauvegardes] charge, scene " + api.scene.getActive()); } catch (_) {}
