# NuWax Detailing – Araç Bakım, Randevu ve Müşteri Sadakat Sistemi

Mobil öncelikli, full-stack araç bakım, randevu ve müşteri sadakat yönetim platformu.

## Proje Hakkında

NuWax Detailing; araç yıkama, detaylı temizlik, pasta cila ve boya koruma hizmetleri sunan bir firmadır.

Bu proje, **NuWax Detailing firmasının dijitalleşme ve müşteri yönetimi süreçlerini geliştirme talebi doğrultusunda Necmi Altun tarafından geliştirilmektedir.**

Projenin temel amacı, firmanın sunduğu hizmetleri dijital ortama taşımak; müşterilerin çevrimiçi randevu oluşturmasını, araçlarını sisteme kaydetmesini ve sadakat puanlarından yararlanmasını sağlamaktır.

Uygulama mobil öncelikli olarak tasarlanmış, internet üzerinden erişilebilir şekilde yayınlanmıştır. Geliştirme, test ve iyileştirme çalışmaları devam etmektedir.

## Canlı Uygulama

**Web sitesi:** https://nuwax-detailing.vercel.app/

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
| Güvenlik | express-rate-limit |
| Versiyon Kontrolü | Git, GitHub |
| Frontend Yayınlama | Vercel |
| Backend Yayınlama | Render |
| Veritabanı Barındırma | Neon |

## Sistem Mimarisi

React Frontend → Express REST API → PostgreSQL

Proje üç temel katmandan oluşmaktadır:

- **Frontend:** Kullanıcı arayüzü ve istemci tarafındaki işlemler.
- **Backend:** İş mantığı, kimlik doğrulama ve API işlemleri.
- **Veritabanı:** İlişkisel veri saklama ve veri bütünlüğü.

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

Veri bütünlüğünü sağlamak amacıyla aşağıdaki yapılar kullanılmıştır:

- Primary Key
- Foreign Key
- Unique Constraint
- Check Constraint
- Exclusion Constraint

Randevu çakışmalarının veritabanı seviyesinde engellenmesi hedeflenmiştir.

## Güvenlik

Uygulamada kullanılan güvenlik önlemleri:

- bcrypt ile parola hashleme
- JWT ile oturum doğrulama
- Sunucu taraflı yetkilendirme
- Parametreli SQL sorguları
- Ortam değişkenleri ile gizli bilgi yönetimi
- Kimlik doğrulama işlemlerinde Rate Limiting
- Kullanıcı girdilerinin doğrulanması
- Veritabanı seviyesinde randevu çakışma kontrolü

Gerçek kullanıcı bilgileri ve gizli bağlantı bilgileri GitHub deposuna dahil edilmemelidir.

## Kurulum

### 1. Gereksinimler

- Node.js
- npm
- PostgreSQL
- Git

### 2. Veritabanı Kurulumu

PostgreSQL üzerinde `nuwaxdetailing` isimli boş bir veritabanı oluşturun.

```bash
psql -U postgres -d nuwaxdetailing -v ON_ERROR_STOP=1 -f schema.sql
psql -U postgres -d nuwaxdetailing -v ON_ERROR_STOP=1 -f seed.sql
```

### 3. Backend Kurulumu

```bash
cd backend
npm install
```

`.env.example` dosyasını `.env` adıyla kopyalayın ve veritabanı bağlantı bilgilerini düzenleyin.

JWT_SECRET için en az 64 karakter uzunluğunda güvenli ve rastgele bir değer oluşturun.

Backend sunucusunu başlatın:

```bash
node server.js
```

Backend adresi: `http://localhost:5000`

### 4. Frontend Kurulumu

Projenin ana klasöründe yeni bir terminal açın.

```bash
npm install
npm run dev
```

Frontend adresi: `http://localhost:5173`

Frontend API adresini `VITE_API_URL` ortam değişkeni üzerinden yapılandırın.

## Geliştirilmesi Planlanan Özellikler

- Sadakat puanlarının ödüllere dönüştürülmesi
- Satış ve gelir analizi
- Müşteri davranışlarının analizi
- İş zekâsı ve raporlama paneli
- Online ödeme entegrasyonu
- SMS ve e-posta bildirimleri
- Otomatik test süreçleri
- İleri seviye güvenlik testleri
- Yeni özelliklerin geliştirilmesi

## Projenin Durumu

**Durum: Aktif Geliştirme**

Uygulama canlı olarak yayınlanmış ve internet üzerinden erişilebilir durumdadır.

Geliştirme süreci devam etmektedir. Mevcut özelliklerin test edilmesi, kullanıcı deneyiminin iyileştirilmesi ve yeni fonksiyonların eklenmesi planlanmaktadır.

Canlı sürüm, geliştirme ve iyileştirme çalışmaları devam eden bir sürümdür.

## Geliştirici

**Necmi Altun**

Bu proje, gerçek bir firmanın dijitalleşme ihtiyacına yönelik geliştirilen uygulamalı bir full-stack yazılım çalışmasıdır.

Proje kapsamında aşağıdaki alanlarda pratik deneyim kazanılması ve teknik yetkinliklerin geliştirilmesi hedeflenmektedir:

- Full-stack web geliştirme
- İlişkisel veritabanı tasarımı
- SQL ve PostgreSQL
- REST API geliştirme
- Kimlik doğrulama ve yetkilendirme
- Uygulama güvenliği
- Bulut ortamında yayınlama
- İş süreçlerinin dijitalleştirilmesi

---

**NuWax Detailing için Necmi Altun tarafından geliştirilmektedir.**
