# ربط الأكاديمية بدومين خاص + الظهور على جوجل

المنصة دلوقتي **جاهزة تقنيًا** للدومين الخاص: كل مسارات التطبيق والـmanifest بقت نسبية،
وزي ما هي شغالة على `https://bgdjb.github.io/ADEL-ABBADY-ACADEMY-PLUS/` هتشتغل على أي دومين.

## ١) اختار اسم الدومين
المقترح (بالترتيب):
1. `academyelabbady.com`
2. `adelabbadyacademy.com`
3. `elabbady.academy`

## ٢) اشتري الدومين
من أي مزوّد (Namecheap / GoDaddy / Hostinger). السعر عادة ١٠–١٥ دولار في السنة.

## ٣) اضبط الـDNS
على مزوّد الدومين اعمل السجلات دي:

| النوع | الاسم | القيمة |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | bgdjb.github.io |

استنى من ١٠ دقايق لساعة لحد ما الـDNS ينتشر (تقدر تتأكد من dnschecker.org).

## ٤) فعّل الدومين على GitHub Pages
- افتح: `Settings → Pages → Custom domain` واكتب الدومين → Save.
- بعد ما يظهر ✅ «DNS check successful» شغّل **Enforce HTTPS**.

## ٥) خلّي البناء يستخدم الجذر
الدومين الجديد بيخدم من الجذر `/` مش من `/ADEL-ABBADY-ACADEMY-PLUS/`، فحدّد المتغير قبل البناء:

```bash
ACADEMY_BASE=/ npm run build     # للدومين الخاص
npm run build                    # للرابط القديم على github.io (الافتراضي)
```

وفي GitHub Actions ضيف repository variable اسمه `ACADEMY_BASE` بقيمة `/`
(Settings → Secrets and variables → Actions → Variables) واستخدمه في خطوة البناء:

```yaml
- run: npm run build
  env:
    ACADEMY_BASE: ${{ vars.ACADEMY_BASE || '/ADEL-ABBADY-ACADEMY-PLUS/' }}
```

## ٦) بعد تشغيل الدومين، حدّث الروابط المطلقة
- `index.html`: `canonical` + `og:url` + `og:image` + `@id` داخل JSON-LD.
- `public/robots.txt`: سطر `Sitemap:`.
- `public/sitemap.xml`: كل عناصر `<loc>`.
- `docs/` واللوجو في JSON-LD.

استبدل `https://bgdjb.github.io/ADEL-ABBADY-ACADEMY-PLUS/` بـ `https://<الدومين>/` في الملفات دي.

## ٧) الظهور على جوجل (Search Console)
1. افتح https://search.google.com/search-console
2. **Add property** → نوع **URL prefix** → حط رابط الأكاديمية.
3. اختار **HTML tag** وانسخ التوكن، وبدّله في `index.html`:
   ```html
   <meta name="google-site-verification" content="التوكن-الجديد" />
   ```
4. ارجع لـSearch Console واضغط **Verify**.
5. من **Sitemaps** اكتب `sitemap.xml` واضغط Submit.
6. من **URL Inspection** الصق رابط الصفحة الرئيسية واضغط **Request indexing**.

## ٨) الأيقونة اللي بتظهر في نتائج جوجل
- جوجل بيقرأ الأيقونة من `academy-icon-512.png` + `favicon-96.png` + `favicon.svg` (كلها مربعة وواضحة).
- أيقونة جوجل بتظهر بعد إعادة الزحف، وممكن تاخد من أيام لأسبوعين.
- لو الأيقونة قديمة في النتائج: Search Console → URL Inspection → Request indexing مرة تانية.

## ملاحظة أمان
الدومين والـHTTPS مالهم دعوة ببيانات الطلبة؛ البيانات على Supabase
والدومين بيغيّر العنوان بس. راوتر الأكاديمية شغال في كل الحالات.

## الهوية الجديدة (الاسم + الأيقونة)

