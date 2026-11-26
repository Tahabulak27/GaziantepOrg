// ===================================================
// VERCEL SERVERLESS BACKEND API: GAZİANTEP MEB HABER BOTU
// export default async function handler(req, res):
// Vercel sunucusunun gelen her isteği (req = istek, res = cevap) karşıladığı ana kapıdır
// ===================================================
export default async function handler(req, res) {

    // ---------------------------------------------------
    // 1) HABER DETAY METNİ İSTEĞİ (?url=https://gaziantep.meb.gov.tr/...)
    // req.query.url: Adres çubuğunun sonuna eklenen ?url=... parametresini okur
    // ---------------------------------------------------
    if (req.query && req.query.url) {
        try {
            const hedefUrl = req.query.url;

            // .startsWith(): Güvenlik kontrolü — sadece gaziantep.meb.gov.tr adresinden veri çekmesine izin verir
            if (!hedefUrl.startsWith('https://gaziantep.meb.gov.tr')) {
                // res.status(400).json(): İsteği yapan tarayıcıya "400 Hatalı İstek" cevabı döner
                return res.status(400).json({ hata: 'Geçersiz adres' });
            }

            // await fetch(): MEB haber sayfasının ham HTML kodunu sunucu üzerinden indirir
            const detayCevap = await fetch(hedefUrl);
            const detayHtml = await detayCevap.text(); // HTML'i düz metin olarak oku

            const paragraflar = [];
            // Regex (Düzenli İfade): HTML içindeki tüm <p>...</p> paragraflarını yakalar
            const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
            let pEslesme;

            // while (... !== null): Sayfadaki tüm paragraflar bitene kadar sırayla hepsini döner
            while ((pEslesme = pRegex.exec(detayHtml)) !== null) {
                // .replace(): Paragraf içindeki HTML etiketlerini ve bozuk karakter kodlarını temizler
                const temiz = pEslesme[1]
                    .replace(/<[^>]+>/g, '')
                    .replace(/&nbsp;/g, ' ')
                    .replace(/&#039;/g, "'")
                    .replace(/&quot;/g, '"')
                    .trim();

                // 45 karakterden uzun olan gerçek haber cümlelerini listeye (.push) ekle
                if (temiz.length > 45) paragraflar.push(temiz);
            }

            // .slice(0, 8): En fazla ilk 8 paragrafı tarayıcıya JSON olarak gönder (200 = Başarılı)
            return res.status(200).json({ icerik: paragraflar.slice(0, 8) });
        } catch (err) {
            return res.status(200).json({ icerik: [] });
        }
    }

    // ---------------------------------------------------
    // 2) ANA SAYFA VİTRİN İSTEĞİ: MEB'den son 6 haberi (resim + başlık + link) çek
    // ---------------------------------------------------
    try {
        const mebCevap = await fetch('https://gaziantep.meb.gov.tr/');
        const htmlMetin = await mebCevap.text();

        const haberler = [];
        // MEB ana sayfasındaki her bir haber slayt kutusunu yakalayan Regex kalıbı
        const slideRegex = /<div class="swiper-slide news-slide">([\s\S]*?)<\/div>/g;
        let eslesme;

        // En fazla 6 haber toplayana kadar tüm slaytları tek tek gez
        while ((eslesme = slideRegex.exec(htmlMetin)) !== null && haberler.length < 6) {
            const parca = eslesme[1]; // Slayt kutusunun iç HTML'i

            // .match(): Slaytın içinden <img src="..." alt="..."> ve <a href="..."> kısımlarını ayıklar
            const imgEslesme = parca.match(/<img[^>]+src="([^"]+)"[^>]*alt="([^"]*)"/i);
            const linkEslesme = parca.match(/<a[^>]+href="([^"]+)"/i);

            // Eğer bu slaytta resim yoksa 'continue' ile bu turu atla, sıradakine geç
            if (!imgEslesme) continue;

            // Resim adresi tam değilse (/meb_iys_dosyalar/... gibi) başına MEB alan adını ekle
            let resimUrl = imgEslesme[1];
            if (!resimUrl.startsWith('http')) {
                resimUrl = 'https://gaziantep.meb.gov.tr' + resimUrl;
            }

            // Haber linki tam değilse başına MEB alan adını ekle
            let haberLink = linkEslesme ? linkEslesme[1] : '';
            if (haberLink && !haberLink.startsWith('http')) {
                haberLink = 'https://gaziantep.meb.gov.tr' + haberLink;
            }

            const baslik = (imgEslesme[2] || 'Gaziantep MEB Güncel Haberi')
                .replace(/&#039;/g, "'")
                .replace(/&quot;/g, '"');

            // Ayıklanan haberi düzenli bir obje olarak haberler listesine ekle
            haberler.push({
                kategori: "GAZİANTEP MEB HABER",
                resim: resimUrl,
                baslik: baslik,
                link: haberLink,
                ozet: `${baslik} — Gaziantep İl Millî Eğitim Müdürlüğü resmi web sitesinde yayımlanan güncel eğitim ve okul sporları haberi.`
            });
        }

        // Eğer hiç haber çekilemediyse 'throw' ile bilinçli hata fırlatıp alttaki catch (yedek haberler) bloğuna geç
        if (haberler.length === 0) throw new Error('Haberler Bulunamadı');

        // Çekilen canlı MEB haberlerini tarayıcıya JSON olarak gönder
        res.status(200).json(haberler);
    } catch (error) {
        // MEB'e erişilemezse sitenin boş kalmaması için yedek spor haberlerini gönder
        res.status(200).json([
            {
                kategori: "VOLEYBOL İL BİRİNCİLİĞİ",
                resim: "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=1200&q=80",
                baslik: "Gaziantep Okullar Arası Voleybol İl Birinciliği Başladı!",
                link: "",
                ozet: "Gaziantep genelindeki tüm ilçelerden katılan lise ve ortaokul voleybol takımları Kamil Ocak Spor Salonu'nda kıyasıya mücadeleye başladı."
            },
            {
                kategori: "BASKETBOL FİKSTÜRÜ",
                resim: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80",
                baslik: "2026-2027 Okul Sporları Basketbol Grup Fikstürleri Yayınlandı",
                link: "",
                ozet: "Gençler ve Yıldızlar kategorilerinde mücadele edecek basketbol takımlarının maç günleri, saatleri ve salon atamaları kesinleşti."
            },
            {
                kategori: "G.Ç.O & İFET ŞENLİKLERİ",
                resim: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80",
                baslik: "Geleneksel Çocuk Oyunları (G.Ç.O) ve İFET Şenlikleri Başlıyor!",
                link: "",
                ozet: "İlkokul öğrencilerimizin mendil kapmaca, yağ satarım ve kaleli yakan top şenlikleri için kayıt ve esame süreci başladı."
            }
        ]);
    }
}
