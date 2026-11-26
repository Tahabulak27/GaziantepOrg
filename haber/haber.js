// 1) localStorage.getItem(): Ana sayfada seçilen Gece/Gündüz Modu tercihini okur ve bu sayfaya da uygular
if (localStorage.getItem('gaziantepTema') === 'gece') {
    document.body.classList.add('gece-modu'); // CSS'teki gece modu değişkenlerini aktif eder
}

// 2) sessionStorage.getItem(): Ana sayfadan gönderdiğimiz 'seciliHaber' metnini hafızadan geri okur
const kayitliVeri = sessionStorage.getItem('seciliHaber');

// JSON.parse(): Metin olarak saklanan veriyi tekrar kullanabileceğimiz JavaScript objesine (.resim, .baslik vb.) çevirir
// ? ... : null -> Eğer veri varsa objeye çevir, yoksa boş (null) bırak
const haber = kayitliVeri ? JSON.parse(kayitliVeri) : null;

// async: İçinde internetten (API'den) cevap bekleyen 'await' işlemleri olduğu için fonksiyonu asenkron tanımlar
async function haberiYukle() {
    // Eğer kullanıcı doğrudan linkle gelip hiç haber seçmediyse uyarı göster
    if (!haber) {
        document.getElementById('detayBaslik').innerText = "Seçili bir haber bulunamadı.";
        document.getElementById('detayMetin').innerHTML = "<p>Lütfen ana sayfadan Günün Öne Çıkanı kartına tıklayarak tekrar deneyin.</p>";
        return;
    }

    // Seçili haberin fotoğrafını, kategorisini ve başlığını ekrandaki kutulara yerleştir
    document.getElementById('detayResim').src = haber.resim;
    document.getElementById('detayKategori').innerText = haber.kategori || "GAZİANTEP MEB HABER";
    document.getElementById('detayBaslik').innerText = haber.baslik;

    // Eğer haberin gerçek MEB linki varsa "MEB Resmi Sayfasında Aç" butonunu görünür yap ve tam metni çek
    if (haber.link) {
        const resmiBtn = document.getElementById('mebResmiLink');
        resmiBtn.href = haber.link;             // Butonun gideceği adresi MEB linki yap
        resmiBtn.classList.remove('meb-gizli'); // Gizleyen sınıfı kaldırıp butonu görünür yap

        // try / catch: Sunucu yanıt vermezse veya yerel bilgisayarda çalışıyorsa sayfanın çökmesini engeller
        try {
            // encodeURIComponent(): MEB linkindeki özel karakterleri (/, :, ?) güvenli URL formatına çevirir
            // await fetch(): Kendi Vercel backend API'mizden (/api/haberler?url=...) o haberin tam paragraflarını ister
            const cevap = await fetch(`/api/haberler?url=${encodeURIComponent(haber.link)}`);
            const veri = await cevap.json(); // Gelen JSON cevabını JavaScript objesine çevir

            // Eğer API'den haber paragrafları dolu geldiyse her paragrafı <p>...</p> yapıp ekrana bas
            if (veri.icerik && veri.icerik.length > 0) {
                // .map(): Her cümleyi <p> etiketi içine sarar | .join(''): Hepsini tek metin halinde birleştirir
                document.getElementById('detayMetin').innerHTML = veri.icerik
                    .map(p => `<p>${p}</p>`)
                    .join('');
                return; // Gerçek metni bastığımız için aşağıdaki yedek özete inmeden çık
            }
        } catch (err) {
            // Yerel çalışıyorsa veya API yanıt vermezse sessizce aşağıdaki özet metnine geçer
        }
    }

    // Yedek veya özet haber metni (yerel çalışırken veya MEB linki yoksa görünür)
    document.getElementById('detayMetin').innerHTML = `
        <p>${haber.ozet || haber.baslik}</p>
        <p>Gaziantep İl Millî Eğitim Müdürlüğü ve Okul Sporları Şubesi tarafından paylaşılan tüm güncel turnuva, etkinlik ve resmi bildirimleri GaziantepOkul.Org üzerinden anlık olarak takip edebilirsiniz.</p>
    `;
}

// Sayfa açılır açılmaz haberi ekrana yükleyen fonksiyonu çalıştır
haberiYukle();
