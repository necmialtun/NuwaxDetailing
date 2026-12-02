# NuWax Detailing

Mobil öncelikli, full-stack araç bakım, randevu ve müşteri sadakat yönetim sistemi.

## Projenin Amacı

NuWax Detailing, araç bakım ve detaylı temizlik işletmelerinin randevu süreçlerini dijitalleştirmek, müşteri memnuniyetini artırmak ve işletme yönetimini kolaylaştırmak amacıyla geliştirilmiştir.

## Proje Özellikleri

- Kullanıcı kayıt ve giriş sistemi
- JWT tabanlı kimlik doğrulama
- Rol tabanlı yetkilendirme
- Müşteri ve araç yönetimi
- Online randevu oluşturma
- Randevu çakışmalarının önlenmesi
- Randevu takip ve iptal işlemleri
- Müşteri sadakat puanı sistemi
- Puan hareketlerinin takibi
- İşletme yönetim paneli
- Çalışma saatlerinin yönetimi
- Randevu saatlerini kullanıma kapatma
- Mobil uyumlu kullanıcı arayüzü

## Kullanılan Teknolojiler

| Katman | Teknoloji |
|---|---|
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express.js |
| Veritabanı | PostgreSQL |
| Kimlik Doğrulama | JWT, bcrypt |
| API Mimarisi | REST API |
| Versiyon Kontrolü | Git, GitHub |

## Sistem Mimarisi

React Frontend -> Express REST API -> PostgreSQL

Proje, frontend, backend ve veritabanı katmanlarından oluşmaktadır.

## Veritabanı Tasarımı

PostgreSQL üzerinde 7 ilişkisel tablo oluşturulmuştur.

| Tablo | Açıklama |
|---|---|
| users | Kullanıcı bilgileri |
| vehicles | Müşteri araçları |
| services | Hizmetler ve fiyatlandırma |
| appointments | Randevu kayıtları |
| business_hours | İşletme çalışma saatleri |
| blocked_times | Kullanıma kapatılan saatler |
| loyalty_transactions | Sadakat puanı hareketleri |

Veri bütünlüğünü sağlamak amacıyla:

- Primary Key
- Foreign Key
- Unique Constraint
- Check Constraint
- Exclusion Constraint

yapıları kullanılmıştır.

Randevu çakışmaları veritabanı seviyesinde engellenmektedir.

## Güvenlik

- bcrypt ile parola hashleme
- JWT ile oturum doğrulama
- Sunucu taraflı yetkilendirme
- Parametreli SQL sorguları
- Ortam değişkenleri ile gizli bilgi yönetimi
- Veritabanı seviyesinde randevu çakışma kontrolü

Gerçek kullanıcı verileri ve gizli bağlantı bilgileri GitHub deposuna dahil edilmemiştir.

## Kurulum

### 1. Gereksinimler

- Node.js
- npm
- PostgreSQL 18
- Git

### 2. Veritabanı Kurulumu

PostgreSQL üzerinde nuwaxdetailing isimli boş bir veritabanı oluşturun.

```bash
psql -U postgres -d nuwaxdetailing -v ON_ERROR_STOP=1 -f schema.sql
psql -U postgres -d nuwaxdetailing -v ON_ERROR_STOP=1 -f seed.sql
```

### 3. Backend Kurulumu

```bash
cd backend
npm install
```

.env.example dosyasını .env adıyla kopyalayın ve veritabanı bağlantı bilgilerini düzenleyin.

JWT_SECRET için en az 64 karakter uzunluğunda güvenli ve rastgele bir değer oluşturun.

```bash
node server.js
```

Backend adresi: http://localhost:5000

### 4. Frontend Kurulumu

Projenin ana klasöründe yeni bir terminal açın.

```bash
npm install
npm run dev
```

Frontend adresi: http://localhost:5173

## Geliştirilmesi Planlanan Özellikler

- Sadakat puanlarının ödüle dönüştürülmesi
- Satış ve gelir analizi
- Müşteri davranışlarının analizi
- İş zekâsı ve raporlama paneli
- Online ödeme entegrasyonu
- SMS ve e-posta bildirimleri
- Otomatik testler
- Güvenlik testleri
- Canlı sunucu entegrasyonu

## Projenin Durumu

Proje, çalışan bir geliştirme prototipidir. Geliştirme süreci devam etmektedir ve henüz üretim ortamına hazır değildir.

## Geliştirici

Necmi Altun

Bu proje; full-stack yazılım geliştirme, ilişkisel veritabanı tasarımı, SQL, REST API ve işletme süreçlerinin dijitalleştirilmesi alanlarındaki becerileri geliştirmek ve sergilemek amacıyla hazırlanmıştır.
