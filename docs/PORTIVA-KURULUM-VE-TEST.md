# PORTIVA • Güncelleme ve doğrulama

Merkez yaması mevcut puan, değerlendirme, bildirim ve ek teklif sürümünün üzerine uygulanır. Önce GitHub ve Supabase yedeği al. Canlıdan ayrı bir deneme projesinde başla. Eski SQL dosyalarını tekrar çalıştırma. Supabase SQL Editor içinde ZIP dışındaki PORTIVA-Merkez.txt içeriğinin tamamını çalıştır. Sonra dizinleri koruyarak web dosyalarını güncelle. docs ve supabase klasörlerini web sitesinde yayınlamak gerekmez.

Gereken mevcut nesneler arasında portiva.hub, portiva.extra, portiva.staff, pv_review_admin, pv_review_submit, portiva.ref_coupons (05-referans), portiva.riders, portiva.runs, public.product_requests, public.pv_delivery_verification, shipshop_check_admin_access ve shipshop_management_get bulunur. Şema farklıysa hatayı giderene kadar dağıtımı durdur. Veritabanı yöneticisi mevcut RLS ve RPC yetkilerini deneme projesinde kontrol etmeli.

## Web Push • İsteğe bağlı dağıtım

1. Mevcut VAPID anahtarlarını koru. Henüz yoksa güvenilir bir yerel terminalde npx web-push generate-vapid-keys çalıştır. Uygulamalar açık anahtarı pv-push?public=1 üzerinden otomatik alır. Özel anahtarı veya service_role değerini GitHub'a koyma.
2. Supabase Edge Function Secrets alanında PV_PUBLIC ve PV_PRIVATE değerlerine VAPID çiftini, PV_CONTACT değerine mailto: ile başlayan gerçek iletişim adresini, PV_JOB değerine en az 32 rastgele baytlık gizli bir değer ekle.
3. supabase/functions/pv-push/index.ts dosyasını pv-push adıyla dağıt. POST istekleri x-pv-job ile doğrulanır. GET ile sadece açık anahtar paylaşılır. Yalnızca bu fonksiyonun JWT kontrolünü kapat. SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY sunucuda hazır olmalı.
4. Supabase Cron bölümünde dakikada bir HTTP POST ile pv-push fonksiyonunu çalıştır. Gövde {} olsun. x-pv-job başlığında PV_JOB değerini güvenli bir gizli değer deposundan ver. Bunu tarayıcı üzerinden çağırma. Zamanlayıcı kurulmazsa telefonlara bildirim gitmez.
5. HTTPS üzerinden müşteri, admin ve kurye panellerinde ayrı ayrı bildirimleri aç. iPhone'da ana ekrana eklenen uygulamadan dene. Yalnızca izin veren cihazlarda çalışır. Abonelikler role göre ayrılır. Aynı tarayıcıda aynı rol için son abonelik geçerlidir. Ortak cihazda ayrılmadan önce bildirimleri kapat. Bildirimde isim, telefon, kod bulunmaz.
6. Test siparişi oluştur, telefon kilitliyken bildirimi, dokununca açılan hesabı ve izni kapatmayı doğrula. Her çağrıda son 20 dakikadan en fazla 20 okunmamış olay işlenir. Geçici hatalarda tekrarlı bildirim olabilir. Toplu kampanyadan önce kuyruk kapasitesini artır. Canlı bildirim teslimatı doğrulanmadı.

## Yayından önce test

- Müşteri A'nın sepeti müşteri B'ye veya misafire görünmemeli. İki ayrı tarayıcıda aynı hesapla ürün, miktar, fotoğraf, silme ve sipariş sonrasını kontrol et. İki cihazda farklı değişiklikler yap ve hangi sepetin korunacağını seç. Misafir sepeti cihazda kalır. Fotoğraflar dahil en fazla 100 kalem ve 15 milyon JSON karakteri desteklenir. Sunucu veya ağ geçidi daha küçük sınır uygulayabilir. Kaydedildi mesajını bekle.
- Veri tasarrufu otomatik sorgu sıklığını azaltır. Uçuş modunda ödeme ve teslimat onayı yapılamaz. Çevrimdışı kayıt garantisi yoktur.
- Destek talebi aç, yönetici olarak bir kez yanıtla ve başka hesapla içeriğe erişilemediğini doğrula. Bildirim ve destek listeleri son 150 kayıtla sınırlıdır.
- Kampanyayı önce tek deneme hesabına gönder. Ödemede %10 indirimi ve ikinci kullanıma izin verilmediğini kontrol et. Yıldız seçimi kurye hariç doğrulanmış hesapları kapsar. Yönetici hesapları da dahil olabilir. Benzersiz kampanya kodunu tekrar kullanma. Toplu gönderim geri alınamaz.
- Takvimde tarihi girilmiş açık siparişleri kontrol et. İşlem geçmişinde durum değişimi, kurye ataması ve üyeliği, kupon ve destek olaylarını denetle. Önceki olaylar geriye dönük oluşmaz. Yönetici Ayarları içindeki mevcut işlem kaydı korunur.
- Kuryeye teslimat ata, değiştir, eski kuryenin doğrulama yapamadığını kontrol et. Başarılı teslimattan sonra aynı kod tekrar kabul edilmemeli. Geçmiş yalnızca ilgili kuryenin doğruladığı son 100 liman teslimatıdır. Süre ilk gönderimden teslimata kadardır, personel puanı değildir.
- Yayın öncesinde erişim rollerini, dosya depolama kurallarını, oturum iptalini, istek sınırlarını, kayıt saklama ve silme politikasını denetle. Destek mesajlarına gizli bilgi yazılmamalı. Mevcut ilk girişte geçici kod denemelerine ek olarak API hız sınırı uygula. Bu sürüm canlı güvenlik sertifikası veya bağımsız sızma testi değildir.
