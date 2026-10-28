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
