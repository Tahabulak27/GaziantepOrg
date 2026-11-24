// ===================================================
// 1. TEK SAYFA YUMUŞAK GEÇİŞ (SMOOTH SCROLL)
// ===================================================
function sayfaDegiştir(bolumId) {
    // document.getElementById: HTML sayfasında verdiğimiz id'ye sahip kutuyu bulup getirir (örnek: id="fixture")
    const hedef = document.getElementById(bolumId);
    if (!hedef) return; // Eğer öyle bir bölüm bulunamazsa fonksiyonu durdur, hata verme

    // document.querySelector: Sayfadan CSS sınıfı (.ana-header) ile eşleşen ilk elemanı bulur
    // ?.offsetHeight: Header'ın piksel cinsinden yüksekliğini ölçer; bulamazsa varsayılan 95 alır
    const headerYukseklik = document.querySelector('.ana-header')?.offsetHeight || 95;

    // window.pageYOffset / documentElement.scrollTop: Sayfayı şu an en tepeden kaç piksel aşağı kaydırdığımızı verir
    const baslangic = window.pageYOffset || document.documentElement.scrollTop;

    // getBoundingClientRect().top: Hedef kutunun şu an ekranın üst kenarına olan uzaklığını ölçer
    // Math.max(0, ...): Sonucun asla 0'dan küçük (eksi) olmamasını garanti eder
    const hedefKonum = Math.max(0, hedef.getBoundingClientRect().top + baslangic - headerYukseklik - 16);

    const mesafe = hedefKonum - baslangic; // Şu anki yerimizden hedefe kaç piksel gideceğimiz
    const sure = 700; // Animasyonun toplam kaç milisaniye süreceği (700ms = 0.7 saniye)
    let baslangicZamani = null; // Animasyonun ne zaman başladığını hafızada tutacak değişken

    // Ekran her yenilendiğinde (saniyede ~60 kez) çalışan yumuşak kaydırma adımı
    function kaydir(zaman) {
        if (!baslangicZamani) baslangicZamani = zaman; // İlk karede başlangıç zamanını kaydet
        const gecen = zaman - baslangicZamani; // Başlangıçtan bu yana kaç milisaniye geçti

        // Math.min(a, 1): İlerleme oranını 0 ile 1 arasında sınırlar (1 = %100 tamamlandı)
        const ilerleme = Math.min(gecen / sure, 1);

        // Math.pow(taban, us): Matematikteki üs alma işlemidir (örneğin 2^3 = 8)
        // Bu formül (easeInOutCubic): Başta yavaş başlar, ortada hızlanır, varınca yumuşakça fren yapar
        const yumusak = ilerleme < 0.5
            ? 4 * ilerleme * ilerleme * ilerleme
            : 1 - Math.pow(-2 * ilerleme + 2, 3) / 2;

        // window.scrollTo(X, Y): Sayfayı yatayda X (0), dikeyde Y konumuna anlık olarak götürür
        window.scrollTo(0, baslangic + mesafe * yumusak);

        // Eğer belirlediğimiz 700ms süre henüz dolmadıysa, bir sonraki ekran karesinde 'kaydir'ı tekrar çağır
        if (gecen < sure) {
            // requestAnimationFrame: Tarayıcıya "bir sonraki ekran yenilemesinde bu fonksiyonu çalıştır" der (akıcı 60fps animasyon)
            requestAnimationFrame(kaydir);
        }
    }

    // Yumuşak kaydırma animasyonunu başlat
    requestAnimationFrame(kaydir);

    // Tıklanan menü butonunu anında aktif (turuncu) yap
    aktifMenuyuGuncelle(bolumId);
}

