import {ilanlariGetir} from "./veri.js";

const ADRES = "ilanlar.json";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = { "on-yuz": "Ön yüz", "arka-uc": "Arka uç", veri: "Veri", sistem: "Sistem" };

let ilanlar = [];

// Başvurulacak ilanların ID listesini LocalStorage'dan al.
let basvuracaklarim = JSON.parse(
  localStorage.getItem("basvuracaklarim") || "[]"
);

// Dört durum tek yerden yönetilir: yukleniyor, bos, hata, veri.
function durum(tur, mesaj) {
  $("#durum").dataset.durum = tur;
  $("#durum").textContent = mesaj;
}

// Bir ilan nesnesinden bir kart (<li>) üretir.
function kart(ilan) {
  const li = document.createElement("li");
  li.className = "kart";
  li.dataset.id = ilan.id;

  const baslik = document.createElement("h3");
  baslik.textContent = ilan.pozisyon;

  const firma = document.createElement("p");
  firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

  const bilgi = document.createElement("p");
  bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
    `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;

  const buton = document.createElement("button");
  buton.className = "basvur";
  buton.dataset.id = ilan.id;

  buton.textContent = basvuracaklarim.includes(ilan.id)
    ? "Listemden çıkar"
    : "Listeme ekle";

  li.append(baslik, firma, bilgi, aciklama, buton);  return li;
}

// Verilen listeyi #ilanlar içine çizer ve durumu günceller.
function ciz(liste) {
  $("#ilanlar").replaceChildren(...liste.map(kart));
  if (liste.length === 0) durum("bos", "Gösterilecek ilan yok.");
  else durum("veri", `${liste.length} ilan`);
}


// İlanları alan ve arama metnine göre filtreler.
function filtrele() {
  const secilenAlan = $("#alan").value;
  const aramaMetni = $("#arama").value.toLocaleLowerCase("tr").trim();

  const filtrelenmisIlanlar = ilanlar.filter((ilan) => {

    const alanUygun =
      secilenAlan === "" || ilan.alan === secilenAlan;

    const metinUygun =
      ilan.pozisyon.toLocaleLowerCase("tr").includes(aramaMetni) ||
      ilan.firma.toLocaleLowerCase("tr").includes(aramaMetni);

    return alanUygun && metinUygun;
  });

  ciz(filtrelenmisIlanlar);
}

// Başvurulacak ilan sayısını günceller.
function sayaciGuncelle() {
  $("#liste-sayisi").textContent =
    `Başvuracaklarım: ${basvuracaklarim.length}`;
}

// Listeyi LocalStorage'a kaydeder.
function listeyiKaydet() {
  localStorage.setItem(
    "basvuracaklarim",
    JSON.stringify(basvuracaklarim)
  );

  sayaciGuncelle();
}

async function baslat() {
  durum("yukleniyor", "İlanlar yükleniyor…");

  try {
    ilanlar = await ilanlariGetir(ADRES);
    filtrele();
  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

$("#ilanlar").addEventListener("click", function(event) {
  const buton = event.target.closest(".basvur");

  if (!buton) return;

  const ilanId = Number(buton.dataset.id);

  if (basvuracaklarim.includes(ilanId)) {
    basvuracaklarim = basvuracaklarim.filter(
      id => id !== ilanId
    );
  } else {
    basvuracaklarim.push(ilanId);
  }

  listeyiKaydet();
  filtrele();
});

sayaciGuncelle();
baslat();
$("#alan").addEventListener("change", filtrele);
$("#arama").addEventListener("input", filtrele);