# PORTIVA — Gelecekte SMS ile otomatik teslimat
Karar: Şimdilik harici kargo teslimatı admin tarafından, kargo firmasının teslimat bildirimi kontrol edilerek tamamlanır. PORTIVA kendi kurye/liman teslimatlarında müşteriye özel altı haneli kod kullanır. SMS otomasyonu bu sürümde uygulanmamıştır.

## Hedef mimari
Şirket SIM kartı → Android yardımcı uygulaması (SMS okuma izni, internet ve arka plan çalışma koşulları) veya gelen SMS destekli kurumsal SMS sağlayıcısı/GSM modem → kimliği doğrulanmış Supabase Edge Function → özel SMS olay tablosu → doğrulama/eşleştirme → sipariş durum geçişi → admin işlem geçmişi ve müşteri bildirimi.

## Uygulama sırası
1. Şirket numarasının kargo gönderilerinde gönderen iletişim numarası olarak kullanılmasını sağla. Her firmada teslimat SMS'i ve takip numarası bulunup bulunmadığını gerçek testlerle doğrula.
2. Android uygulamasını şirket cihazına kur; sadece izinli kargo mesajlarını al, cihaz kimliğini güvenli sakla, TLS kullan, çevrimdışı olayları tekrar gönder. iOS genel SMS erişimi uygun değildir. Alternatif SMS sağlayıcısının gelen SMS desteğini doğrula.
3. Edge Function cihaz kimliğini doğrulasın; servis anahtarı telefona veya web tarayıcısına konmasın. SMS içeriğini sınırlı süre sakla, erişimi yetkili adminlerle sınırla.
4. Firma + takip numarası ile tekil siparişi eşleştir. Aynı takip numarasına birden fazla kayıt varsa manuel inceleme. Gönderen adı tek başına güvenilir değildir; teslimat metni ve mümkünse resmi takip kaydı kontrol edilsin.
5. Sadece Gönderiye Çıktı durumundaki harici kargo siparişleri için teslimat geçişi; dağıtım, başarısız teslimat, iade, şubeye teslim gibi mesajlar tamamlanma sayılmaz. Yüksek tutarlı ve şüpheli siparişlerde admin onayı.
6. Olay kimliği/hash ile tekrar işlemeyi engelle; geçişi sunucuda atomik yap; tarih, firma, takip numarası, kaynak, önceki/yeni durum ve onaylayan kişiyi denetim kaydına yaz. Müşteri değerlendirmesi yalnızca teslimat tamamlandığında açılsın.
7. Admin SMS Merkezi: gelen mesaj, eşleşen sipariş, durum, otomatik onay/inceleme/hata, tekrar deneme ve manuel onay. Müşteri SMS içeriğini görmez.
8. Test: farklı firmalar, tekrar mesaj, yanlış numara, sahte gönderen, gecikmiş SMS, iade, internet kesintisi, eşzamanlı manuel onay. Önce gözlem modu, sonra kontrollü otomasyon.

Gerçek ödeme ve kargo API entegrasyonu ileride yapılacaktır. SMS otomasyonu kesin teslimat kanıtı değildir; kargo API'si mevcut olduğunda tercih edilebilir.
