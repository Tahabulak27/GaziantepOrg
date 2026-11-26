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

    // En üstte en yeni gün olacak şekilde ayın 28'inden başla
    let gun = 28;

    // forEach: Listedeki her bir tarih kutusunu sırayla tek tek gezer
    tarihKutulari.forEach(kutu => {
        const gunEl = kutu.querySelector('.gun'); // Kutunun içindeki gün yazısını bul
        const ayEl = kutu.querySelector('.ay');   // Kutunun içindeki ay yazısını bul

        // innerText: HTML elemanının içindeki görünen yazıyı değiştirir
        // Math.max(1, gun): Gün sayısının asla 1'in altına (eksiye) düşmemesini sağlar
        if (gunEl) gunEl.innerText = Math.max(1, gun);
        if (ayEl) ayEl.innerText = rastgeleAy;

        // Bir sonraki alt duyuru için günden 2 ile 4 arasında rastgele gün çıkar
        gun -= Math.floor(Math.random() * 3) + 2;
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
// Günün Öne Çıkanı kartına tıklanınca seçili haberi hafızaya alıp haber/haber.html sayfasına gider
function habereGit() {
    // vitrinHaberleri[vitrinSira]: Ekranda o an hangi haber gösteriliyorsa onu listeden seçer
    const aktifHaber = vitrinHaberleri[vitrinSira];
    if (!aktifHaber) return; // Eğer henüz haber yüklenmediyse işlemi durdur

    // JSON.stringify(): JavaScript objesini düz metne çevirir (tarayıcı hafızası sadece metin saklayabilir)
    // sessionStorage.setItem(): Veriyi yeni açılacak haber.html sayfasına taşımak için geçici tarayıcı hafızasına yazar
    sessionStorage.setItem('seciliHaber', JSON.stringify(aktifHaber));

    // window.location.href: Tarayıcıyı belirttiğimiz yeni HTML sayfasına (haber klasörünün içine) yönlendirir
    window.location.href = 'haber/haber.html';
}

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
// 6. GAZİANTEP TÜM OKULLAR (İLKOKUL, ORTAOKUL, LİSE, KOLEJ) + CANLI API
// ===================================================
// oneCikan: true olan 8 büyük okul arama yapılmadığında vitrinde görünür.
// kademe: "ilkokul" | "ortaokul" | "lise" | "kolej"
const tumOkullar = [
    // --- ÖNE ÇIKAN 8 BÜYÜK OKUL (Vitrinde görünür) ---
    {
        ad: "Gaziantep Lisesi",
        ilce: "Şahinbey",
        kurulus: "1933",
        kademe: "lise",
        oneCikan: true,
        branslar: ["Futbol", "Basketbol", "Atletizm", "Voleybol"],
        tarihce: "1933 yılında kurulan Gaziantep Lisesi, şehrin en köklü eğitim kurumlarından biridir. Onlarca yıldır futbol ve atletizmde Gaziantep'i Türkiye şampiyonalarında temsil etmektedir.",
        basarilar: "Futbol Gençler İl Şampiyonu • Atletizm Bölge 2.'si"
    },
    {
        ad: "Vehbi Dinçerler Fen Lisesi",
        ilce: "Şehitkamil",
        kurulus: "1992",
        kademe: "lise",
        oneCikan: true,
        branslar: ["Basketbol", "Voleybol", "Satranç", "Masa Tenisi"],
        tarihce: "1992 yılında eğitim hayatına başlayan Vehbi Dinçerler Fen Lisesi, akademik başarısının yanında satranç ve salon sporlarındaki okul takımlarıyla tanınır.",
        basarilar: "Satranç Gençler İl 1.'si • Basketbol Yarı Finalisti"
    },
    {
        ad: "TOBB Fen Lisesi",
        ilce: "Şehitkamil",
        kurulus: "2011",
        kademe: "lise",
        oneCikan: true,
        branslar: ["Satranç", "Masa Tenisi", "Okçuluk"],
        tarihce: "Türkiye Odalar ve Borsalar Birliği desteğiyle kurulan TOBB Fen Lisesi, akıl oyunları, satranç ve bireysel salon sporlarında aktif kulüp takımlarına sahiptir.",
        basarilar: "Masa Tenisi İl 3.'sü • Satranç Takım Derecesi"
    },
    {
        ad: "Gaziantep Anadolu Lisesi",
        ilce: "Şahinbey",
        kurulus: "1983",
        kademe: "lise",
        oneCikan: true,
        branslar: ["Voleybol", "Futbol", "Masa Tenisi", "Badminton"],
        tarihce: "1983 yılında kurulan Gaziantep Anadolu Lisesi (GAL), güçlü mezun kültürü ve özellikle voleybol ile badminton branşlarındaki köklü takımlarıyla öne çıkar.",
        basarilar: "Voleybol Genç Kızlar İl 2.'si • Badminton İl Şampiyonu"
    },
    {
        ad: "Abdulkadir Konukoğlu Spor Lisesi",
        ilce: "Şehitkamil",
        kurulus: "2008",
        kademe: "lise",
        oneCikan: true,
        branslar: ["Futbol", "Voleybol", "Güreş", "Atletizm", "Hentbol"],
        tarihce: "Gaziantep'in milli sporcu yetiştiren merkezi olan okul, yetenek sınavıyla öğrenci kabul eder ve olimpik branşlarda il birincilikleri kazanır.",
        basarilar: "Atletizm & Güreş İl Şampiyonu • Hentbol Yarı Finalisti"
    },
    {
        ad: "Gaziantep Kolej Vakfı (GKV) Özel Okulları",
        ilce: "Şehitkamil",
        kurulus: "1963",
        kademe: "kolej",
        oneCikan: true,
        branslar: ["Basketbol", "Yüzme", "Tenis", "Voleybol"],
        tarihce: "1963'te kurulan GKV, bölgenin ilk özel eğitim kurumlarındandır. İlkokul, ortaokul ve lise kademelerinde modern kapalı spor salonu ve yüzme havuzuyla Türkiye dereceleri elde etmektedir.",
        basarilar: "Yüzme Gençler İl Şampiyonu • Basketbol Grup 1.'si"
    },
    {
        ad: "SANKO Okulları",
        ilce: "Şehitkamil",
        kurulus: "2001",
        kademe: "kolej",
        oneCikan: true,
        branslar: ["Yüzme", "Basketbol", "Voleybol", "Tenis"],
        tarihce: "2001 yılında kurulan SANKO Okulları, geniş kampüs spor tesisleriyle ilkokuldan liseye tüm kademelerde yüzme ve basketbol altyapı liglerinde önemli başarılar kazanmaktadır.",
        basarilar: "Yüzme Bölge Şampiyonu • Basketbol İl 1.'si"
    },
    {
        ad: "Nizip Fen Lisesi",
        ilce: "Nizip",
        kurulus: "2006",
        kademe: "lise",
        oneCikan: true,
        branslar: ["Voleybol", "Futsal", "Bilek Güreşi", "Satranç"],
        tarihce: "Nizip ilçesinin öncü fen lisesi olup, ilçe turnuvalarından il finallerine yükselen başarılı voleybol ve bilek güreşi sporcuları yetiştirmektedir.",
        basarilar: "Nizip İlçe Voleybol Şampiyonu"
    },

    // --- DİĞER GAZİANTEP LİSELERİ ---
    {
        ad: "Hamiyet İbrahim Gözer Anadolu Lisesi",
        ilce: "Şehitkamil",
        kurulus: "2005",
        kademe: "lise",
        oneCikan: false,
        branslar: ["Voleybol", "Güreş", "Futsal"],
        tarihce: "Şehitkamil ilçesinde eğitim veren Hamiyet İbrahim Gözer Anadolu Lisesi, voleybol, güreş ve futsal branşlarındaki enerjik okul takımlarıyla il müsabakalarında düzenli olarak yer alır.",
        basarilar: "Voleybol Genç Kızlar Çeyrek Finalisti • Güreş İl Derecesi"
    },
    {
        ad: "Hayri Akınal Anadolu Lisesi",
        ilce: "Şehitkamil",
        kurulus: "1998",
        kademe: "lise",
        oneCikan: false,
        branslar: ["Futbol", "Güreş", "Hentbol"],
        tarihce: "Şehitkamil bölgesinin köklü okullarından olan Hayri Akınal A.L., özellikle hentbol, güreş ve futbol takımlarıyla turnuvalarda boy göstermektedir.",
        basarilar: "Hentbol İl 2.'si • Güreş Madalya Dereceleri"
    },
    {
        ad: "Fitnat Nuri Tekerekoğlu Anadolu Lisesi",
        ilce: "Şehitkamil",
        kurulus: "1994",
        kademe: "lise",
        oneCikan: false,
        branslar: ["Voleybol", "Basketbol", "Okçuluk"],
        tarihce: "1994'ten bu yana eğitim veren okul, kız voleybol ve geleneksel okçuluk kulüpleriyle Gaziantep okul sporlarında aktif rol oynamaktadır.",
        basarilar: "Geleneksel Okçuluk İl Derecesi"
    },
    {
        ad: "Gaziantep İMKB Anadolu Lisesi",
        ilce: "Şahinbey",
        kurulus: "2000",
        kademe: "lise",
        oneCikan: false,
        branslar: ["Futbol", "Voleybol", "Masa Tenisi"],
        tarihce: "Şahinbey ilçesinin önde gelen anadolu liselerinden biri olup okul sporları takım müsabakalarına aktif katılım sağlamaktadır.",
        basarilar: "Futsal İlçe 2.'si"
    },
    {
        ad: "Şehitkamil Anadolu Lisesi",
        ilce: "Şehitkamil",
        kurulus: "1996",
        kademe: "lise",
        oneCikan: false,
        branslar: ["Futbol", "Basketbol", "Atletizm"],
        tarihce: "Şehitkamil ilçesinde spor kültürü güçlü okullardan biri olup gençler futbol ve basketbol liglerinde düzenli mücadele eder.",
        basarilar: "Futbol Yıldızlar Grup 1.'si"
    },
    {
        ad: "Şahinbey Anadolu Lisesi",
        ilce: "Şahinbey",
        kurulus: "1999",
        kademe: "lise",
        oneCikan: false,
        branslar: ["Voleybol", "Hentbol", "Atletizm"],
        tarihce: "Şahinbey ilçesindeki okul sporları organizasyonlarında özellikle hentbol ve atletizm takımlarıyla dikkat çekmektedir.",
        basarilar: "Atletizm İl 3.'sü"
    },
    {
        ad: "Mehmet Rüştü Uzel MTAL",
        ilce: "Şahinbey",
        kurulus: "1943",
        kademe: "lise",
        oneCikan: false,
        branslar: ["Futbol", "Güreş", "Boks", "Atletizm"],
        tarihce: "1943 yılında kurulan köklü mesleki ve teknik anadolu lisesi, özellikle futbol, boks ve güreş branşlarında Gaziantep'in güçlü okullarındandır.",
        basarilar: "Güreş & Boks Gençler İl Madalyaları"
    },
    {
        ad: "İslahiye Anadolu Lisesi",
        ilce: "İslahiye",
        kurulus: "1995",
        kademe: "lise",
        oneCikan: false,
        branslar: ["Futbol", "Kros", "Bocce"],
        tarihce: "İslahiye'nin en eski anadolu liselerinden biri olan okul, uzun mesafe kros koşuları ve bocce branşında önemli başarılara imza atmıştır.",
        basarilar: "Kros İl 3.'sü • İslahiye Futbol 1.'si"
    },
    {
        ad: "Oğuzeli Anadolu Lisesi",
        ilce: "Oğuzeli",
        kurulus: "2004",
        kademe: "lise",
        oneCikan: false,
        branslar: ["Futbol", "Voleybol", "Güreş"],
        tarihce: "Oğuzeli ilçesini Gaziantep il müsabakalarında temsil eden okul, güreş ve futsalda başarılı genç sporcular yetiştirmektedir.",
        basarilar: "Oğuzeli İlçe Futsal Şampiyonu"
    },
    {
        ad: "Nurdağı Anadolu Lisesi",
        ilce: "Nurdağı",
        kurulus: "2007",
        kademe: "lise",
        oneCikan: false,
        branslar: ["Futbol", "Masa Tenisi", "Bocce"],
        tarihce: "Nurdağı ilçesinin önde gelen lisesi, okul sporları aracılığıyla gençlerin sosyal ve sportif gelişimine öncülük etmektedir.",
        basarilar: "Bocce İlçe 1.'si"
    },
    {
        ad: "Araban Anadolu Lisesi",
        ilce: "Araban",
        kurulus: "2005",
        kademe: "lise",
        oneCikan: false,
        branslar: ["Voleybol", "Atletizm", "Futsal"],
        tarihce: "Araban ilçesinden her yıl il finallerine atletizm ve voleybol takımları gönderen köklü bir eğitim kurumudur.",
        basarilar: "Atletizm 1500m İl Derecesi"
    },

    // --- KOLEJLER & ÖZEL OKULLAR ---
    {
        ad: "Gaziantep Doğa Koleji",
        ilce: "Şehitkamil",
        kurulus: "2012",
        kademe: "kolej",
        oneCikan: false,
        branslar: ["Basketbol", "Voleybol", "Yüzme", "Jimnastik"],
        tarihce: "İlkokul, ortaokul ve lise kademelerinde eğitim veren Gaziantep Doğa Koleji, modern kapalı spor salonlarıyla basketbol ve yüzmede öne çıkmaktadır.",
        basarilar: "Yıldızlar Basketbol İl 2.'si • Yüzme Madalyaları"
    },
    {
        ad: "Gaziantep Bahçeşehir Koleji",
        ilce: "Şehitkamil",
        kurulus: "2013",
        kademe: "kolej",
        oneCikan: false,
        branslar: ["Basketbol", "Satranç", "Voleybol", "Tenis"],
        tarihce: "Gaziantep kampüsünde tüm kademelerde eğitim sunan Bahçeşehir Koleji, okul sporları takımları ve satranç kulübüyle turnuvalarda aktif rol alır.",
        basarilar: "Satranç Küçükler İl 1.'si • Tenis Derecesi"
    },
    {
        ad: "TED Gaziantep Koleji",
        ilce: "Şehitkamil",
        kurulus: "2014",
        kademe: "kolej",
        oneCikan: false,
        branslar: ["Yüzme", "Tenis", "Voleybol", "Basketbol"],
        tarihce: "Türk Eğitim Derneği geleneğiyle Gaziantep'te eğitim veren TED Koleji, ilkokuldan liseye tüm yaş gruplarında spor kulüpleriyle turnuvalara katılır.",
        basarilar: "Tenis Gençler İl Şampiyonu • Yüzme Dereceleri"
    },
    {
        ad: "Gaziantep Bilfen Koleji",
        ilce: "Şehitkamil",
        kurulus: "2016",
        kademe: "kolej",
        oneCikan: false,
        branslar: ["Yüzme", "Jimnastik", "Satranç", "Voleybol"],
        tarihce: "Modern kampüs ve yüzme havuzu olanaklarıyla ilkokul ve ortaokul kategorilerinde yüzme, cimnastik ve satranç branşlarında sporcu yetiştirir.",
        basarilar: "Cimnastik Küçükler İl Derecesi"
    },
    {
        ad: "Gaziantep Final Okulları",
        ilce: "Şahinbey",
        kurulus: "2014",
        kademe: "kolej",
        oneCikan: false,
        branslar: ["Futsal", "Voleybol", "Masa Tenisi"],
        tarihce: "Şahinbey ve Şehitkamil'de eğitim veren Final Okulları, ortaokul ve lise takımlarıyla futsal ve masa tenisi liglerinde mücadele etmektedir.",
        basarilar: "Masa Tenisi İl Çeyrek Finalisti"
    },
    {
        ad: "Rasyonel Koleji",
        ilce: "Şehitkamil",
        kurulus: "2015",
        kademe: "kolej",
        oneCikan: false,
        branslar: ["Güreş", "Yüzme", "Okçuluk"],
        tarihce: "Bireysel olimpik sporlara verdiği destekle öne çıkan Rasyonel Koleji, yüzme ve okçuluk kulüpleriyle turnuvalarda yer almaktadır.",
        basarilar: "Okçuluk Gençler İl 2.'si"
    },

    // --- ORTAOKULLAR ---
    {
        ad: "Mustafa Gürbüz Necat Bayel Ortaokulu",
        ilce: "Şehitkamil",
        kurulus: "1999",
        kademe: "ortaokul",
        oneCikan: false,
        branslar: ["Voleybol", "Futbol", "Atletizm", "Satranç"],
        tarihce: "Şehitkamil'in en büyük ve başarılı ortaokullarından biri olup Yıldızlar ve Küçükler kategorilerinde her yıl il finallerinde boy göstermektedir.",
        basarilar: "Yıldızlar Voleybol İl 1.'si • Atletizm Takım Derecesi"
    },
    {
        ad: "Emine Fevzi Uslu Ortaokulu",
        ilce: "Şehitkamil",
        kurulus: "2002",
        kademe: "ortaokul",
        oneCikan: false,
        branslar: ["Basketbol", "Voleybol", "Masa Tenisi"],
        tarihce: "İbrahimli bölgesindeki güçlü spor kültürüyle Yıldızlar basketbol ve voleybol liglerinde düzenli derece elde eden ortaokuldur.",
        basarilar: "Yıldızlar Basketbol İlçe 1.'si"
    },
    {
        ad: "25 Aralık Ortaokulu",
        ilce: "Şahinbey",
        kurulus: "1975",
        kademe: "ortaokul",
        oneCikan: false,
        branslar: ["Futbol", "Hentbol", "Kros", "G.Ç.O"],
        tarihce: "Gaziantep'in kurtuluş tarihini adını taşıyan köklü ortaokul, futbol, hentbol ve geleneksel çocuk oyunları şenliklerinde aktiftir.",
        basarilar: "Hentbol Yıldızlar İl 2.'si"
    },
    {
        ad: "Mehmet Akif Ersoy Ortaokulu",
        ilce: "Şahinbey",
        kurulus: "1988",
        kademe: "ortaokul",
        oneCikan: false,
        branslar: ["Futsal", "Güreş", "Badminton"],
        tarihce: "Şahinbey ilçesinde eğitim veren okul, badminton ve güreş branşlarında yıldız sporcular yetiştirmektedir.",
        basarilar: "Badminton Yıldızlar İl Derecesi"
    },
    {
        ad: "Mütercim Asım Ortaokulu",
        ilce: "Şehitkamil",
        kurulus: "1991",
        kademe: "ortaokul",
        oneCikan: false,
        branslar: ["Voleybol", "Satranç", "Bocce"],
        tarihce: "Şehitkamil'in köklü ortaokullarından biri olup satranç ve bocce il müsabakalarında okulunu başarıyla temsil etmektedir.",
        basarilar: "Bocce Yıldızlar İl 3.'sü"
    },
    {
        ad: "Nizip Cumhuriyet Ortaokulu",
        ilce: "Nizip",
        kurulus: "1982",
        kademe: "ortaokul",
        oneCikan: false,
        branslar: ["Futbol", "Voleybol", "Atletizm"],
        tarihce: "Nizip ilçesinin en eski ortaokullarından biri olup ilçe birinciliklerinden Gaziantep il finallerine sporcu göndermektedir.",
        basarilar: "Nizip Yıldızlar Futbol Şampiyonu"
    },

    // --- İLKOKULLAR (İFET & G.Ç.O) ---
    {
        ad: "Akyol İlkokulu",
        ilce: "Şahinbey",
        kurulus: "1927",
        kademe: "ilkokul",
        oneCikan: false,
        branslar: ["İFET", "G.Ç.O", "Satranç", "Jimnastik"],
        tarihce: "1927'de kurulan Gaziantep'in en tarihi ilkokullarından Akyol İlkokulu, İFET ve Geleneksel Çocuk Oyunları şenliklerinin en renkli katılımcılarındandır.",
        basarilar: "G.Ç.O Mendil Kapmaca Şahinbey 1.'si"
    },
    {
        ad: "100. Yıl İlkokulu",
        ilce: "Şehitkamil",
        kurulus: "1981",
        kademe: "ilkokul",
        oneCikan: false,
        branslar: ["İFET", "G.Ç.O", "Yüzme", "Satranç"],
        tarihce: "Şehitkamil ilçesinde eğitim veren 100. Yıl İlkokulu, minikler satranç ve geleneksel çocuk oyunları turnuvalarında aktif takımlara sahiptir.",
        basarilar: "Minikler Satranç İl Derecesi"
    },
    {
        ad: "Atatürk İlkokulu",
        ilce: "Şahinbey",
        kurulus: "1938",
        kademe: "ilkokul",
        oneCikan: false,
        branslar: ["İFET", "G.Ç.O", "Jimnastik"],
        tarihce: "Köklü geçmişiyle Gaziantep'in merkez ilkokullarından olan Atatürk İlkokulu, ilkokul fiziksel etkinlikleri ve yakan top şenliklerinde yer almaktadır.",
        basarilar: "G.Ç.O Kaleli Yakan Top İlçe Derecesi"
    },
    {
        ad: "Cumhuriyet İlkokulu",
        ilce: "Şehitkamil",
        kurulus: "1955",
        kademe: "ilkokul",
        oneCikan: false,
        branslar: ["İFET", "G.Ç.O", "Satranç"],
        tarihce: "Şehitkamil'deki temel eğitim kurumlarından olan Cumhuriyet İlkokulu, çocukların spora ilk adımını attığı İFET etkinliklerinde her yıl yer alır.",
        basarilar: "İFET Şenlik Katılım Ödülü"
    },
    {
        ad: "Karataş İlkokulu",
        ilce: "Şahinbey",
        kurulus: "2001",
        kademe: "ilkokul",
        oneCikan: false,
        branslar: ["İFET", "G.Ç.O", "Atletizm"],
        tarihce: "Karataş bölgesinin kalabalık ve dinamik ilkokulu olup, geleneksel çocuk oyunları ilçe finallerinde güçlü takımlar çıkarmaktadır.",
        basarilar: "G.Ç.O Yağ Satarım Şahinbey Derecesi"
    },
    {
        ad: "Nizip İstiklal İlkokulu",
        ilce: "Nizip",
        kurulus: "1968",
        kademe: "ilkokul",
        oneCikan: false,
        branslar: ["İFET", "G.Ç.O", "Satranç"],
        tarihce: "Nizip ilçesinin köklü ilkokullarından olup ilkokul fiziksel etkinlikleri ve çocuk oyunları şenliklerinde ilçeyi temsil etmektedir.",
        basarilar: "Nizip G.Ç.O Şenlik 1.'si"
    },
    {
        ad: "Hacı Firdevs Konukoğlu İlkokulu",
        ilce: "Şehitkamil",
        kurulus: "2008",
        kademe: "ilkokul",
        oneCikan: false,
        branslar: ["İFET", "G.Ç.O", "Satranç", "Jimnastik"],
        tarihce: "Şehitkamil ilçesinde eğitim veren Hacı Firdevs Konukoğlu İlkokulu, İFET ve Geleneksel Çocuk Oyunları şenliklerine aktif katılım sağlamaktadır.",
        basarilar: "Şehitkamil İFET & G.Ç.O Katılım Ödülü"
    },
    {
        ad: "Hayri Akınal Ortaokulu",
        ilce: "Şehitkamil",
        kurulus: "1998",
        kademe: "ortaokul",
        oneCikan: false,
        branslar: ["Futbol", "Voleybol", "Güreş", "Atletizm"],
        tarihce: "Şehitkamil bölgesinde eğitim veren Hayri Akınal Ortaokulu, Küçükler ve Yıldızlar kategorilerinde aktif okul sporları takımlarına sahiptir.",
        basarilar: "Yıldızlar Futbol & Güreş İlçe Dereceleri"
    }
];

const kademeIsimleri = {
    ilkokul: "İlkokul",
    ortaokul: "Ortaokul",
    lise: "Lise",
    kolej: "Kolej & Özel"
};

let seciliKademe = "hepsi"; // Şu an seçili olan kademe filtresi
let aktifOkulListesi = tumOkullar.filter(o => o.oneCikan === true);
let tumGaziantepOkullari = [...tumOkullar]; // Overpass API'den gelen yüzlerce Gaziantep okulu buraya eklenecek
let overpassYuklendi = false;
let aramaZamanlayici = null;

// Türkçe karakterleri ve yanlışlıkla çift yazılan harfleri (örn: "ilkokull" -> "ilkokul") normalize eder
function metinTemizle(metin) {
    return (metin || '')
        .toLocaleLowerCase('tr-TR')
        .replace(/ı/g, 'i')
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c')
        .replace(/(.)\1+/g, '$1') // Çift basılan harfleri tek harfe indirger (ilkokull -> ilkokul)
        .trim();
}

// API'den gelen okulun isminden kademesini otomatik tahmin eder
function kademeTahminEt(okulAdi) {
    const ad = (okulAdi || '').toLocaleLowerCase('tr-TR');
    if (ad.includes('kolej') || ad.includes('özel')) return 'kolej';
    if (ad.includes('ilkokul') || ad.includes('ilk okul') || ad.includes('ilköğretim')) return 'ilkokul';
    if (ad.includes('ortaokul') || ad.includes('orta okul')) return 'ortaokul';
    return 'lise';
}

// Arka planda Overpass API'den Gaziantep sınırlarındaki TÜM gerçek okulları (amenity=school) tek seferde çeker
async function gaziantepOkullariniYukle() {
    if (overpassYuklendi) return;
    try {
        // Sadece Gaziantep koordinatları içindeki resmi "amenity=school" (okul) kayıtlarını ister (kebapçı/sokak asla gelmez!)
        const sorgu = `[out:json][timeout:18];(node["amenity"="school"](36.65,36.50,37.45,38.15);way["amenity"="school"](36.65,36.50,37.45,38.15););out tags;`;
        const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(sorgu)}`;

        const cevap = await fetch(url);
        if (!cevap.ok) return;
        const veri = await cevap.json();

        const gelenOkullar = (veri.elements || [])
            .filter(el => el.tags && el.tags.name)
            .map(el => {
                const okulAdi = el.tags.name.trim();
                const ilce = el.tags['addr:district'] || el.tags['addr:suburb'] || el.tags['addr:city'] || "Gaziantep";
                const kademe = kademeTahminEt(okulAdi);
                const branslar = kademe === 'ilkokul'
                    ? ["İFET", "G.Ç.O", "Satranç"]
                    : ["Okul Sporları", "İl Müsabakaları"];

                return {
                    ad: okulAdi,
                    ilce: ilce,
                    kurulus: "MEB • Gaziantep",
                    kademe: kademe,
                    oneCikan: false,
                    branslar: branslar,
                    tarihce: `${okulAdi}, Gaziantep ${ilce} bölgesinde eğitim veren ve Gaziantep Okul Sporları müsabakalarına katılan eğitim kurumudur.`,
                    basarilar: "Gaziantep Okul Sporları Aktif Katılımcı Okulu"
                };
            });

        // Tekrar eden isimleri engelleyerek ana havuza ekle
        gelenOkullar.forEach(yeni => {
            const varMi = tumGaziantepOkullari.some(
                mevcut => metinTemizle(mevcut.ad) === metinTemizle(yeni.ad)
            );
            if (!varMi) tumGaziantepOkullari.push(yeni);
        });

        overpassYuklendi = true;

        // Eğer kullanıcı o sırada bir şey yazdıysa sonuçları anında tazele
        const input = document.getElementById('okulAramaInput');
        if (input && input.value.trim() !== '') {
            okulAra();
        }
    } catch (hata) {
        // Overpass geçici meşgulse sessizce devam et, dahili liste + Nominatim yedek çalışır
    }
}

// Sayfa açıldığında Gaziantep'in tüm okullarını arka planda sessizce hazırla
gaziantepOkullariniYukle();

// Kademe butonlarına (İlkokul, Ortaokul, Lise, Kolej) tıklanınca çalışır
function kademeFiltrele(kademe, tiklananButon) {
    seciliKademe = kademe;

    if (tiklananButon) {
        document.querySelectorAll('.kademe-btn').forEach(btn => btn.classList.remove('aktif'));
        tiklananButon.classList.add('aktif');
    }

    okulAra();
}

function okulAra() {
    const inputElemani = document.getElementById('okulAramaInput');
    if (!inputElemani) return;

    const aramaMetni = inputElemani.value.trim();
    const sayacKutusu = document.getElementById('sonucSayisi');

    // Arama kutusu BOŞSA:
    if (aramaMetni === '') {
        if (seciliKademe === 'hepsi') {
            aktifOkulListesi = tumOkullar.filter(o => o.oneCikan === true);
            if (sayacKutusu) {
                sayacKutusu.innerText = `Gaziantep'in öne çıkan ${aktifOkulListesi.length} büyük okulu • İlkokul, Ortaokul, Lise ve Kolejler için yukarıdan seçin veya arayın`;
            }
        } else {
            aktifOkulListesi = tumGaziantepOkullari.filter(o => o.kademe === seciliKademe).slice(0, 24);
            if (sayacKutusu) {
                sayacKutusu.innerText = `Gaziantep ${kademeIsimleri[seciliKademe]} kategorisinde okullar listeleniyor • İsme göre arama yapabilirsiniz`;
            }
        }
        okullariEkranaCiz(aktifOkulListesi);
        return;
    }

    // Kısaltma ve eşanlamlı eşleştirme (meslek <-> MTAL / mesleki / teknik, imam <-> AİHL vb.)
    const esAnlamli = (metin) => {
        let sonuc = metinTemizle(metin);
        if (sonuc.includes('mtal') || sonuc.includes('mesleki') || sonuc.includes('teknik') || sonuc.includes('endustri')) {
            sonuc += ' meslek mesleki teknik mtal lise';
        }
        if (sonuc.includes('aihl') || sonuc.includes('imam')) {
            sonuc += ' imam hatip aihl lise';
        }
        return sonuc;
    };

    // Yazım hatası ve Türkçe karakter toleranslı kelime kelime arama
    const arananKelimeler = metinTemizle(aramaMetni)
        .replace(/lisesi/g, 'lise')
        .replace(/ilkokulu/g, 'ilkokul')
        .replace(/ortaokulu/g, 'ortaokul')
        .split(/\s+/)
        .filter(Boolean);

    const yerelSonuclar = tumGaziantepOkullari.filter(okul => {
        const kademeUygun = seciliKademe === 'hepsi' || okul.kademe === seciliKademe;
        const okulTamMetin = esAnlamli(`${okul.ad} ${okul.ilce} ${kademeIsimleri[okul.kademe] || ''}`);
        // Kullanıcının yazdığı TÜM kelimeler okulun adında/ilçesinde/kademesinde geçiyorsa eşleştir
        const metinUygun = arananKelimeler.every(kelime => okulTamMetin.includes(kelime));
        return kademeUygun && metinUygun;
    });

    // Limit kaldırıldı: Eşleşen TÜM Gaziantep okulları listelenir
    aktifOkulListesi = yerelSonuclar;
    okullariEkranaCiz(aktifOkulListesi);

    if (sayacKutusu) {
        sayacKutusu.innerText = `"${aramaMetni}" için Gaziantep genelinde ${yerelSonuclar.length} okul bulundu`;
    }

    // Eğer sonuç azsa (< 4), yedek olarak Nominatim API'ye de Gaziantep sınırları içinde sor
    clearTimeout(aramaZamanlayici);
    if (yerelSonuclar.length < 4) {
        aramaZamanlayici = setTimeout(() => {
            canliOkulApiArama(aramaMetni, yerelSonuclar);
        }, 450);
    }
}

