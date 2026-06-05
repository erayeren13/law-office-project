# law-office-project
# ⚖️ Hukuk Bürosu Yönetim Sistemi

Bu proje, **Node.js, Express.js ve PostgreSQL** kullanılarak geliştirilmiş bir Hukuk Bürosu Yönetim Sistemidir.  
Sistem; müşteri, avukat, dava, duruşma, doküman ve ödeme süreçlerini yönetmek için tasarlanmıştır.

---

## 🚀 Özellikler

- Müşteri yönetimi
- Avukat yönetimi
- Dava takibi
- Duruşma kayıtları
- Doküman yönetimi
- Ödeme takibi
- Dava durum sistemi (Open / Pending / Closed)
- Trigger ile otomatik loglama sistemi
- Stored procedure ile iş mantığı
- View ile raporlama sistemi

---

## 🗄️ Veritabanı Yapısı

Proje PostgreSQL kullanmaktadır ve aşağıdaki tablolardan oluşur:

- clients (müşteriler)
- lawyers (avukatlar)
- cases (davalar)
- hearings (duruşmalar)
- documents (dokümanlar)
- payments (ödemeler)
- logs / case_logs (sistem logları)

Tüm tablolar **normalizasyon kurallarına uygun şekilde** tasarlanmıştır ve Primary Key – Foreign Key ilişkileri ile bağlanmıştır.

---

## ⚙️ Veritabanı Özellikleri

### 🔒 Constraints (Kısıtlar)
- Primary Key
- Foreign Key
- UNIQUE (tc_no, case_number, baro_no)
- CHECK (case status, ödeme tutarı > 0)
- DEFAULT (status ve tarih alanları)

---

### 📊 View (Görünümler)

- vw_case_summary → dava detayları (müşteri + avukat ile)
- vw_case_financial → dava toplam ödeme raporu
- vw_client_overview → müşteri genel raporu
- vw_lawyer_load → avukat dava yükü
- vw_hearing_timeline → duruşma zaman çizelgesi

---

### ⚙️ Stored Procedure (Prosedürler)

- close_case(case_id) → dava kapatma
- get_client_total_payment(client_id) → toplam ödeme hesaplama
- get_client_case_count(client_id) → müşteri dava sayısı
- assign_lawyer_to_case(case_id, lawyer_id) → avukat atama
- get_case_summary(case_id) → dava raporu

---

### 🔔 Trigger (Tetikleyiciler)

- Dava ve kayıt işlemlerinde otomatik log oluşturma
- Insert / Update / Delete işlemlerinin kayıt altına alınması

---

## 💻 Backend

Proje Node.js ve Express.js ile geliştirilmiştir.

### Kullanılan teknolojiler:
- Node.js
- Express.js
- PostgreSQL (pg library)

---

### 📡 API Endpointleri

- /clients
- /lawyers
- /cases
- /hearings
- /documents
- /payments

---



📊 Proje Amacı

Bu proje şunları göstermektedir:

İlişkisel veritabanı tasarımı (3NF normalizasyon)
SQL constraint kullanımı
Trigger ve prosedür mantığı
View ile raporlama sistemi
Full-stack entegrasyon
📁 Proje Yapısı
law_office/
├── routes/
├── db/
├── server.js
├── database.sql
├── package.json
└── README.md

🤖 YAPAY ZEKA KULLANIMI (FRONTEND)

Projenin frontend kısmının tasarım, component yapısı ve kullanıcı arayüzü geliştirme sürecinde yapay zeka destekli araçlardan yararlanılmıştır.
Özellikle layout planlama, UI bileşen önerileri ve kod optimizasyonu aşamalarında ChatGPT kullanılarak geliştirme süreci hızlandırılmıştır.
