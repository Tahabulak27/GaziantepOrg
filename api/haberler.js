export default async function handler(req, res) {
    try {
        // MEB ana sayfasına bağlan
        const mebCevap = await fetch('https://gaziantep.meb.gov.tr/');
        const htmlMetin = await mebCevap.text();

        // Resim ve başlıkları ayıklama bölümü
        const haberler = [];
        const regex = /<div class="swiper-slide news-slide">[\s\S]*?<img src="([^"]+)" alt="([^"]+)"[\s\S]*?<\/div>/g;
        let eslesme;

        while ((eslesme = regex.exec(htmlMetin)) !== null && haberler.length < 5) {
            let resimUrl = eslesme[1];
            if (!resimUrl.startsWith('http')) {
                resimUrl = 'https://gaziantep.meb.gov.tr' + resimUrl;
            }
            const baslik = eslesme[2].replace(/&#039;/g, "'").replace(/&quot;/g, '"');
            haberler.push({ resim: resimUrl, baslik: baslik });
        }

        if (haberler.length === 0) throw new Error('Haberler Bulunamadı');

        res.status(200).json(haberler);
    } catch (error) {
        // MEB'e bağlanamazsa veya yerel çalışıyorsa yedek spor haberleri
        res.status(200).json([
            {
                resim: "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=1200&q=80",
                baslik: "Gaziantep Okullar Arası Voleybol İl Birinciliği Başladı!"
            },
            {
                resim: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80",
                baslik: "2024-2025 Okul Sporları Basketbol Grup Fikstürleri Yayınlandı"
            },
            {
                resim: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80",
                baslik: "Geleneksel Çocuk Oyunları (G.Ç.O) ve İFET Şenlikleri Başlıyor!"
            }
        ]);
    }
}