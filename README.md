# OD3x Studio

موقع استديو تصميم ألعاب عربي (`RTL`)، ثلاثي الأبعاد ومتحرك، مع لوحة تحكم حقيقية (`/admin`) مبنية على **Next.js + TypeScript + Tailwind CSS + React Three Fiber + Supabase**.

> **بدون متجر أو سلة أو طرق دفع.**

---

## المزايا الرئيسية

- **واجهة عربية RTL كاملة** مع خط **Alexandria** وهوية بصرية كحلية (`#090c18`) وسماوية (`#55e0ff`).
- **مشهد ثلاثي الأبعاد تفاعلي (Three.js / React Three Fiber):** يد تحكم مستقبلية مضيئة وحلقات HUD وجسيمات تتجاوب مع حركة الماوس واللمس والتمرير.
- **حركات سلسة وأداء عالٍ:** بطاقات تميل ثلاثياً مع المؤشر (`TiltCard`)، ظهور تدريجي (`Reveal`)، احترام `prefers-reduced-motion`، وبديل بصري أنيق إذا لم يعمل WebGL.
- **لوحة أدمن حقيقية (`/admin`):**
  - تسجيل دخول آمن من جهة السيرفر (`Supabase SSR Auth`).
  - الصلاحيات مفروضة في قاعدة البيانات نفسها عبر **Row Level Security (RLS)**.
  - إدارة كاملة (إضافة / تعديل / حذف / ترتيب / إظهار / إخفاء): الصفحات، الأقسام، الألعاب، الفاوندرز، الحسابات الرسمية، الأسئلة الشائعة.
  - رفع الصور مباشرة إلى `Supabase Storage` (Bucket باسم `media` مع سياسات RLS).
  - تغيير الشعار والألوان والنصوص ونبذة الاستديو.
  - **وضع المسودة والمعاينة قبل النشر (`Draft / Preview / Publish`)**، ولا يرى الزوار سوى المحتوى المنشور.
- **لا بيانات أو ألعاب وهمية:** قسم الألعاب ونبذة الاستديو يبدآن فارغين بشكل واضح لتعبئتهما من لوحة الأدمن.

---

## توزيع الصور

تم ضغط جميع الصور المرفقة وتحويلها إلى صيغة `WebP` (وأيقونات `PNG` و`OG JPG`) داخل `public/images/`:

| الملف الأصلي | النسخة المضغوطة | مكان الاستخدام |
| --- | --- | --- |
| `logo-full.png` | `public/images/logo-full.webp` و `logo-full-sm.webp` | الفوتر والهوية (خلفية شفافة) |
| `mark.png` | `public/images/mark.webp` و `src/app/icon.png` و `src/app/apple-icon.png` | شاشة التحميل، الهيدر، أيقونة الموقع، وأفاتار `od3x` الافتراضي |
| `banner.png` | `public/images/banner.webp` | بانر صفحة **أعمالنا** وخلفية بطاقة الدعوة للتواصل |
| `cover.webp` | `public/images/cover.webp` و `public/images/og-cover.jpg` | بانر صفحة **من نحن** وصورة المشاركة على الشبكات الاجتماعية |

لإعادة ضغط الصور مستقبلاً بعد تعديل `source-images/`:

```bash
npm run optimize-images
```

---

## 1. التشغيل المحلي (خطوة بخطوة)

### أ) تثبيت الحزم

```bash
npm install
```

### ب) تشغيل ضغط الصور (إن لم تُنشأ `public/images/` بعد)

```bash
npm run optimize-images
```

### ج) تشغيل المشروع

```bash
npm run dev
```

افتح المتصفح على `http://localhost:3000`.

> **ملاحظة:** يعمل الموقع فوراً حتى قبل ربط Supabase (يعرض النصوص المبدئية والروابط الرسمية وحالة فارغة نظيفة للألعاب)، بينما تتطلب لوحة `/admin` ربط مشروع Supabase.

---

## 2. إعداد Supabase (قاعدة البيانات + الدخول + التخزين)