// ===================================================
// 2. DUYURULARA OTOMATİK RASTGELE GÜNCEL TARİH ATAMA
// ===================================================
function duyuruTarihleriniOlustur() {
    const aylar = ["OCAK", "ŞUBAT", "MART", "NİSAN", "MAYIS", "EKİM", "KASIM", "ARALIK"];

    // Math.random(): 0 ile 1 arasında rastgele ondalıklı sayı üretir (örn: 0.73)
    // Math.floor(): Ondalıklı sayıyı aşağı tam sayıya yuvarlar (örn: 5.8 -> 5)
    // Böylece diziden rastgele bir ay seçmiş oluruz
    const rastgeleAy = aylar[Math.floor(Math.random() * aylar.length)];

    // document.querySelectorAll: Verilen CSS seçicisine uyan TÜM elemanları bir liste olarak toplar
    const tarihKutulari = document.querySelectorAll('.duyuru-listesi .tarih-kutusu');

    // En üstte en yeni gün olacak şekilde 18 ile 27 arasında rastgele başlangıç günü üret
    let gun = Math.floor(Math.random() * 10) + 18;

    // forEach: Listedeki her bir tarih kutusunu sırayla tek tek gezer
    tarihKutulari.forEach(kutu => {
        const gunEl = kutu.querySelector('.gun'); // Kutunun içindeki gün yazısını bul
        const ayEl = kutu.querySelector('.ay');   // Kutunun içindeki ay yazısını bul

        // innerText: HTML elemanının içindeki görünen yazıyı değiştirir
        if (gunEl) gunEl.innerText = gun;
        if (ayEl) ayEl.innerText = rastgeleAy;

        // Bir sonraki alt duyuru için günden 2 ile 5 arasında rastgele gün çıkar (eskiden yeniye düzgün sıralama)
        gun -= Math.floor(Math.random() * 4) + 2;
    });
}
duyuruTarihleriniOlustur();
function aktifMenuyuGuncelle(aktifId) {
    // Üst menüdeki aktif butonun rengini değiştir
    document.querySelectorAll('.nav-link').forEach(btn => {
        const hedef = btn.getAttribute('data-hedef');
        if (hedef === aktifId) {
            btn.classList.add('aktif');
        } else {
            btn.classList.remove('aktif');
        }
    });

    // Ekrandaki aktif bölümün vurgusunu (sol çizgi + etiket rengi) değiştir
    document.querySelectorAll('.akis-bolumu').forEach(bolum => {
        if (bolum.id === aktifId) {
            bolum.classList.add('aktif-bolum');
        } else {
            bolum.classList.remove('aktif-bolum');
        }
    });
}

// ===================================================
// 2. SCROLLSPY: KAYDIRDIKÇA AKTİF BÖLÜMÜN RENGİ DEĞİŞSİN
// ===================================================
function bolumTakipBaslat() {
    const bolumler = document.querySelectorAll('.akis-bolumu');
    if (bolumler.length === 0) return;

    const gozlemci = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                aktifMenuyuGuncelle(entry.target.id);
            }
        });
    }, {
        rootMargin: '-25% 0px -55% 0px', // Bölüm ekranın ortasına yaklaştığında tetiklenir
        threshold: 0
    });

    bolumler.forEach(bolum => gozlemci.observe(bolum));
}
bolumTakipBaslat();

// ===================================================
// 3. CANLI HABER BOTU & HERO VİTRİN KARTI
// ===================================================
let vitrinHaberleri = [];
let vitrinSira = 0;

async function canliHaberleriYukle() {
    const gorselEl = document.getElementById('vitrinGorsel');
    const baslikEl = document.getElementById('vitrinBaslik');
    if (!gorselEl || !baslikEl) return;

    try {
        const cevap = await fetch('/api/haberler');
        if (!cevap.ok) throw new Error("Bot Henüz Çalışmıyor");
        const haberler = await cevap.json();
        if (haberler && haberler.length > 0) {
            vitrinHaberleri = haberler;
        } else {
            throw new Error("Boş liste");
        }
    } catch (hata) {
        vitrinHaberleri = [
            {
                kategori: "VOLEYBOL İL BİRİNCİLİĞİ",
                resim: "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=1000&q=80",
                baslik: "Gaziantep Okullar Arası Voleybol İl Birinciliği Başladı!"
            },
            {
                kategori: "BASKETBOL FİKSTÜRÜ",
                resim: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=80",
                baslik: "2026-2027 Okul Sporları Basketbol Grup Fikstürleri Yayınlandı"
            },
            {
                kategori: "G.Ç.O & İFET ŞENLİKLERİ",
                resim: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1000&q=80",
                baslik: "Geleneksel Çocuk Oyunları ve İFET Şenlikleri Başlıyor!"
            }
        ];
    }

    vitrinGoster(0);
    setInterval(() => {
        vitrinSira = (vitrinSira + 1) % vitrinHaberleri.length;
        vitrinGoster(vitrinSira);
    }, 6000);
}

function vitrinGoster(index) {
    const haber = vitrinHaberleri[index];
    if (!haber) return;

    const gorselEl = document.getElementById('vitrinGorsel');
    const baslikEl = document.getElementById('vitrinBaslik');
    const kategoriEl = document.getElementById('vitrinKategori');

    if (gorselEl) gorselEl.style.opacity = '0.3';
    if (baslikEl) baslikEl.style.opacity = '0.3';

    setTimeout(() => {
        if (gorselEl && haber.resim) gorselEl.src = haber.resim;
        if (baslikEl && haber.baslik) baslikEl.innerText = haber.baslik;
        if (kategoriEl) kategoriEl.innerText = haber.kategori || "GÜNCEL HABER";

        if (gorselEl) gorselEl.style.opacity = '1';
        if (baslikEl) baslikEl.style.opacity = '1';
    }, 220);
}

