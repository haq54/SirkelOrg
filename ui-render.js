// Fungsi murni: data masuk, string HTML keluar.
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const waLink = n => { let d = String(n || "").replace(/\D/g, ""); if (d.startsWith("0")) d = "62" + d.slice(1); return d ? `https://wa.me/${d}` : ""; };
const TONES = ["#C85A32", "#2E6F40", "#D97706", "#8B5E3C", "#6B6257", "#A0522D"];
const avatar = (n, size = "w-11 h-11") => `<div class="${size} rounded-full grid place-items-center text-white font-bold shrink-0" style="background:${TONES[(n || "?").charCodeAt(0) % TONES.length]}">${esc((n || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase())}</div>`;
export const STATUS = { belum: ["Belum Mulai", "bg-stone"], berjalan: ["Berjalan", "bg-amber"], selesai: ["Selesai", "bg-sage"] };
const bySort = (a, b) => (a.urutan || 0) - (b.urutan || 0);

export function renderSeg(tab) {
  const b = (k, t) => `<button data-act="tab" data-v="${k}" class="py-2.5 rounded-full ${tab === k ? "bg-terra text-white" : "text-warm"}">${t}</button>`;
  return b("struktur", "Struktur & Tupoksi") + b("proker", "Program Kerja");
}
export function renderPills(divisi, sel) {
  const p = (id, t) => `<button data-act="div" data-v="${id}" class="shrink-0 px-4 py-2 rounded-full text-sm font-semibold ${sel === id ? "bg-terra text-white" : "bg-sand text-warm"}">${esc(t)}</button>`;
  return p("all", "Semua") + [...divisi].sort(bySort).map(d => p(d.id, d.nama)).join("");
}
const adminBtns = (type, id) => `<span class="flex gap-1"><button data-act="edit" data-t="${type}" data-id="${id}" class="w-10 h-10 rounded-full bg-sand" aria-label="Ubah">✎</button><button data-act="del" data-t="${type}" data-id="${id}" class="w-10 h-10 rounded-full bg-sand text-terra" aria-label="Hapus">🗑</button></span>`;

const memberCard = (a, admin) => `<div class="flex items-center gap-3 bg-white rounded-2xl p-3 shadow-sm">
  <button data-act="member" data-id="${a.id}" class="flex items-center gap-3 flex-1 text-left min-h-[44px]">${avatar(a.nama)}<span class="flex-1 min-w-0"><span class="block font-semibold truncate">${esc(a.nama)}</span><span class="block text-sm text-warm truncate">${esc(a.jabatan)}</span></span><span class="text-warm">›</span></button>${admin ? adminBtns("anggota", a.id) : ""}</div>`;

