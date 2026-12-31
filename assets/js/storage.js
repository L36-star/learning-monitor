// storage.js: menyimpan dan membaca data harian di Local Storage.

// Nama kunci tempat seluruh data disimpan di browser.
const KEY = "personalDashboard";

// Bentuk data kosong: target jam, dan putaran belajar.
const emptyData = () => ({ target: 8, sessions: [] });

const DataStore = {
  // Data yang sedang dipakai aplikasi (salinan di memori).
  data: emptyData(),

  // Membaca data tersimpan dari Local Storage.
  load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* data rusak atau diblokir */ }
    this.data = { ...emptyData(), ...(saved || {}) };
  },

  // Menulis data ke Local Storage, memberi tahu pengguna jika gagal.
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); }
    catch (e) { alert("Data gagal disimpan di browser ini."); }
  }
};