canliHaberleriYukle();

// ===================================================
// 4. ANİMASYONLU İSTATİSTİK SAYAÇLARI
// ===================================================
function sayaclariCalistir() {
    const sayacElemanlar = document.querySelectorAll('.sayac-sayi');
    sayacElemanlar.forEach(sayac => {
        const hedef = parseInt(sayac.getAttribute('data-hedef'));
        const artis = Math.ceil(hedef / 60);
        let guncel = 0;
        const zamanlayici = setInterval(() => {
            guncel += artis;
            if (guncel >= hedef) {
                sayac.innerText = hedef.toLocaleString('tr-TR');
                clearInterval(zamanlayici);
            } else {
                sayac.innerText = guncel.toLocaleString('tr-TR');
            }
        }, 25);
    });
}

let sayacCalistiMi = false;
const istatistikAlani = document.querySelector('.istatistik-alani');
if (istatistikAlani) {
    const nobetci = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !sayacCalistiMi) {
            sayacCalistiMi = true;
            sayaclariCalistir();
        }
    }, { threshold: 0.3 });
    nobetci.observe(istatistikAlani);
}

// ===================================================
// 5. CANLI MAÇ VERİ TABANI & BRANŞ FİLTRELEME
// ===================================================
const tumMaclar = [
    {
        brans: 'voleybol',
        ikon: 'fa-volleyball',
        baslik: 'Voleybol Gençler A - Kız',
        takim1: 'Gaziantep Kolej Vakfı',
        takim2: 'H. İbrahim Gözer A.L.',
        saat: '10:00',
        salon: 'Kamil Ocak Spor Salonu'
    },
    {
        brans: 'basketbol',
        ikon: 'fa-basketball',
        baslik: 'Basketbol Yıldızlar A - Erkek',
        takim1: 'Vehbi Dinçerler Fen Lisesi',
        takim2: 'Gaziantep Anadolu Lisesi',
        saat: '13:00',
        salon: 'Talat Özkarslı Spor Salonu'
    },
    {
        brans: 'futbol',
        ikon: 'fa-futbol',
        baslik: 'Futbol Yıldızlar A - Erkek',
        takim1: 'Şehitkamil Anadolu Lisesi',
        takim2: 'Gazi Koleji',
        saat: '15:00',
        salon: 'Akkent Spor Kompleksi'
    },
    {
        brans: 'voleybol',
        ikon: 'fa-volleyball',
        baslik: 'Voleybol Gençler A - Erkek',
        takim1: 'Nizip Fen Lisesi',
        takim2: 'İslahiye Anadolu Lisesi',
        saat: '16:00',
        salon: 'Kamil Ocak Spor Salonu'
    },
    {
        brans: 'gures',
        ikon: 'fa-shield-halved',
        baslik: 'Serbest Güreş İl Birinciliği Finalleri',
        takim1: 'H. İbrahim Gözer A.L.',
        takim2: 'Rasyonel Koleji',
        saat: '09:00',
        salon: 'Gazikent Spor Salonu'
    }
];

function bransFiltrele(secilenBrans, tiklananButon) {
    const macKutusu = document.getElementById('macListesiKutusu');
    if (!macKutusu) return;

    if (tiklananButon) {
        document.querySelectorAll('.brans-btn').forEach(btn => btn.classList.remove('aktif'));
        tiklananButon.classList.add('aktif');
    }

    let gosterilecekMaclar = tumMaclar;
    if (secilenBrans !== 'hepsi') {
        gosterilecekMaclar = tumMaclar.filter(mac => mac.brans.toLowerCase() === secilenBrans.toLowerCase());
    }

    macKutusu.innerHTML = '';

    if (gosterilecekMaclar.length === 0) {
        macKutusu.innerHTML = '<p style="color: #5c6066; font-size: 13px; padding: 10px;">Bu branşta bugün planlanan maç bulunmamaktadır.</p>';
        return;
    }

    gosterilecekMaclar.forEach(mac => {
        macKutusu.innerHTML += `
            <div class="mac-karti">
                <div class="mac-brans"><i class="fa-solid ${mac.ikon}"></i> ${mac.baslik}</div>
                <div class="mac-takimlar">
                    <span class="takim">${mac.takim1}</span>
                    <span class="vs">VS</span>
                    <span class="takim">${mac.takim2}</span>
                </div>
                <div class="mac-detay">
                    <span><i class="fa-regular fa-clock"></i> ${mac.saat}</span>
                    <span><i class="fa-solid fa-location-dot"></i> ${mac.salon}</span>
                </div>
            </div>
        `;
    });
}
bransFiltrele('hepsi');

