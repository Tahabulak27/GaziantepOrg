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

// Sayfa açıldığında tüm maçları çiz
bransFiltrele('hepsi');
