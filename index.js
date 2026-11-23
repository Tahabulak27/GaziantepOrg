function sayfaDegiştir(sayfa) {
    // Tüm bölümleri gizle
    const bolumler = document.querySelectorAll('.section');
    bolumler.forEach(bolum => {
        bolum.style.display = 'none';
    });

    // Seçilen bölümü göster
    const secilenBolum = document.getElementById(sayfa);
    if (secilenBolum) {
        secilenBolum.style.display = 'block';
    }

    // Üst menüdeki aktif buton göstergesini güncelle
    document.querySelectorAll('.nav-link').forEach(btn => {
        const tiklamaGorevi = btn.getAttribute('onclick') || '';
        if (tiklamaGorevi.includes(`'${sayfa}'`)) {
            btn.classList.add('aktif');
        } else {
            btn.classList.remove('aktif');
        }
    });

    // Sayfa değiştiğinde ekranı otomatik en başa kaydır
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

let slaytSiraNo = 0;
let slaytlar = [];

// Her 3 saniyede bir otomatik geçiş
setInterval(otomatikSlayt, 3000);

function otomatikSlayt() {
    resimGecis(1);
}

function resimGecis(yon) {
    if (slaytlar.length === 0) return;

    slaytlar[slaytSiraNo].style.display = 'none';
    slaytSiraNo = slaytSiraNo + yon;

    if (slaytSiraNo >= slaytlar.length) {
        slaytSiraNo = 0;
    } else if (slaytSiraNo < 0) {
        slaytSiraNo = slaytlar.length - 1;
    }

    slaytlar[slaytSiraNo].style.display = 'block';
}

// Canlı botu çağıran fonksiyon
async function canliHaberleriYukle() {
    const sliderKutusu = document.getElementById('sliderKutusu');
    if (!sliderKutusu) return;

    try {
        const cevap = await fetch('/api/haberler');
        if (!cevap.ok) throw new Error("Bot Henüz Çalışmıyor");
        const haberler = await cevap.json();
        sliderOlustur(haberler);
    } catch (hata) {
        // Vercel'e yüklemeden önce veya yerel çalıştırırken yedek spor haberleri açılır
        sliderOlustur([
            { resim: "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=1200&q=80", baslik: "Gaziantep Okullar Arası Voleybol İl Birinciliği Başladı!" },
            { resim: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80", baslik: "2024-2025 Okul Sporları Basketbol Grup Fikstürleri Yayınlandı" },
            { resim: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80", baslik: "Geleneksel Çocuk Oyunları (G.Ç.O) ve İFET Şenlikleri Başlıyor!" }
        ]);
    }
}

function sliderOlustur(haberListesi) {
    const sliderKutusu = document.getElementById('sliderKutusu');
    sliderKutusu.innerHTML = '';

    haberListesi.forEach((haber) => {
        sliderKutusu.innerHTML += `
            <div class="slayt">
                <img src="${haber.resim}" alt="${haber.baslik}">
                <div class="slayt-yazi">${haber.baslik}</div>
            </div>
        `;
    });

    // Yeni resimler eklendiği için slaytlar listesini güncelle
    slaytlar = document.querySelectorAll('.slayt');
    slaytSiraNo = 0;
    if (slaytlar.length > 0) {
        slaytlar[0].style.display = 'block';
    }
}

// Sayfa açıldığında botu tetikle
canliHaberleriYukle();

function sayaclariCalistir() {
    const sayacElemanlar = document.querySelectorAll('.sayac-sayi');
    sayacElemanlar.forEach(sayac => {
        const hedef = parseInt(sayac.getAttribute('data-hedef')); // Ulaşılacak hedef sayıyı al
        const artis = Math.ceil(hedef / 60); // 60 adımda tamamlanacak 
        let guncel = 0;
        const zamanlayici = setInterval(() => {
            guncel += artis;
            if (guncel >= hedef) {
                // Hedefe varınca tam sayıyı yaz ve durdur 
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
        // Eğer sayaç kutusu ekranda belirirse ve daha önce başlamadıysa 
        if (entries[0].isIntersecting && !sayacCalistiMi) {
            sayacCalistiMi = true; // Sadece bir kez çalışsın
            sayaclariCalistir();
        }
    }, { threshold: 0.3 }); // Kutunun %30'u ekrana girdiği an çalışır
    nobetci.observe(istatistikAlani);
}

// --- CANLI MAÇ VERİ TABANI ---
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
        macKutusu.innerHTML = '<p style="color: #64748b; font-size: 13px; padding: 10px;">Bu branşta bugün planlanan maç bulunmamaktadır.</p>';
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

    // JavaScript Filtresi: Adında veya İlçesinde aranan kelime geçenleri bul
    const bulunanOkullar = tumOkullar.filter(okul => {
        const okulAdi = okul.ad.toLocaleLowerCase('tr-TR');
        const ilceAdi = okul.ilce.toLocaleLowerCase('tr-TR');
        return okulAdi.includes(aramaMetni) || ilceAdi.includes(aramaMetni);
    });

    // Sayacı güncelle
    if (sayacKutusu) {
        sayacKutusu.innerText = `Toplam ${bulunanOkullar.length} okul listeleniyor`;
    }

    // Kutuyu temizle
    okulKutusu.innerHTML = '';

    // Eşleşen okul yoksa mesaj göster
    if (bulunanOkullar.length === 0) {
        okulKutusu.innerHTML = '<p style="color: #64748b; font-size: 14px; grid-column: 1/-1;">Aradığınız kriterlere uygun okul bulunamadı.</p>';
        return;
    }

    // Okulları ekrana çiz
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

// Her iki yazım şeklini de (okulAra ve okulara) destekleyelim
const okulara = okulAra;

// Sayfa ilk yüklendiğinde okulları otomatik listele
okulAra();
// Sayfa Başına Yavaş ve Akıcı Kaydırma Fonksiyonu
function basaDon() {
    const baslangic = window.pageYOffset || document.documentElement.scrollTop;
    const sure = 900; // 900 milisaniye (daha yavaş ve pürüzsüz)
    let baslangicZamani = null;

    function kaydirmaAdimi(zaman) {
        if (!baslangicZamani) baslangicZamani = zaman;
        const gecenZaman = zaman - baslangicZamani;
        const ilerleme = Math.min(gecenZaman / sure, 1);

        // easeInOutCubic: Başta yavaş, ortada hızlanan, varışta iyice yavaşlayan akıcı matematik formülü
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

// Otomatik Dinamik Yıl
const suankiYil = new Date().getFullYear();
const yilElemani = document.getElementById('yilKutusu');
if (yilElemani) {
    yilElemani.innerText = suankiYil;
}

// Günün Spor Sözü (Her açılışta rastgele motivasyon sözü seçer)
const sozler = [
    "Ben sporcunun zeki, çevik ve aynı zamanda ahlaklısını severim. - M. Kemal Atatürk",
    "Rüyalarınızı gerçekleştirmenin en iyi yolu uyanmaktır. - Muhammed Ali",
    "Acı geçicidir. Vazgeçmek ise sonsuza dek sürer. - Lance Armstrong",
    "Eğer pes ederseniz, başkalarının sizin yerinize karar vermesine izin vermiş olursunuz. Ben podyuma her zaman sadece kendim ve milletim için çıktım. - Naim SüleymanOğlu",
];
const sozKutusu = document.getElementById('gununSozuKutusu');
if (sozKutusu) {
    const rastgeleSoz = sozler[Math.floor(Math.random() * sozler.length)];
    sozKutusu.innerHTML = `<i class="fa-solid fa-quote-left"></i> ${rastgeleSoz}`;
}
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

