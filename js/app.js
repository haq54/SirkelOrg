import { fetchOrgData, cachedData, saveOrgData, login, logout, watchAuth, seedData } from "./db-service.js";
import * as UI from "./ui-render.js";

const $ = id => document.getElementById(id);
const S = { data: null, tab: "struktur", div: "all", open: new Set(), admin: false };

const toast = m => { const t = $("toast"); t.textContent = m; t.classList.remove("hidden"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.add("hidden"), 2500); };
const openSheet = html => { $("sheet").innerHTML = html; $("backdrop").classList.remove("hidden"); $("sheet").classList.remove("translate-y-full"); };
const closeSheet = () => { $("backdrop").classList.add("hidden"); $("sheet").classList.add("translate-y-full"); };

function render() {
  const d = S.data;
  $("lockBtn").textContent = S.admin ? "🔓" : "🔒";
  $("adminBanner").classList.toggle("hidden", !S.admin);
  document.querySelector("#adminBar")?.remove();
  $("metaBtn").classList.toggle("hidden", !(S.admin && d));
  if (!d) { $("content").innerHTML = UI.renderSeed(S.admin); $("seg").innerHTML = $("pills").innerHTML = ""; return; }
  $("orgName").textContent = d.meta.nama; $("orgPeriod").textContent = "Periode " + d.meta.periode;
  $("seg").innerHTML = UI.renderSeg(S.tab);
  $("pills").innerHTML = UI.renderPills(d.divisi, S.div);
  $("content").innerHTML = S.tab === "struktur" ? UI.renderStruktur(d, S.div, S.open, S.admin) : UI.renderProker(d, S.div, S.admin);
  if (S.admin) document.body.insertAdjacentHTML("beforeend", UI.renderAdminBar().replace("<div ", '<div id="adminBar" '));
}

async function load(force = false) {
  try {
    const r = await fetchOrgData(force);
    if (r.data) { S.data = r.data; if (!S.open.size && S.data.divisi[0]) S.open.add([...S.data.divisi].sort((a, b) => a.urutan - b.urutan)[0].id); }
    if (force) toast(r.from === "server" ? "Data diperbarui" : r.from === "empty" ? "Data belum ada" : "Memakai data tersimpan");
  } catch { toast("Gagal terhubung. Periksa koneksi atau firebaseConfig."); }
  render();
}

const uid = p => p + "_" + Math.random().toString(36).slice(2, 8);
const key = { divisi: "divisi", anggota: "anggota", proker: "proker" };
async function commit(msg) {
  try { await saveOrgData(S.data); toast(msg); } catch { toast("Gagal menyimpan. Pastikan sudah masuk."); }
  render();
}

document.addEventListener("click", async e => {
  const el = e.target.closest("[data-act]"); if (!el || el.tagName === "SELECT") return;
  const { act, v, id, t } = el.dataset, d = S.data;
  if (act === "tab") { S.tab = v; render(); }
  else if (act === "div") { S.div = v; render(); }
  else if (act === "acc") { S.open.has(id) ? S.open.delete(id) : S.open.add(id); render(); }
  else if (act === "refresh") load(true);
  else if (act === "close") closeSheet();
  else if (act === "member") openSheet(UI.renderDetail(d.anggota.find(a => a.id === id), d));
  else if (act === "lock") { if (S.admin) { await logout(); toast("Keluar dari Mode Pengurus"); } else openSheet(UI.renderLogin()); }
  else if (act === "seed") { S.data = seedData(); S.open.add("div_bph"); await commit("Data contoh dimuat"); }
  else if (act === "editmeta") openSheet(UI.renderForm("meta", d, d.meta));
  else if (act === "add") { if (t !== "divisi" && !d.divisi.length) toast("Buat divisi terlebih dahulu"); else openSheet(UI.renderForm(t, d)); }
  else if (act === "edit") openSheet(UI.renderForm(t, d, d[key[t]].find(x => x.id === id)));
  else if (act === "del") { S.pending = { t, id }; openSheet(UI.renderConfirm()); }
  else if (act === "delok" && S.pending) {
    const { t, id } = S.pending; S.pending = null; closeSheet();
    d[key[t]] = d[key[t]].filter(x => x.id !== id);
    if (t === "divisi") { d.anggota = d.anggota.filter(a => a.divisiId !== id); d.proker = d.proker.filter(p => p.divisiId !== id); S.div = "all"; }
    if (t === "anggota") d.proker.forEach(p => { if (p.pjId === id) p.pjId = ""; });
    await commit("Terhapus");
  }
});

document.addEventListener("change", async e => {
  if (e.target.dataset.act !== "status") return;
  S.data.proker.find(p => p.id === e.target.dataset.id).status = e.target.value;
  await commit("Status diperbarui");
});

document.addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target, type = form.dataset.form, v = Object.fromEntries(new FormData(form));
  if (type === "login") {
    try { await login(v.email, v.pw); closeSheet(); toast("Mode Pengurus aktif"); }
    catch { $("formErr").textContent = "Email atau kata sandi salah."; }
    return;
  }
  if (type === "meta") { Object.assign(S.data.meta, v); closeSheet(); await commit("Tersimpan"); return; }
  const d = S.data, id = form.dataset.id, list = d[key[type]];
  if (v.urutan !== undefined) v.urutan = Number(v.urutan) || 1;
  if (type === "anggota") v.tupoksi = v.tupoksi.split("\n").map(s => s.trim()).filter(Boolean);
  if (id) Object.assign(list.find(x => x.id === id), v); else list.push({ id: uid(type.slice(0, 3)), ...v });
  closeSheet(); await commit("Tersimpan");
});

watchAuth(u => { S.admin = !!u; render(); });
S.data = cachedData(); render();   // render instan dari cache
load(false);                        // lalu cek cache kedaluwarsa / ambil dari Firestore