export function renderStruktur(d, sel, open, admin) {
  const divs = [...d.divisi].sort(bySort), mem = id => d.anggota.filter(a => a.divisiId === id).sort(bySort);
  if (!divs.length) return empty("Belum ada divisi.", admin);
  if (sel !== "all") return mem(sel).map(a => memberCard(a, admin)).join("") || empty("Belum ada anggota di divisi ini.", admin);
  return divs.map(dv => `<div class="bg-sand rounded-3xl overflow-hidden"><div class="flex items-center pr-2">
    <button data-act="acc" data-id="${dv.id}" class="flex-1 flex justify-between items-center px-4 py-4 font-semibold text-left"><span>${esc(dv.nama)} <span class="text-warm font-normal text-sm">(${mem(dv.id).length})</span></span><span>${open.has(dv.id) ? "⌃" : "⌄"}</span></button>${admin ? adminBtns("divisi", dv.id) : ""}</div>
    ${open.has(dv.id) ? `<div class="px-3 pb-3 space-y-2">${mem(dv.id).map(a => memberCard(a, admin)).join("") || '<p class="text-sm text-warm px-2 pb-2">Belum ada anggota.</p>'}</div>` : ""}</div>`).join("");
}
export function renderProker(d, sel, admin) {
  const list = d.proker.filter(p => sel === "all" || p.divisiId === sel);
  if (!list.length) return empty("Belum ada program kerja.", admin);
  return list.map(p => {
    const pj = d.anggota.find(a => a.id === p.pjId), dv = d.divisi.find(x => x.id === p.divisiId), [lbl, bg] = STATUS[p.status] || STATUS.belum;
    return `<div class="bg-white rounded-2xl p-4 shadow-sm space-y-2">
      <div class="flex justify-between gap-2"><h3 class="font-semibold">${esc(p.judul)}</h3><span class="${bg} text-white text-xs font-semibold rounded-full px-3 py-1 h-fit whitespace-nowrap">${lbl}</span></div>
      <p class="text-xs text-warm">${esc(dv?.nama)} · Target ${esc(p.target)}</p>
      ${pj ? `<button data-act="member" data-id="${pj.id}" class="text-sm text-sage font-semibold min-h-[44px]">PJ: ${esc(pj.nama)}</button>` : ""}
      ${p.catatan ? `<p class="text-sm text-warm">${esc(p.catatan)}</p>` : ""}
      ${admin ? `<div class="flex items-center gap-2 pt-1"><select data-act="status" data-id="${p.id}" class="!w-auto flex-1">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${p.status === k ? "selected" : ""}>${v[0]}</option>`).join("")}</select>${adminBtns("proker", p.id)}</div>` : ""}</div>`;
  }).join("");
}
function empty(t, admin) { return `<p class="text-center text-warm py-10">${t}${admin ? " Gunakan tombol + di bawah." : ""}</p>`; }

export function renderAdminBar() {
  const b = (t, l) => `<button data-act="add" data-t="${t}" class="flex-1 bg-terra text-white rounded-full py-3 text-sm font-semibold">${l}</button>`;
  return `<div class="fixed bottom-0 inset-x-0 max-w-md mx-auto z-10 bg-linen/95 p-3 flex gap-2">${b("divisi", "+ Divisi")}${b("anggota", "+ Anggota")}${b("proker", "+ Proker")}</div>`;
}

const close = `<button data-act="close" class="w-full mt-4 bg-sand rounded-full py-3.5 font-semibold">Tutup</button>`;
export function renderDetail(a, d) {
  const dv = d.divisi.find(x => x.id === a.divisiId), pk = d.proker.filter(p => p.pjId === a.id), wa = waLink(a.wa);
  return `<div class="flex items-center gap-3 mb-4">${avatar(a.nama, "w-14 h-14")}<div><h2 class="font-bold text-lg leading-tight">${esc(a.nama)}</h2><p class="text-sm text-warm">${esc(a.jabatan)} · ${esc(dv?.nama)}</p></div></div>
  <h3 class="font-semibold mb-2">Tupoksi</h3><ul class="list-disc pl-5 space-y-1 text-sm text-warm mb-4">${(a.tupoksi || []).map(t => `<li>${esc(t)}</li>`).join("") || "<li>Belum diisi</li>"}</ul>
  ${pk.length ? `<h3 class="font-semibold mb-2">Proker yang dipegang</h3><ul class="space-y-1 text-sm text-warm mb-4">${pk.map(p => `<li>${esc(p.judul)} (${STATUS[p.status]?.[0] || ""})</li>`).join("")}</ul>` : ""}
  ${wa ? `<a href="${wa}" target="_blank" rel="noopener" class="block text-center bg-sage text-white rounded-full py-4 font-bold">Hubungi via WhatsApp</a>` : ""}${close}`;
}
const f = (l, n, v = "", t = "text", ph = "") => `<label class="block text-sm font-semibold mb-3">${l}<input name="${n}" type="${t}" value="${esc(v)}" placeholder="${ph}" class="mt-1 font-normal"></label>`;
const sel = (l, n, opts, v) => `<label class="block text-sm font-semibold mb-3">${l}<select name="${n}" class="mt-1 font-normal">${opts.map(([k, t]) => `<option value="${esc(k)}" ${k === v ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`;
const save = `<button type="submit" class="w-full bg-terra text-white rounded-full py-4 font-bold">Simpan</button>`;

export function renderLogin() {
  return `<h2 class="font-bold text-lg mb-4">Masuk Mode Pengurus</h2><form data-form="login">${f("Email", "email", "", "email")}${f("Kata sandi", "pw", "", "password")}<p id="formErr" class="text-sm text-terra mb-2"></p>${save.replace("Simpan", "Masuk")}</form>${close}`;
}
export function renderForm(type, d, item = {}) {
  if (type === "meta") return `<h2 class="font-bold text-lg mb-4">Ubah Nama & Periode</h2><form data-form="meta">${f("Nama organisasi", "nama", item.nama)}${f("Periode", "periode", item.periode, "text", "2025 - 2027")}${save}</form>${close}`;
  const dOpts = d.divisi.map(x => [x.id, x.nama]);
  let body = "";
  if (type === "divisi") body = f("Nama divisi", "nama", item.nama) + f("Urutan", "urutan", item.urutan ?? d.divisi.length + 1, "number");
  if (type === "anggota") body = f("Nama", "nama", item.nama) + f("Jabatan", "jabatan", item.jabatan) + sel("Divisi", "divisiId", dOpts, item.divisiId) + f("Nomor WhatsApp", "wa", item.wa, "tel", "08123456789") + f("Urutan", "urutan", item.urutan ?? 1, "number")
    + `<label class="block text-sm font-semibold mb-3">Tupoksi (satu poin per baris)<textarea name="tupoksi" rows="4" class="mt-1 font-normal">${esc((item.tupoksi || []).join("\n"))}</textarea></label>`;
  if (type === "proker") body = f("Judul proker", "judul", item.judul) + sel("Divisi", "divisiId", dOpts, item.divisiId) + sel("Penanggung jawab", "pjId", [["", "— Belum ada —"], ...d.anggota.map(a => [a.id, a.nama])], item.pjId)
    + f("Target waktu", "target", item.target, "text", "Agustus 2026") + sel("Status", "status", Object.entries(STATUS).map(([k, v]) => [k, v[0]]), item.status || "belum") + f("Catatan progres", "catatan", item.catatan);
  const title = { divisi: "Divisi", anggota: "Anggota", proker: "Proker" }[type];
  return `<h2 class="font-bold text-lg mb-4">${item.id ? "Ubah" : "Tambah"} ${title}</h2><form data-form="${type}" data-id="${item.id || ""}">${body}${save}</form>${close}`;
}
export const renderSeed = admin => `<div class="text-center py-10"><p class="text-warm mb-4">Data organisasi masih kosong.${admin ? "" : " Masuk Mode Pengurus (ikon gembok) untuk mengisinya."}</p>${admin ? '<button data-act="seed" class="bg-terra text-white rounded-full px-6 py-3 font-semibold">Muat Data Contoh</button>' : ""}</div>`;
export const renderConfirm = () => `<h2 class="font-bold text-lg mb-2">Hapus item ini?</h2><p class="text-sm text-warm mb-4">Tindakan ini tidak bisa dibatalkan.</p><button data-act="delok" class="w-full bg-terra text-white rounded-full py-4 font-bold">Ya, hapus</button><button data-act="close" class="w-full mt-3 bg-sand rounded-full py-3.5 font-semibold">Batal</button>`;