1. أنشئ مشروعاً جديداً مجانياً على [supabase.com](https://supabase.com).
2. من القائمة الجانبية افتح **SQL Editor** ← **New query**.
3. انسخ كامل محتوى الملف [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) ثم اضغط **Run**.
   - سينشئ جميع الجداول (`admins`, `site_settings`, `site_settings_draft`, `pages`, `sections`, `games`, `founders`, `social_links`, `faqs`).
   - يفعّل سياسات **RLS** بحيث لا يستطيع التعديل أو رؤية المسودات إلا المستخدم الموجود في جدول `admins`.
   - ينشئ Storage Bucket باسم `media` مع سياسات رفع محمية للأدمن فقط.
   - يُدرج بيانات البداية النظيفة (بدون ألعاب أو أرقام وهمية) وروابط حسابات `od3x` الحقيقية.
4. إنشاء حساب الأدمن:
   - اذهب إلى **Authentication** ← **Users** ← **Add user** ← أنشئ حساباً ببريدك وكلمة مرور قوية.
   - انسخ **User UUID** الخاص بالحساب الجديد.
   - نفّذ هذا الأمر في **SQL Editor** مع استبدال القيم:

```sql
insert into public.admins (user_id, email, display_name)
values ('ضع-الـ-UUID-هنا', 'admin@example.com', 'od3x');
```

5. احصل على مفاتيح الاتصال من **Settings** ← **API**:
   - `Project URL`
   - `anon public key`
6. انسخ `.env.example` إلى `.env.local`:

```bash
cp .env.example .env.local
```

واملأ القيم:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
PREVIEW_SECRET=long-random-secret-string
```

> لا ترفع ملف `.env.local` إلى Git أبداً.

7. ادخل إلى `http://localhost:3000/admin/login` وسجّل دخولك.

---

## 3. النشر على Netlify عبر GitHub (خطوة بخطوة)

المشروع جاهز مسبقاً بملف `netlify.toml` المتوافق مع Next.js 15.

1. ارفع المشروع إلى مستودع GitHub (تأكد أن `.env.local` غير مرفوع بفضل `.gitignore`):
   ```bash
   git init
   git add .
   git commit -m "Initial commit: OD3x Studio"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/od3x-studio.git
   git push -u origin main
   ```
2. سجّل دخولك إلى [netlify.com](https://netlify.com) واضغط **Add new site** ← **Import an existing project** ← **GitHub** واختر مستودعك.
3. سيقرأ Netlify ملف `netlify.toml` تلقائياً (`npm run build` و`.next` و`@netlify/plugin-nextjs`).
4. قبل النشر (أو من **Site configuration** ← **Environment variables**)، أضف المتغيرات التالية:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (رابط موقعك على Netlify مثل `https://od3x-studio.netlify.app`)
   - `PREVIEW_SECRET` (أي نص عشوائي طويل)
5. اضغط **Deploy site**.
6. بعد النشر، اذهب إلى **Supabase** ← **Authentication** ← **URL Configuration**:
   - ضع رابط Netlify في **Site URL**.
   - أضف `https://YOUR-SITE.netlify.app/**` في **Redirect URLs**.

---

## 4. بديل: النشر على Vercel (خطوة بخطوة)

1. ارفع المشروع إلى مستودع GitHub خاص بك (تأكد أن `.env.local` غير مرفوع بفضل `.gitignore`).
2. سجّل دخولك إلى [vercel.com](https://vercel.com) واضغط **Add New** ← **Project** واختر المستودع.
3. قبل الضغط على Deploy، افتح **Environment Variables** وأضف نفس المتغيرات:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (رابط موقعك على Vercel مثل `https://od3x-studio.vercel.app`)
   - `PREVIEW_SECRET`
4. اضغط **Deploy**.
5. بعد النشر، اذهب إلى لوحة Supabase ← **Authentication** ← **URL Configuration**:
   - ضع رابط موقع Vercel في **Site URL**.
   - أضف `https://YOUR-DOMAIN/**` في **Redirect URLs**.

---

## 4. الأوامر المتاحة

| الأمر | الوظيفة |
| --- | --- |
| `npm run dev` | تشغيل خادم التطوير المحلي |
| `npm run build` | بناء نسخة الإنتاج والتحقق |
| `npm run start` | تشغيل نسخة الإنتاج محلياً |
| `npm run typecheck` | فحص أنواع TypeScript |
| `npm run optimize-images` | إعادة ضغط الصور من `source-images/` إلى `public/images/` |

---

## هيكل المشروع

```text
od3x-studio/
├── public/images/                 # الصور المضغوطة (WebP + OG)
├── source-images/                 # الصور الأصلية
├── scripts/optimize-images.mjs    # سكربت الضغط بـ sharp
├── supabase/migrations/0001_init.sql
├── src/
│   ├── app/
│   │   ├── (site)/                # الرئيسية، أعمالنا، تفاصيل اللعبة، من نحن
│   │   ├── admin/                 # تسجيل الدخول ولوحة التحكم الكاملة
│   │   └── api/                   # preview & upload routes
│   ├── components/
│   │   ├── layout/                # Header, Footer, Preloader, PreviewBanner, ChatHelper
│   │   ├── three/                 # HeroScene (R3F Controller + Orbit Rings + Fallback)
│   │   ├── home/                  # أقسام الصفحة الرئيسية
│   │   ├── games/                 # بطاقة اللعبة ومعرض الصور
│   │   ├── ui/                    # TiltCard, Reveal, EmptyState, SocialIcon
│   │   └── admin/                 # مكونات إدارة المحتوى ورفع الصور
│   └── lib/                       # Supabase, Auth, Data, Types, Default Data
├── .env.example
└── README.md
```