async function canliOkulApiArama(aramaMetni, yerelSonuclar) {
    const sayacKutusu = document.getElementById('sonucSayisi');
    const okulKelimeleri = ['lise', 'okul', 'kolej', 'eğitim', 'imam hatip', 'fen', 'anadolu', 'meslek', 'ortaokul', 'ilkokul'];

    // Kullanıcı zaten okul/lise/ilkokul/ortaokul/kolej yazdıysa sonuna tekrar "okul" EKLEME!
    const temizArama = metinTemizle(aramaMetni);
    const zatenOkulYazdi = ['okul', 'lise', 'kolej'].some(k => temizArama.includes(k));
    const sorguMetni = zatenOkulYazdi ? aramaMetni : `${aramaMetni} okul`;

    try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=10&countrycodes=tr&viewbox=36.5,37.45,38.15,36.65&bounded=1&q=${encodeURIComponent(sorguMetni)}`;
        const cevap = await fetch(url);
        const veriler = await cevap.json();

        const apiOkullari = veriler
            .filter(item => {
                const il = (item.address?.province || item.address?.state || '').toLocaleLowerCase('tr-TR');
                const ad = (item.name || item.display_name.split(',')[0]).toLocaleLowerCase('tr-TR');
                const okulMu = item.type === 'school' || (item.class === 'amenity' && okulKelimeleri.some(k => ad.includes(k)));
                return il.includes('gaziantep') && okulMu;
            })
            .map(item => {
                const kisaAd = item.name || item.display_name.split(',')[0];
                const ilce = item.address?.town || item.address?.county || item.address?.suburb || "Gaziantep";
                const tahminKademe = kademeTahminEt(kisaAd);
                const varsayilanBrans = tahminKademe === 'ilkokul'
                    ? ["İFET", "G.Ç.O", "Satranç"]
                    : ["Okul Sporları", "İl Müsabakaları"];

                return {
                    ad: kisaAd,
                    ilce: ilce,
                    kurulus: "MEB • Gaziantep",
                    kademe: tahminKademe,
                    branslar: varsayilanBrans,
                    tarihce: `Adres: ${item.display_name}. Gaziantep İl Milli Eğitim Müdürlüğü ve Okul Sporları kapsamında faaliyet gösteren eğitim kurumu.`,
                    basarilar: "Gaziantep Okul Sporları Aktif Katılımcı Okulu"
                };
            })
            .filter(okul => seciliKademe === 'hepsi' || okul.kademe === seciliKademe);

        const birlesik = [...yerelSonuclar];
        apiOkullari.forEach(apiOkul => {
            const zatenVar = birlesik.some(o => metinTemizle(o.ad) === metinTemizle(apiOkul.ad));
            if (!zatenVar) birlesik.push(apiOkul);
        });

        aktifOkulListesi = birlesik;
        if (sayacKutusu) {
            sayacKutusu.innerText = `"${aramaMetni}" için Gaziantep genelinde ${birlesik.length} okul bulundu`;
        }
        okullariEkranaCiz(aktifOkulListesi);
    } catch (hata) {
        // Sessizce mevcut sonuçlarda kal
    }
}

function okullariEkranaCiz(liste) {
    const okulKutusu = document.getElementById('okulListesiKutusu');
    if (!okulKutusu) return;

    okulKutusu.innerHTML = '';

    if (liste.length === 0) {
        okulKutusu.innerHTML = '<p style="color: #5c6066; font-size: 14px; grid-column: 1/-1;">Aradığınız kriterlere uygun Gaziantep okulu bulunamadı.</p>';
        return;
    }

    liste.forEach((okul, index) => {
        const bransEtiketleri = okul.branslar.map(b => `<span class="etiket-brans">${b}</span>`).join('');
        const kademeYazi = kademeIsimleri[okul.kademe] || "Okul";

        okulKutusu.innerHTML += `
            <div class="okul-karti" onclick="okulDetayAc(${index})">
                <div>
                    <span class="okul-kademe-rozet">${kademeYazi}</span>
                    <h4><i class="fa-solid fa-graduation-cap"></i> ${okul.ad}</h4>
                    <span class="etiket-ilce"><i class="fa-solid fa-location-dot"></i> ${okul.ilce} • ${okul.kurulus}</span>
                </div>
                <div class="okul-etiketleri">
                    ${bransEtiketleri}
                </div>
            </div>
        `;
    });
}

// Tıklanan okulun detay penceresini (Modal) açar
function okulDetayAc(index) {
    const okul = aktifOkulListesi[index];
    if (!okul) return;

    document.getElementById('modalIlce').innerText = okul.ilce;
    document.getElementById('modalKurulus').innerText = `Kuruluş: ${okul.kurulus}`;
    document.getElementById('modalOkulAdi').innerText = okul.ad;
    document.getElementById('modalTarihce').innerText = okul.tarihce;
    document.getElementById('modalBasarilar').innerText = okul.basarilar;
    document.getElementById('modalBranslar').innerHTML = okul.branslar
        .map(b => `<span class="etiket-brans">${b}</span>`)
        .join('');

    // classList.add('acik'): CSS'te display: flex yapan 'acik' sınıfını ekleyerek pencereyi gösterir
    document.getElementById('okulModal').classList.add('acik');
}

function okulDetayKapat() {
    // classList.remove('acik'): 'acik' sınıfını kaldırarak pencereyi gizler
    document.getElementById('okulModal').classList.remove('acik');
}

// Pencerenin dışındaki koyu arka plana tıklanınca kapatır
function modalDisTiklama(event) {
    if (event.target.id === 'okulModal') okulDetayKapat();
}

// addEventListener('keydown'): Klavyeden bir tuşa basıldığında dinler; ESC ise pencereyi kapatır
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') okulDetayKapat();
});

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
// ===================================================
// 10. İFET, G.Ç.O, O.S.K & DUYURU DETAY PENCERELERİ
// ===================================================
// Obje (Sözlük) yapısı: Anahtar kelimeye ('ifet', 'gco', 'osk') göre bilgileri düzenli saklar
const projeDetaylari = {
    ifet: {
        etiket: "İLKOKUL FİZİKSEL ETKİNLİKLERİ",
        alt: "1. - 4. Sınıflar",
        baslik: "İFET (İlkokul Fiziksel Etkinlikleri) Programı",
        aciklama: "İlkokul çağındaki çocukların denge, koordinasyon, çeviklik ve takım ruhunu eğlenerek geliştirmesi amacıyla MEB ve GSB iş birliğiyle düzenlenen resmi oyun etkinlikleridir.",
        vurgu: "Katılım: Tüm Gaziantep İlkokulları • Esame listesi okul müdürlüğü onaylıdır",
        maddeler: ["1-4. Sınıflar", "Eğitsel Oyunlar", "Ücretsiz Katılım", "Şenlik Madalyası"]
    },
    gco: {
        etiket: "GELENEKSEL ÇOCUK OYUNLARI",
        alt: "İlçe & İl Şenlikleri",
        baslik: "G.Ç.O (Geleneksel Çocuk Oyunları) Şenlikleri",
        aciklama: "Kültürel mirasımız olan mendil kapmaca, yağ satarım bal satarım, seksek ve kaleli yakan top oyunlarının okullar arası şenlik formatında oynanmasını sağlar.",
        vurgu: "Oyunlar: Mendil Kapmaca • Kaleli Yakan Top • Yağ Satarım • Tombik",
        maddeler: ["İlkokul & Ortaokul", "Karma Takımlar", "İlçe Finalleri", "Gaziantep İl Şenliği"]
    },
    osk: {
        etiket: "OKUL SPOR KULÜPLERİ",
        alt: "GSB & MEB Resmi",
        baslik: "O.S.K (Okul Spor Kulübü) Kurulum & Destek",
        aciklama: "Her okulun kendi resmi spor kulübünü kurarak malzeme desteği almasını, yerel liglere katılmasını ve lisanslı sporcu sayısını artırmasını sağlayan bakanlık modelidir.",
        vurgu: "Başvuru: e-Devlet & GSB Spor Bilgi Sistemi üzerinden okul müdürlüğü yapar",
        maddeler: ["Tüzük Örneği", "Malzeme Desteği", "Lisans İşlemleri", "Bakanlık Onaylı"]
    }
};

// Karttaki onclick="projeDetayAc('ifet')" çağrılınca bu fonksiyon çalışır ve ortak modalı doldurur
function projeDetayAc(kod) {
    // projeDetaylari[kod]: Gelen 'ifet', 'gco' veya 'osk' anahtarına karşılık gelen bilgiyi çeker
    const bilgi = projeDetaylari[kod];
    if (!bilgi) return;

    document.getElementById('modalIlce').innerText = bilgi.etiket;
    document.getElementById('modalKurulus').innerText = bilgi.alt;
    document.getElementById('modalOkulAdi').innerText = bilgi.baslik;
    document.getElementById('modalTarihce').innerText = bilgi.aciklama;
    document.getElementById('modalBasarilar').innerText = bilgi.vurgu;
    document.getElementById('modalBranslar').innerHTML = bilgi.maddeler
        .map(m => `<span class="etiket-brans">${m}</span>`)
        .join('');

    document.getElementById('okulModal').classList.add('acik');
}

// Tüm duyuru satırlarını (li) bul ve her biri için (forEach) tıklama olayı (click) ekle
document.querySelectorAll('.duyuru-listesi li').forEach(satir => {
    satir.style.cursor = 'pointer'; // Fare üstüne gelince el işareti çıksın

    // addEventListener('click', ...): Kullanıcı bu duyuru satırına tıkladığı an içindeki kodları çalıştırır
    satir.addEventListener('click', () => {
        // ?.innerText: Eleman varsa içindeki yazıyı alır, yoksa hata vermeden boş ('') bırakır
        const gun = satir.querySelector('.gun')?.innerText || '';
        const ay = satir.querySelector('.ay')?.innerText || '';
        const baslik = satir.querySelector('h4')?.innerText || '';
        const ozet = satir.querySelector('p')?.innerText || '';

        document.getElementById('modalIlce').innerText = "RESMİ DUYURU";
        document.getElementById('modalKurulus').innerText = `${gun} ${ay} 2026`;
        document.getElementById('modalOkulAdi').innerText = baslik;
        document.getElementById('modalTarihce').innerText = `${ozet} Detaylı müsabaka takvimi, esame teslim saatleri ve salon görevlendirmeleri Gaziantep İl Tertip Komitesi tarafından okul müdürlüklerine bildirilmiştir.`;
        document.getElementById('modalBasarilar').innerText = "Gaziantep Gençlik ve Spor İl Müdürlüğü • Okul Sporları Şubesi";
        document.getElementById('modalBranslar').innerHTML = `<span class="etiket-brans">Resmi Bildirim</span><span class="etiket-brans">2026-2027 Sezonu</span>`;

        document.getElementById('okulModal').classList.add('acik');
    });
});

// ===================================================
// 11. SCROLL REVEAL (KAYDIKÇA BÖLÜMLER YUMUŞAKÇA GELSİN)
// ===================================================
function scrollRevealBaslat() {
    // Animasyon uygulanacak tüm bölümleri ve kartları virgülle ayırarak seçiyoruz
    const hedefler = document.querySelectorAll('#fixture, #projeler, #Documents, #Schools, #istatistikAlani, .kart, .proje-karti, .belge-karti');

    // Başlangıçta hepsine 'gizli-gel' sınıfı ver (görünmez ve 28px aşağıda beklerler)
    hedefler.forEach(el => el.classList.add('gizli-gel'));

    // IntersectionObserver (Görünürlük Gözlemcisi): Elemanların ekrana girip girmediğini takip eder
    const izleyici = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            // isIntersecting: Eleman şu an kullanıcının gördüğü ekran alanına girdiyse true olur
            if (entry.isIntersecting) {
                entry.target.classList.add('gorundu'); // Yumuşakça yukarı kayıp görünür olur
                izleyici.unobserve(entry.target);      // Bir kez göründükten sonra takibi bırak (tarayıcıyı yormaz)
            }
        });
    }, { threshold: 0.1 }); // Elemanın %10'u ekrana girdiği an animasyonu tetikle

    // Her bir hedefi gözlemciye teslim et
    hedefler.forEach(el => izleyici.observe(el));
}
scrollRevealBaslat();

// ===================================================
// 12. GECE / GÜNDÜZ MODU & LOCALSTORAGE (TERCİHİ HATIRLAMA)
// ===================================================
function temaDegistir() {
    // classList.toggle(): 'gece-modu' sınıfı varsa SİLER, yoksa EKLER (aç/kapa anahtarı gibi çalışır)
    const geceMi = document.body.classList.toggle('gece-modu');

    // localStorage.setItem(anahtar, deger): Tarayıcının kalıcı hafızasına kaydeder (sayfa yenilense bile silinmez!)
    // ? 'gece' : 'gunduz' (Üçlü Koşul / Ternary): geceMi doğruysa 'gece', yanlışsa 'gunduz' yazar
    localStorage.setItem('gaziantepTema', geceMi ? 'gece' : 'gunduz');

    temaIkonunuGuncelle(geceMi);
}

function temaIkonunuGuncelle(geceMi) {
    const btn = document.getElementById('temaBtn');
    if (!btn) return;
    // Gece modundaysa güneş ikonu, gündüz modundaysa ay ikonu göster
    btn.innerHTML = geceMi
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
}

// localStorage.getItem(): Sayfa ilk açıldığında tarayıcı hafızasındaki kayıtlı temayı okur
const kayitliTema = localStorage.getItem('gaziantepTema');
if (kayitliTema === 'gece') {
    document.body.classList.add('gece-modu');
    temaIkonunuGuncelle(true);
}
