// ====== 1. DATA ======
// Semua tugas disimpan dalam array. Contoh satu tugas:
// { id: 1700000000000, teks: "Belajar JS", selesai: false }
const KUNCI_STORAGE = "todo-tugas";
let tugas = muatTugas();
let filterAktif = "semua";

// ====== 2. ELEMEN HTML ======
const form = document.getElementById("form-tugas");
const input = document.getElementById("input-tugas");
const daftar = document.getElementById("daftar");
const kosong = document.getElementById("kosong");
const hitung = document.getElementById("hitung");
const tombolFilter = document.querySelectorAll(".filter button");
const tombolHapusSelesai = document.getElementById("hapus-selesai");

// ====== 3. LOCALSTORAGE ======
function muatTugas() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_STORAGE)) || [];
  } catch {
    return []; // kalau data rusak, mulai dari kosong
  }
}

function simpanTugas() {
  localStorage.setItem(KUNCI_STORAGE, JSON.stringify(tugas));
}

// ====== 4. FUNGSI CRUD ======
function tambahTugas(teks) {
  tugas.push({ id: Date.now(), teks: teks, selesai: false });
  perbarui();
}

function ubahStatus(id) {
  const t = tugas.find((x) => x.id === id);
  t.selesai = !t.selesai;
  perbarui();
}

function ubahTeks(id, teksBaru) {
  const t = tugas.find((x) => x.id === id);
  if (teksBaru.trim() !== "") t.teks = teksBaru.trim();
  perbarui();
}

function hapusTugas(id) {
  tugas = tugas.filter((x) => x.id !== id);
  perbarui();
}

// ====== 5. TAMPILAN ======
function buatItem(t) {
  const li = document.createElement("li");
  li.className = "item" + (t.selesai ? " selesai" : "");

  const cek = document.createElement("input");
  cek.type = "checkbox";
  cek.checked = t.selesai;
  cek.setAttribute("aria-label", "Tandai selesai");
  cek.addEventListener("change", () => ubahStatus(t.id));

  // textContent (bukan innerHTML) supaya aman dari XSS
  const judul = document.createElement("span");
  judul.className = "judul";
  judul.textContent = t.teks;

  const tombolEdit = document.createElement("button");
  tombolEdit.textContent = "Edit";
  tombolEdit.addEventListener("click", () => mulaiEdit(li, t));

  const tombolHapus = document.createElement("button");
  tombolHapus.className = "hapus";
  tombolHapus.textContent = "Hapus";
  tombolHapus.addEventListener("click", () => hapusTugas(t.id));

  li.append(cek, judul, tombolEdit, tombolHapus);
  return li;
}

function mulaiEdit(li, t) {
  const kolom = document.createElement("input");
  kolom.type = "text";
  kolom.className = "edit-input";
  kolom.value = t.teks;
  kolom.maxLength = 100;

  const judul = li.querySelector(".judul");
  li.replaceChild(kolom, judul);
  kolom.focus();

  // Enter = simpan, klik di luar = simpan
  kolom.addEventListener("keydown", (e) => {
    if (e.key === "Enter") ubahTeks(t.id, kolom.value);
    if (e.key === "Escape") perbarui();
  });
  kolom.addEventListener("blur", () => ubahTeks(t.id, kolom.value));
}

function tugasTerfilter() {
  if (filterAktif === "aktif") return tugas.filter((t) => !t.selesai);
  if (filterAktif === "selesai") return tugas.filter((t) => t.selesai);
  return tugas;
}

function perbarui() {
  simpanTugas();
  daftar.innerHTML = "";

  const tampil = tugasTerfilter();
  tampil.forEach((t) => daftar.appendChild(buatItem(t)));

  kosong.hidden = tampil.length > 0;
  const sisa = tugas.filter((t) => !t.selesai).length;
  hitung.textContent = sisa + " tugas belum selesai";
}

// ====== 6. EVENT ======
form.addEventListener("submit", (e) => {
  e.preventDefault(); // cegah halaman reload
  const teks = input.value.trim();
  if (teks === "") return;
  tambahTugas(teks);
  input.value = "";
  input.focus();
});

tombolFilter.forEach((tombol) => {
  tombol.addEventListener("click", () => {
    filterAktif = tombol.dataset.filter;
    tombolFilter.forEach((b) => b.classList.remove("aktif"));
    tombol.classList.add("aktif");
    perbarui();
  });
});

tombolHapusSelesai.addEventListener("click", () => {
  tugas = tugas.filter((t) => !t.selesai);
  perbarui();
});

// Tampilkan data saat halaman pertama dibuka
perbarui();
