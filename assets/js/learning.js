// learning.js: stopwatch dan pencatatan putaran belajar.

const Learning = {
  // start = waktu mulai (0 jika berhenti), acc = waktu yang sudah terkumpul (milidetik).
  timer: { start: 0, acc: 0 },

  // Memulihkan stopwatch supaya tidak hilang saat halaman dimuat ulang.
  restore() {
    try { this.timer = JSON.parse(localStorage.getItem("stopwatch")) || this.timer; } catch (e) {}
  },

  // Menyimpan posisi stopwatch.
  keep() {
    try { localStorage.setItem("stopwatch", JSON.stringify(this.timer)); } catch (e) {}
  },

  // Total waktu berjalan = waktu terkumpul + waktu sejak tombol Play ditekan.
  elapsed() {
    return this.timer.acc + (this.timer.start ? Date.now() - this.timer.start : 0);
  },

  // Tombol Play berfungsi sebagai mulai, jeda, dan lanjut.
  toggle() {
    if (this.timer.start) this.timer = { start: 0, acc: this.elapsed() };
    else this.timer.start = Date.now();
    this.keep();
  },

  // Mengembalikan stopwatch ke nol.
  reset() {
    this.timer = { start: 0, acc: 0 };
    this.keep();
  },

  // Menambahkan satu putaran belajar (durasi disimpan dalam detik).
  add(subject, minutes, date) {
    DataStore.data.sessions.push({ id: "s" + Date.now(), date, subject, seconds: Math.round(minutes * 60) });
    DataStore.save();
  },

  // Menjumlahkan durasi per pelajaran (huruf besar/kecil dianggap sama).
  totals(date) {
    const map = new Map();
    DataStore.data.sessions.filter(s => s.date === date).forEach(s => {
      const key = s.subject.toLowerCase();
      if (!map.has(key)) map.set(key, { name: s.subject, value: 0 });
      map.get(key).value += s.seconds;
    });
    return [...map.values()];
  }
};
