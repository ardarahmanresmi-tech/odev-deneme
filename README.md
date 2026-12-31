# Basit CRM — Next.js + Neon DB (PostgreSQL) + GitHub Actions + Vercel

Bu proje; **Next.js (App Router, TypeScript, Tailwind CSS)**, **Neon DB (Serverless PostgreSQL)**, **GitHub Actions (CI/CD)** ve **Vercel** kullanılarak geliştirilmiş basit bir Müşteri İlişkileri Yönetimi (CRM) uygulamasıdır.

## Özellikler
- Müşteri listeleme, arama ve durum filtreleme (`Potansiyel`, `Aktif`, `Pasif`)
- Yeni müşteri ekleme, mevcut müşteriyi düzenleme ve silme
- Özet istatistik kartları (Toplam, Aktif, Potansiyel, Pasif)
- `/api/health` uç noktası ve arayüzde anlık **Neon DB bağlantı durumu** göstergesi
- İlk istekte `customers` tablosunu otomatik oluşturan PostgreSQL katmanı (`schema.sql` ile de uyumlu)
- `.github/workflows/ci-cd.yml` ile tam otomatik **CI/CD pipeline**

---

## Adım Adım Kurulum ve Deploy Rehberi

### 1. Neon DB (PostgreSQL) Kurulumu
1. [Neon Console](https://console.neon.tech) üzerinden ücretsiz hesap açıp yeni bir proje oluşturun.
2. **Connection Details** bölümünden `DATABASE_URL` bağlantı adresini kopyalayın (örnek: `postgresql://...@ep-xxx.aws.neon.tech/neondb?sslmode=require`).
3. *(Opsiyonel)* İsterseniz Neon SQL Editor'de `schema.sql` dosyasını çalıştırabilirsiniz. Çalıştırmasanız bile uygulama ilk API isteğinde tabloyu otomatik oluşturur.

### 2. Yerelde Çalıştırma
```bash
cp .env.example .env
# .env dosyasındaki DATABASE_URL değerini kendi Neon DB adresinizle değiştirin

npm install
npm run dev
```
Tarayıcıda `http://localhost:3000` adresini açın.

### 3. GitHub ve Vercel Bağlantısı (CI/CD)
1. Bu projeyi yeni bir **GitHub** reposuna `main` dalıyla gönderin:
   ```bash
   git init
   git add .
   git commit -m "Basit CRM ilk kurulum"
   git branch -M main
   git remote add origin https://github.com/KULLANICI_ADINIZ/REPO_ADINIZ.git
   git push -u origin main
   ```
2. **Vercel** hesabınızda projeyi oluşturun (`vercel link` veya Vercel Dashboard üzerinden Import Project):
   - Vercel Dashboard → Project → **Settings → Environment Variables** kısmına `DATABASE_URL` (Neon DB adresiniz) değişkenini ekleyin.
   - *(Önemli)* GitHub Actions'ın deploy'u kendisinin yönetmesi için Vercel Dashboard → **Settings → Git** altından otomatik Git deploy'u kapatabilir veya doğrudan GitHub Actions akışını kullanabilirsiniz.
3. GitHub deponuzda **Settings → Secrets and variables → Actions** bölümüne şu 3 secret'ı ekleyin:
   - `VERCEL_TOKEN`: Vercel Account Settings → Tokens üzerinden oluşturduğunuz token
   - `VERCEL_ORG_ID`: `.vercel/project.json` içindeki `orgId` (veya Vercel Team/Account ID)
   - `VERCEL_PROJECT_ID`: `.vercel/project.json` içindeki `projectId`
4. Artık `main` dalına yaptığınız her `git push` işleminde:
   - **CI (`ci-build-and-check`)**: `npm ci`, `npm run lint`, `npm run typecheck` ve `npm run build` adımlarını çalıştırır.
   - **CD (`cd-deploy-vercel`)**: CI başarılı olursa uygulamayı otomatik olarak **Vercel Production** ortamına deploy eder.