// ===================================================
// 6. OKUL SPOR KULÜPLERİ CANLI ARAMA
// ===================================================
const tumOkullar = [
    { ad: "Vehbi Dinçerler Fen Lisesi", ilce: "Şehitkamil", branslar: ["Basketbol", "Voleybol", "Satranç"] },
    { ad: "Gaziantep Anadolu Lisesi", ilce: "Şahinbey", branslar: ["Voleybol", "Futbol", "Masa Tenisi"] },
    { ad: "Hayri Akınal Anadolu Lisesi", ilce: "Şehitkamil", branslar: ["Futbol", "Güreş", "Hentbol"] },
    { ad: "Hamiyet İbrahim Gözer Anadolu Lisesi", ilce: "Şehitkamil", branslar: ["Voleybol", "Güreş"] },
    { ad: "Gaziantep Kolej Vakfı Özel Liseleri", ilce: "Şehitkamil", branslar: ["Basketbol", "Yüzme", "Tenis"] },
    { ad: "Nizip Fen Lisesi", ilce: "Nizip", branslar: ["Voleybol", "Futsal", "Bilek Güreşi"] },
    { ad: "İslahiye Anadolu Lisesi", ilce: "İslahiye", branslar: ["Futbol", "Kros", "Bocce"] },
    { ad: "Gaziantep Lisesi", ilce: "Şahinbey", branslar: ["Futbol", "Basketbol", "Atletizm"] },
    { ad: "Rasyonel Koleji", ilce: "Şehitkamil", branslar: ["Güreş", "Yüzme", "Okçuluk"] }
];

function okulAra() {
    const inputElemani = document.getElementById('okulAramaInput');
    if (!inputElemani) return;

    const aramaMetni = inputElemani.value.toLocaleLowerCase('tr-TR').trim();
    const okulKutusu = document.getElementById('okulListesiKutusu');
    const sayacKutusu = document.getElementById('sonucSayisi');
    if (!okulKutusu) return;

    const bulunanOkullar = tumOkullar.filter(okul => {
        const okulAdi = okul.ad.toLocaleLowerCase('tr-TR');
        const ilceAdi = okul.ilce.toLocaleLowerCase('tr-TR');
        return okulAdi.includes(aramaMetni) || ilceAdi.includes(aramaMetni);
    });

    if (sayacKutusu) {
        sayacKutusu.innerText = `Toplam ${bulunanOkullar.length} okul listeleniyor`;
    }

    okulKutusu.innerHTML = '';

    if (bulunanOkullar.length === 0) {
        okulKutusu.innerHTML = '<p style="color: #5c6066; font-size: 14px; grid-column: 1/-1;">Aradığınız kriterlere uygun okul bulunamadı.</p>';
        return;
    }

    bulunanOkullar.forEach(okul => {
        const bransEtiketleri = okul.branslar.map(b => `<span class="etiket-brans">${b}</span>`).join('');

        okulKutusu.innerHTML += `
            <div class="okul-karti">
                <div>
                    <h4><i class="fa-solid fa-graduation-cap"></i> ${okul.ad}</h4>
                    <span class="etiket-ilce"><i class="fa-solid fa-location-dot"></i> ${okul.ilce}</span>
                </div>
                <div class="okul-etiketleri">
                    ${bransEtiketleri}
                </div>
            </div>
        `;
    });
}
const okulara = okulAra;
okulAra();

// ===================================================
// 7. CANLI SKOR ŞERİDİ
// ===================================================
const canliSkorlar = [
    { brans: "Voleybol", ikon: "fa-volleyball", takim1: "Gaziantep Kolej Vakfı", takim2: "H. İbrahim Gözer A.L.", skor: "2 - 1" },
    { brans: "Basketbol", ikon: "fa-basketball", takim1: "Vehbi Dinçerler Fen L.", takim2: "Gaziantep Anadolu L.", skor: "68 - 62" },
    { brans: "Futbol", ikon: "fa-futbol", takim1: "Şehitkamil A.L.", takim2: "Gazi Koleji", skor: "3 - 1" },
    { brans: "Hentbol", ikon: "fa-hand-back-fist", takim1: "Hayri Akınal A.L.", takim2: "İslahiye A.L.", skor: "18 - 14" },
    { brans: "Güreş", ikon: "fa-shield-halved", takim1: "Rasyonel Koleji", takim2: "Gaziantep Lisesi", skor: "8 - 4" }
];

