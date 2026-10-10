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
let slaytlar = document.querySelectorAll('.slayt');
if (slaytlar.length > 0) {
    slaytlar[0].style.display = 'block';
}
setInterval(otomatikSlayt, 3000);
function otomatikSlayt() {
    resimGecis(1);
}
function resimGecis(yon) {
    slaytlar[slaytSiraNo].style.display = 'none';
        slaytSiraNo = slaytSiraNo + yon;
    if (slaytSiraNo >= slaytlar.length) {
        slaytSiraNo = 0;
    } else if (slaytSiraNo < 0) {
        slaytSiraNo = slaytlar.length - 1;
    }
    slaytlar[slaytSiraNo].style.display = 'block';
}
