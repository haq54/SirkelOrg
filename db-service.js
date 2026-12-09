import { db, auth } from "./firebase-config.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const REF = () => doc(db, "organisasi", "data_utama");
const KEY = "sirkelorg_cache", TTL = 15 * 60 * 1000;

const readCache = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const writeCache = d => localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: d }));

// Cache dulu; ke Firestore (1 read) hanya jika forceRefresh, cache kosong, atau kedaluwarsa.
export async function fetchOrgData(forceRefresh = false) {
  const c = readCache();
  if (c && !forceRefresh && Date.now() - c.at < TTL) return { data: c.data, from: "cache" };
  try {
    const snap = await getDoc(REF());
    if (snap.exists()) { writeCache(snap.data()); return { data: snap.data(), from: "server" }; }
    return { data: null, from: "empty" };
  } catch (e) {
    if (c) return { data: c.data, from: "cache-offline" };
    throw e;
  }
}
export const cachedData = () => readCache()?.data || null;

export async function saveOrgData(d) {
  d.meta.updatedAt = Date.now();
  await setDoc(REF(), d);
  writeCache(d);
}

export const login = (e, p) => signInWithEmailAndPassword(auth, e, p);
export const logout = () => signOut(auth);
export const watchAuth = cb => onAuthStateChanged(auth, cb);

export const seedData = () => ({
  meta: { nama: "Karang Taruna Tunas Karya", periode: "2025 - 2027", updatedAt: Date.now() },
  divisi: [
    { id: "div_bph", nama: "Pengurus Inti (BPH)", urutan: 1 },
    { id: "div_acara", nama: "Divisi Acara & Kreatif", urutan: 2 },
    { id: "div_humas", nama: "Divisi Humas", urutan: 3 }
  ],
  anggota: [
    { id: "ang_01", divisiId: "div_bph", nama: "Raka Pratama", jabatan: "Ketua Umum", urutan: 1, wa: "081234567890", tupoksi: ["Memimpin koordinasi seluruh divisi", "Menyetujui agenda dan pelaksanaan proker"] },
    { id: "ang_02", divisiId: "div_bph", nama: "Sinta Maharani", jabatan: "Sekretaris", urutan: 2, wa: "081298765432", tupoksi: ["Mengelola surat-menyurat", "Mendokumentasikan arsip organisasi"] },
    { id: "ang_03", divisiId: "div_acara", nama: "Bagas Wicaksono", jabatan: "Koordinator Acara", urutan: 1, wa: "082111222333", tupoksi: ["Menyusun rundown kegiatan", "Mengatur panitia lapangan"] },
    { id: "ang_04", divisiId: "div_humas", nama: "Dewi Lestari", jabatan: "Koordinator Humas", urutan: 1, wa: "085233344455", tupoksi: ["Menjalin relasi dengan warga dan mitra", "Mengelola publikasi kegiatan"] }
  ],
  proker: [
    { id: "prk_01", divisiId: "div_acara", judul: "Bazar UMKM Warga", pjId: "ang_03", target: "Agustus 2026", status: "berjalan", catatan: "Proses pendataan lapak peserta" },
    { id: "prk_02", divisiId: "div_humas", judul: "Sosialisasi Kegiatan ke RT/RW", pjId: "ang_04", target: "Maret 2026", status: "selesai", catatan: "Seluruh RT sudah dikunjungi" },
    { id: "prk_03", divisiId: "div_bph", judul: "Rapat Kerja Tahunan", pjId: "ang_01", target: "Januari 2026", status: "belum", catatan: "" }
  ]
});