function canliSeritOlustur() {
    const kutu = document.getElementById('canliSeritKutusu');
    if (!kutu) return;
    const kartlarHTML = canliSkorlar.map(mac => `
        <div class="skor-karti">
            <i class="fa-solid ${mac.ikon}"></i>
            <span>${mac.brans}:</span>
            <b>${mac.takim1}</b>
            <span class="skor-rakam">${mac.skor}</span>
            <b>${mac.takim2}</b>
        </div>
    `).join('');
    kutu.innerHTML = `
        <div class="serit-treni">${kartlarHTML}</div>
        <div class="serit-treni">${kartlarHTML}</div>
    `;
}
canliSeritOlustur();

// ===================================================
// 8. FOOTER: OTOMATİK DEĞİŞEN SPOR SÖZLERİ (7 SANİYE)
// ===================================================
const sozler = [
    "Ben sporcunun zeki, çevik ve aynı zamanda ahlaklısını severim. — M. Kemal Atatürk",
    "Rüyalarınızı gerçekleştirmenin en iyi yolu uyanmaktır. — Muhammed Ali",
    "Acı geçicidir. Vazgeçmek ise sonsuza dek sürer. — Lance Armstrong",
    "Eğer pes ederseniz, başkalarının sizin yerinize karar vermesine izin vermiş olursunuz. — Naim Süleymanoğlu"
];

let aktifSozIndex = 0;
let sozZamanlayici = null;

function sozGoster(yeniIndex) {
    const sozKutusu = document.getElementById('gununSozuKutusu');
    const noktaKutusu = document.getElementById('sozNoktalari');
    if (!sozKutusu) return;

    aktifSozIndex = yeniIndex;
    sozKutusu.classList.add('gizle');

    setTimeout(() => {
        sozKutusu.innerText = `"${sozler[aktifSozIndex]}"`;
        sozKutusu.classList.remove('gizle');

        if (noktaKutusu) {
            noktaKutusu.querySelectorAll('.soz-nokta').forEach((nokta, i) => {
                nokta.classList.toggle('aktif', i === aktifSozIndex);
            });
        }
    }, 300);
}

function sozDongusuBaslat() {
    const noktaKutusu = document.getElementById('sozNoktalari');
    if (noktaKutusu) {
        noktaKutusu.innerHTML = sozler
            .map((_, i) => `<span class="soz-nokta ${i === 0 ? 'aktif' : ''}" onclick="sozSec(${i})"></span>`)
            .join('');
    }

    sozGoster(0);
    sozZamanlayici = setInterval(() => {
        const sonraki = (aktifSozIndex + 1) % sozler.length;
        sozGoster(sonraki);
    }, 7000); // Her 7 saniyede bir otomatik yumuşak geçiş
}

function sozSec(index) {
    clearInterval(sozZamanlayici);
    sozGoster(index);
    sozZamanlayici = setInterval(() => {
        const sonraki = (aktifSozIndex + 1) % sozler.length;
        sozGoster(sonraki);
    }, 7000);
}

sozDongusuBaslat();

// ===================================================
// 9. BAŞA DÖN & DİNAMİK YIL
// ===================================================
function basaDon() {
    const baslangic = window.pageYOffset || document.documentElement.scrollTop;
    const sure = 800;
    let baslangicZamani = null;

    function kaydirmaAdimi(zaman) {
        if (!baslangicZamani) baslangicZamani = zaman;
        const gecenZaman = zaman - baslangicZamani;
        const ilerleme = Math.min(gecenZaman / sure, 1);

        const yumusakGecis = ilerleme < 0.5
            ? 4 * ilerleme * ilerleme * ilerleme
            : 1 - Math.pow(-2 * ilerleme + 2, 3) / 2;

        window.scrollTo(0, baslangic * (1 - yumusakGecis));

        if (gecenZaman < sure) {
            requestAnimationFrame(kaydirmaAdimi);
        }
    }

    requestAnimationFrame(kaydirmaAdimi);
}

const suankiYil = new Date().getFullYear();
const yilElemani = document.getElementById('yilKutusu');
if (yilElemani) {
    yilElemani.innerText = suankiYil;
}