- **اسم الموقع على جوجل:** «أكاديمية عادل العبادي | ADEL ABBADY ENGLISH ACADEMY».
- **الاسم المختصر (تطبيق الموبايل والتابلت):** «عادل العبادي».
- **الأيقونة مأخوذة من لوجو الأكاديمية** (الكأس الذهبي + الكتب + المخ + اللابتوب + النجوم) على خلفية كحلي/تركواز:
  - `academy-icon-512.png` (الأساسية — دي اللي جوجل بياخدها) · `academy-icon-192.png` · `academy-icon-180.png` (آيفون)
  - `academy-icon-maskable-512.png` (أندرويد — اللوجو جوه المنطقة الآمنة)
  - `favicon-96.png` · `favicon-48.png` · `favicon.svg` · `academy-icon.svg` — نسخة مبسّطة (كأس + نجمة) عشان تفضل واضحة في حجم صغير
  - `academy-icon.webp` للاستخدام جوه واجهة الموقع
  - `academy-social.png` (١٢٠٠×٦٣٠ لمشاركة اللينك على واتساب/فيسبوك/تليجرام)
- **الملفات الأصلية:** اللوجو الماستر في `docs/brand/academy-logo-master.png`، وصورة المشاركة المصدر في `docs/brand/academy-social.svg`، وسكربت التصدير في `scripts/brand/` (التفاصيل في `scripts/brand/README.md`).

### إزاي تخلي الاسم والأيقونة يظهروا على جوجل فعليًا
1. افتح [Google Search Console](https://search.google.com/search-console) واختار الـproperty بتاعت الأكاديمية.
2. من **URL Inspection** الصق رابط الصفحة الرئيسية → **Request indexing**.
3. من **Sitemaps** اضغط Submit على `sitemap.xml`.
4. اسم الموقع في نتائج البحث بيتحدّث بعد إعادة الزحف (من أيام لأسبوعين).
5. لو أيقونة جوجل لسه قديمة: نفس الزرار — Request indexing — وبعدها استخدم **Rich Results Test** للتأكد من `logo`.

> ملحوظة: الأيقونة في نتائج البحث بتظهر جنب الاسم لما جوجل يقرا `logo` من الـstructured data + `favicon` من `<head>`؛ الاتنين متظبطين دلوقتي.

## إزاي اللينك يبقى قصير ونضيف (بدون `bgdjb.github.io` الطويل)

اللينك الحالي شكله: `https://bgdjb.github.io/ADEL-ABBADY-ACADEMY-PLUS/`
وده لأن جيت‌هاب بيحط **اسم حسابك + اسم المستودع** جوه اللينك. مفيش طريقة تخلي اللينك
اسم لوحده زي `https://ADEL-ABBADY-ACADEMY-PLUS/` — أي موقع على الإنترنت لازم يكون
عنده **دومين** (زي `adelabbady.com`). عندك اختيارين:

### الاختيار الأول: جذر جيت‌هاب — مجاني وفوري
غيّر اسم المستودع من **Settings → Repository name** إلى:

```
bgdjb.github.io
```

وبكده اللينك يبقى: **https://bgdjb.github.io/** (من غير أي اسم بعد الدومين).
الكود بقى بيظبط نفسه أوتوماتيك: سكربت `scripts/site-url.mjs` بيقرأ اسم المستودع
وبيظبط قاعدة المسارات + الـcanonical + `sitemap.xml` + `robots.txt` + صفحات `/learn/`
+ أكواد الـQR + خلاصة التحديثات، فمش محتاج أي تعديل يدوي بعد إعادة التسمية.

### الاختيار الثاني: دومين مدفوع — أجمل شكل
1. اشتري دومين (مثلًا `adelabbady.com` أو `adelabbady.online`) من Namecheap أو GoDaddy (حوالي ١٠ دولار في السنة).
2. من **Settings → Pages → Custom domain** اكتب الدومين.
3. عند مزوّد الدومين ضيف السجلات دي:
   - `A` → `185.199.108.153` ، `185.199.109.153` ، `185.199.110.153` ، `185.199.111.153`
   - `CNAME` للـ`www` → `bgdjb.github.io`
4. شيل علامة **Enforce HTTPS** بعد ما الشهادة تتجدد (بتاخد دقايق).
5. حط الدومين في ملف `public/CNAME` أو في متغير `ACADEMY_SITE_URL` — والسكربت هيظبط كل اللينكات لوحده.

### ومتغيرات إضافية
- `ACADEMY_SITE_URL` — تحدد اللينك النهائي بالكامل (بيتقرأ وقت البناء).
- `public/CNAME` — لو الملف موجود، السكربت بياخد منه الدومين أوتوماتيك.
