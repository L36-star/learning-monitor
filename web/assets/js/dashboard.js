// dashboard.js: menampilkan data ke halaman.

// Warna bergiliran untuk tiap pelajaran.
const COLORS = ["#2f6fe8", "#e8590c", "#0ca678", "#ae3ec9", "#e6a700", "#e03157", "#1098ad"];

// Mempersingkat pencarian elemen berdasarkan id.
const $ = id => document.getElementById(id);

// Mengubah detik menjadi teks jam dan menit.
const duration = s => {
  const m = Math.round(s / 60);
  return (m >= 60 ? Math.floor(m / 60) + " j " : "") + (m % 60) + " mnt";
};

// Membuat elemen berisi teks. textContent mencegah teks dibaca sebagai HTML.
const el = (tag, text) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
};

const Dashboard = {
  // Membuat percent bar: porsi tiap item terhadap total.
  bars(box, items, format) {
    const total = items.reduce((sum, x) => sum + x.value, 0);
    box.replaceChildren(...items.map((x, i) => {
      const wrap = el("div"), row = el("div"), track = el("div"), fill = el("i");
      const percent = Math.round(x.value / total * 100);
      row.className = "row";
      track.className = "track";
      row.append(el("span", x.name), el("span", percent + "% · " + format(x.value)));
      fill.style.width = percent + "%";
      fill.style.background = COLORS[i % COLORS.length];
      track.append(fill);
      wrap.append(row, track);
      return wrap;
    }));
  },

  // Membuat lingkaran progres terhadap target harian.
  ring(items) {
    const goal = DataStore.data.target * 3600;
    const total = items.reduce((sum, x) => sum + x.value, 0);
    const scale = Math.max(goal, total); // jika melebihi target, lingkaran tetap 100%
    let offset = 0;
    let svg = '<circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" stroke-width="14"/>';
    // Setiap pelajaran menjadi satu potongan lingkaran.
    items.forEach((x, i) => {
      const part = x.value / scale * 100;
      svg += `<circle cx="60" cy="60" r="50" fill="none" stroke="${COLORS[i % COLORS.length]}" stroke-width="14" pathLength="100" stroke-dasharray="${part} ${100 - part}" stroke-dashoffset="${-offset}"/>`;
      offset += part;
    });
    $("ring").innerHTML = svg;
    $("pct").textContent = Math.round(total / goal * 100) + "%";
    $("sum").textContent = duration(total) + " dari " + DataStore.data.target + " j";
    // Daftar nama pelajaran beserta durasinya.
    $("legend").replaceChildren(...items.map((x, i) => {
      const li = el("li"), name = el("span", "● " + x.name);
      name.style.color = COLORS[i % COLORS.length];
      li.append(name, el("span", duration(x.value)));
      return li;
    }));
  },

  // Membuat daftar catatan dengan tombol Hapus.
  list(box, items, type, label) {
    box.replaceChildren(...items.map(item => {
      const li = el("li"), button = el("button", "Hapus");
      button.onclick = () => {
        if (!confirm("Hapus catatan ini?")) return;
        DataStore.data[type] = DataStore.data[type].filter(x => x.id !== item.id);
        DataStore.save();
        this.render();
      };
      li.append(el("span", label(item)), button);
      return li;
    }));
  },

  // Menggambar ulang seluruh bagian untuk tanggal yang dipilih.
  render() {
    const date = $("day").value;
    const study = Learning.totals(date);
    $("target").value = DataStore.data.target;
    this.ring(study);
    this.bars($("subjectBars"), study, duration);
    this.list($("sessionList"), DataStore.data.sessions.filter(s => s.date === date), "sessions",
      s => `${s.subject}, ${duration(s.seconds)}`);
  }
};
