# 🗄️ توسيع مخزن الملفات — Cloudflare R2 (دليل التفعيل)

## ليه؟
Supabase Storage على الخطة المجانية = **1GB** وملف بحد أقصى 50MB.
المنصة دلوقتي فيها **مخزن ملفات إضافي اختياري**: Cloudflare R2
- **10GB مجاناً كل شهر** (Standard storage) + مليون عملية كتابة + 10 مليون قراءة
- **نقل البيانات (Egress) مجاناً تماماً** — يعني الطلاب ينزّلوا PDF قد ما عاوزين ببلاش
- بعد المجاني: التخزين بـ $0.015 لكل GB/شهر بس (100GB = حوالي $1.50/شهر)
- الملف الواحد لحد 5GB (رفع أحادي) — والمنصة بتسمح لحد 1GB للملف الواحد

## اللي اتعمل في الكود (شغال دلوقتي)
- دالة Edge ‏`academy-storage` منشورة على مشروع `adel-academy` — بتوقّع روابط رفع/تنزيل مؤقتة آمنة
- طبقة `src/lib/fileStorage.ts`: الرفع بيجرّب R2 الأول (المتصفح بيبعت الملف مباشرة)، ولو R2 مش مفعّل بيرجع تلقائياً لـSupabase — **صفر كسر**
- المسارات اللي على R2 بتتخزن في قاعدة البيانات ببادئة `r2:`، والباقي مسارات Supabase القديمة زي ما هي
- كل أماكن الرفع والفتح والحذف اتوصّلت: محرر الكورسات، معالج إنشاء الكورسات، مكتبة الموارد، ومشغل الوسائط
- ملفات أكبر من 50MB بقت مسموحة فور تفعيل R2 (وقبل التفعيل بتطلع رسالة عربية واضحة)

## خطوات التفعيل (١٠ دقائق، مرة واحدة)
1. افتح https://dash.cloudflare.com وسجّل حساب مجاني
2. من القائمة: **R2 Object Storage** ← **Create bucket** — سمّه ‏`adel-academy-assets` (أو أي اسم، وتكتبه في Secrets تحت)
3. اعمل **API Token**: من صفحة الـBucket ← **Manage R2 API Tokens** ← Create Token بصلاحية **Object Read & Write** على الباكت ده — واحفظ الـAccess Key ID والسر
4. من لوحة Supabase ← مشروع `adel-academy` ← **Project Settings → Edge Functions → Secrets** أضف:
   - `R2_ACCOUNT_ID` ← رقم حساب Cloudflare (من لوحة Cloudflare → R2 → Account ID)
   - `R2_ACCESS_KEY_ID`
   - `R2_SECRET_ACCESS_KEY`
   - `R2_BUCKET` ← اسم الباكت (اختياري — الافتراضي `adel-academy-assets`)
   - `R2_PUBLIC_BASE_URL` ← اختياري: لو فعّلت Public Access للباكت (r2.dev أو دومين مخصص) اكتب الرابط هنا، والتنزيلات هتبقى مباشرة من غير توقيع
5. **CORS** (مهم! عشان المتصفح يرفع مباشرة): من إعدادات الباكت ← **CORS Policy** والصق:
   ```json
   [
     {
       "AllowedOrigins": ["*"],
       "AllowedMethods": ["PUT", "GET", "DELETE", "HEAD"],
       "AllowedHeaders": ["*"],
       "ExposeHeaders": ["ETag", "Content-Length"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```
6. جرّب: ارفع PDF أكبر من 50MB من محرر أي كورس — لو اشتغل من غير رسالة التفعيل، كله تمام

## ملحوظات
- تسليمات الطلاب (الواجبات) لسه على Supabase Storage (باكت `student-submissions`) لأنها ملفات خاصة صغيرة — ودي مش محتاجة مساحة كبيرة
- بيانات الطلاب نفسها (قاعدة البيانات) حدها 500MB مجاناً = مئات آلاف السجلات، وPerk الترقية موثّق في `CAPACITY-UPGRADE_AR.md`
- لو R2 الأسرار ناقصة أو غلط، المنصة بترجع لوحدها لـSupabase — مفيش تعطل أبداً

الأرقام الرسمية: https://developers.cloudflare.com/r2/pricing/
