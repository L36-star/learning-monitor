// main.js: menyiapkan aplikasi dan menghubungkan tombol dengan fungsinya.

// Tanggal hari ini menurut jam perangkat, format YYYY-MM-DD.
const today = () => new Date().toLocaleDateString("en-CA");

// Daftar pilihan awal. Ubah isinya di sini sesuai kebutuhan.
const SUBJECTS = ["Coding", "English", "Communication", "Maths"];

// Mengisi pilihan pada select atau datalist.
function fillOptions(id, names) {
  $(id).replaceChildren(...names.map(name => {
    const option = el("option", name);
    option.value = name;
    return option;
  }));
}

// Memperbarui angka stopwatch dan label tombol.
function tick() {
  const s = Math.floor(Learning.elapsed() / 1000);
  $("time").textContent = [s / 3600, (s / 60) % 60, s % 60]
    .map(n => String(Math.floor(n)).padStart(2, "0")).join(":");
  $("play").textContent = Learning.timer.start ? "Jeda" : s ? "Lanjutkan" : "Play";
  $("stop").disabled = !Learning.elapsed();
}

// Menghubungkan semua tombol dan formulir.
function bindEvents() {
  $("day").onchange = () => { if (!$("day").value) $("day").value = today(); Dashboard.render(); };
  $("target").onchange = () => {
    const value = Number($("target").value);
    if (value >= 0.5 && value <= 24) { DataStore.data.target = value; DataStore.save(); }
    Dashboard.render();
  };
  $("play").onclick = () => { Learning.toggle(); tick(); };

  // Stop: hentikan waktu lalu tampilkan kotak isian.
  $("stop").onclick = () => {
    if (Learning.timer.start) Learning.toggle();
    tick();
    $("subject").value = "";
    $("minutes").value = Math.max(0.1, Math.round(Learning.elapsed() / 6000) / 10);
    $("box").showModal();
  };
  $("cancel").onclick = () => { $("box").close(); Learning.toggle(); tick(); };
  $("discard").onclick = () => {
    if (!confirm("Buang putaran ini?")) return;
    Learning.reset(); tick(); $("box").close();
  };

  // Simpan putaran belajar ke tanggal hari ini.
  $("sessionForm").onsubmit = event => {
    event.preventDefault();
    const subject = $("subject").value.trim();
    if (!subject) return;
    Learning.add(subject, Number($("minutes").value), today());
    Learning.reset();
    $("box").close();
    $("day").value = today();
    tick();
    Dashboard.render();
  };

}

// Titik awal aplikasi.
function init() {
  // Isi saran nama pelajaran.
  fillOptions("subjects", SUBJECTS);
  // Siapkan data, stopwatch, dan tampilan.
  DataStore.load();
  Learning.restore();
  $("day").value = today();
  bindEvents();
  Dashboard.render();
  tick();
  setInterval(tick, 500);
}

init();
