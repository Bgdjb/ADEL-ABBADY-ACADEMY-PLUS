# تقرير فحص الأكاديمية — ديسمبر ٢٠٢٦ (Pass 67)

> الفحص ده اتعمل **بالفعل على الريبو الحقيقي** وعلى قاعدة بيانات Supabase الحقيقية (`uveqlrnxtbohsyvwsikh`)، مش على وصف نظري.
> كل رقم مذكور هنا متأكد منه بأمر أو استعلام، ومفيش صورة ولا ملف ولا بيانات اتشالت.

---

## ١) ملخص سريع

| البند | الحالة |
|---|---|
| فرع العمل | `arena/ce65c503-adel-abbady-academy-plus` (من `main` @ `198a74c`) |
| آخر نقطة مؤكدة على `main` | `198a74c` — 418 اختبار أخضر · SW `v101` |
| البناء | ✅ `npx tsc -b` بدون أخطاء · `npm run build` ناجح (588.98 kB / 179.47 kB gzip) |
| الاختبارات بعد الباتش | ✅ **420 ملف/اختبار أخضر** (زادوا 2) |
| الهوية البصرية | ✅ محفوظة بالبصمة: **80 أصل بصري** (صور/شعارات) متطابقين بايت-بايت |
| قاعدة البيانات | ✅ 61 جدول · 191 سياسة RLS · 76 دالة · 4 مخازن ملفات · 3 مستخدمين |
| تعديل الشات/الداتا | ✅ صفر بيانات محذوفة أو مبدلة |

---

## ٢) جرد الملفات (الريبو الحالي)

| النوع | العدد |
|---|---|
| ملفات متتبعة في Git | **505** |
| مكوّنات React (`src/components`) | 104 |
| مكتبات منطق (`src/lib`) | 37 |
| ملفات تحت `public/` | 119 (منها 72 صورة/شعار + القاموس) |
| اختبارات (`tests/*.test.mjs`) | 83 |
| دوال Supabase (`supabase/functions`) | 7 |
| ملفات التوثيق (`docs/`) | 24 |

ملف القائمة الكامل: `git ls-files` (ممكن يتولّد كملف عند الطلب).

### مكوّنات رئيسية
`App.tsx` (التنقّل والواجهة) · `AcademyWorkspace.tsx` (مساحة العمل والتبويبات) · `AcademyStudentQuickHub` · `AcademyCourseContents` · `AcademyExamRunner` / `AcademyHomeworkRunner` / `AcademyEssayReview` · `AcademyQuestionIntake` · `AcademyAITeam` · `AcademyQuickLogin` · `AcademyQR` · `AcademyAccountManager` · `AcademyDictionary` · `ElAbbadyFunny` · `AcademyFreePlan` · `AcademyCoverStudio` · `AcademyParentInvite` · `AcademyTeacherTools`.

---

## ٣) تقرير الأصول البصرية المحفوظة

- البصمة محفوظة في `tests/fixtures/identity-baseline.json` (**80 أصل**).
- حارس آلي: `tests/identity-guard.test.mjs` (٦ اختبارات) بيفشل فورًا لو أي صورة/شعار **اتغيّر أو اتحذف** أو لو أي ملف براند مذكور في `index.html`/المانيفست/السيرفس وركر بقى مش موجود.
- الستايل الأصلي كما هو: `src/styles.css` بحجمه الكامل (أكثر من 100 ألف حرف) واللونان الأساسيان `#0b1e3a` / `#0f7d74` موجودين زي ما هما.
- الاسم محفوظ: `Academy ELABBADY | أكاديمية العبادي` في `index.html` وفي الواجهة.

### ملفات أصل بصري كانت **ناقصة** في ريبو PLUS ورجّعناها من الريبو الأصلي (إضافة فقط، من غير استبدال أي حاجة شغالة)

| الملف | الحجم | ليه مهم |
|---|---|---|
| `public/academy-brand.png` | 234 KB | صورة البراند الأصلية |
| `public/academy-brand.svg` | 65 KB | الشعار المتجه الأصلي (كامل الرسم) |
| `public/academy-icon.png` | 130 KB | أيقونة التطبيق الأصلية |
| `public/academy-social.svg` | 1.6 KB | صورة المشاركة على السوشيال |
| `public/academy-trophy-hero.svg` | 2 KB | كأس ذهبي/أزرق (هوية الكأس) |
| `public/apple-touch-icon.png` | 21 KB | أيقونة آيفون |
| `public/favicon-32.png` | 707 B | فافيكون ٣٢ |
| `public/heroes/superman-hero.svg` | 1.9 KB | صورة بطل كانت ضايعة |

> ⚠️ مفيش ملف شغال اتغيّر: الصور الحالية المستخدمة في الواجهة (`academy-icon.webp`, `favicon.svg`, صور الأبطال `.webp`) زي ما هي بالبصمة، والملفات الراجعة بتقعد جنبها كأصول إضافية.

---

## ٤) مقارنة الريبوهين

| | `Bgdjb/adel-abbady-academy-Public` | `Bgdjb/ADEL-ABBADY-ACADEMY-PLUS` |
|---|---|---|
| آخر تحديث | 2026-12-08 | مستمر (باتشات يومية) |
| حجم الريبو | ~17.7 MB | أكبر (فيه كل الباتشات والتوثيق) |
| عدد الملفات | 226 | 505 |
| Pages | مفعّل | مفعّل |
| الفرق | نسخة قديمة من نفس المشروع | النسخة الحالية: ٨ صفوف · 128 درس · 256 تدريب · اختبارات · ذكاء اصطناعي · لوحة مستر · تقارير أولياء أمور |

**ناقص في PLUS وكان في Public:** ١٣ ملف (٨ أصول بصرية + ٥ مكوّنات + اختبار براند).
- الأصول: تم رجوعها (فوق).
- المكوّنات: `AcademyComicGallery`, `AcademyComicTrailer`, `AcademyCommunityHub`, `AcademyHeroHall`, `UnifiedAppSuite` — رجّعناها بملفاتها **بدون ربطها بالتنقّل** (للحفاظ على الشكل الحالي)، وبنتظر موافقتك لو عايز تشغّلها في الواجهة.
- `tests/brand-artwork.test.mjs`: **مش مرجّع** لأنه بيفترض ملفات براند قديمة (favicon بحجم مختلف) وكان هيفشل على الهوية الحالية؛ بدله اتعمل `tests/identity-guard.test.mjs` أوسع منه.

---

## ٥) تقرير Supabase (قراءة فقط)

| البند | القيمة |
|---|---|
| المشروع | `uveqlrnxtbohsyvwsikh` |
| جداول `public` | 61 |
| سياسات RLS | 191 |
| دوال (public + private) | 76 |
| المستخدمون | 3 (كلهم بملف شخصي + بريد) |
| مخازن الملفات | 4 |
| دوال Edge منشورة | 7 |
| تسليمات/بنك أسئلة | 0 / 0 (قاعدة جديدة، مفيش داتا مزيّفة) |

### RLS — تم التحقق منه بالأدوار
- `academy_login_codes`: قراءة **للمدير فقط** (`private.current_academy_role() = 'admin'`)، مفيش أي وصول anon → أكواد الدخول السريع مش مكشوفة.
- `submissions`: الطالب يقدر يضيف تسليم بشرط `score IS NULL AND teacher_feedback IS NULL` (مش بيصحّح لنفسه).
- `parent_student_links`: فيها عمود `approved` والسكريبت الأسبوعي بيبعت للأولياء المعتمدين بس.

### آخر تغييرات الداتا (باتشات سابقة، موثّقة)
- `20261221150000_pass65_exam_essay_scoring.sql` — تصحيح المقالي (تشابه نصي).
- `profile_email_for_reports` — عمود `academy_profiles.email` + trigger `sync_profile_email` من `auth.users` (مطلوب لتقارير الإيميل).

> مفيش تغيير schema/RLS/auth في الباتش ده (`Pass 67`)، ومفيش أي حذف بيانات.

---

## ٦) جرد ميزات الذكاء الاصطناعي

المزوّد الأساسي: **Google Gemini** (عبر `generativelanguage.googleapis.com`)، والمفاتيح موجودة في بيئة الدوال فقط — **مفيش أي مفتاح في كود الواجهة**.

| الميزة | الملف/الدالة | الحالة |
|---|---|---|
| فريق الذكاء الاصطناعي (شات + مساعد) | `academy-ai-chat` · `AcademyAITeam.tsx` · `AcademyHelpBot.tsx` | ✅ شغّال |
| المساعد الشخصي (يومي) | `AcademyDailyAIStudio.tsx` · `aiHealth.ts` | ✅ شغّال |
| قراءة صور/أوراق بالكاميرا (OCR) | `academy-ocr` · `AcademyImageText.tsx` | ✅ منشورة (تحتاج مفتاح Gemini في بيئة الدالة) |
| توليد الأغلفة بالصور | `academy-cover` · `AcademyCoverStudio.tsx` · `comicCover.ts` | ✅ شغّال |
| أسئلة من فيديو/درس | `academy-video-quiz` + `academy-video-knowledge` · `videoQuiz.ts` · `AcademyKnowledgeLab.tsx` | ✅ شغّال |
| تصحيح المقالي والتشابه | RPC `private.text_match_ratio` / `submit_academy_quiz` · `AcademyEssayReview.tsx` | ✅ شغّال |
| ملخصات الدروس | `AcademyLessonSummaries.tsx` | ✅ شغّال |
| استوديو الواجبات والامتحانات | `AcademyHomeworkStudio.tsx` · `examIntake.ts` | ✅ شغّال |

---

## ٧) تقرير El ABBADY FUNNY

- المكوّن: `src/components/ElAbbadyFunny.tsx` (مربوط في `App.tsx`)، مع أصوله في `public/funny` (136 KB).
- التخزين: جدول `academy_app_workspaces` بمفتاح `el-abbady-funny` + نسخة محلية `adel-funny-v2-*` (يعني الشغل محفوظ حتى لو النت قطع).
- الحالة: ✅ شغّال — التعديلات بتتحفظ للمستخدم نفسه فقط (RLS على `academy_app_workspaces`).

## ٨) تقرير القاموس (٨٧ ألف كلمة)

- الإجمالي: **87,423 كلمة** (`public/dictionary/index.json`: `total: 87423`).
- مقسّم ٢٦ ملف حروف JSON (تحميل تدريجي على الموبايل) + ملف CSV كامل 2.8 MB ينزل من الزر الموجود.
- المصدر: ArabEyes English–Arabic (GPL) — مذكور في الملف.
- ⚠️ التحميل الحالي **CSV مش ZIP**. لو عايز ZIP كمان، دي إضافة زر جديدة (تغيير بصري بسيط) → محتاجة موافقتك.

---

## ٩) اللي اتحل في Pass 67

1. **QR login بقى ٥ دقايق** بدل ١٥ — في السيرفر (`TTL_MINUTES = 5`) والواجهة، مع عدّاد تنازلي بيوضّح الباقي وبيقفل لوحده.
2. **مفيش أي تغيير في باسورد الحساب**: الدخول بيتم بـmagic link (`generateLink({type:'magiclink'})` → `verifyOtp`) — بيغطيته اختبار بيمنع وجود أي `password` أو `updateUserById` أو `resetPassword` في الدالة.
3. **استخدام واحد**: الكود بيتقفل بعد أول مسح (`active: false` + `uses++` + `last_used_at`)، والأكواد القديمة بتتلغي عند إصدار كود جديد.
4. **حارس الهوية**: ٨٠ أصل بصري ببصمة SHA-256 + فحص مراجع البراند.
5. **زر الرجوع**: `.github/workflows/rollback.yml` + دليل `docs/ROLLBACK-AR.md`.
6. **٨ أصول بصرية أصلية رجعت** من الريبو القديم + ٥ مكوّنات (بدون ربط بالتنقّل).

## ١٠) الملفات اللي اتغيّرت في الباتش

| الملف | التغيير |
|---|---|
| `supabase/functions/academy-qr-login/index.ts` | TTL ١٥ → ٥ دقايق + رسائل ونص أمني |
| `src/components/AcademyQuickLogin.tsx` | نص ٥ دقايق + عدّاد تنازلي + عبارة «من غير تغيير باسورد» |
| `public/sw.js` | `v101` → `v102` |
| `tests/pass41-qr-login.test.mjs` | توقّع المدة بقى ٥ دقايق |
| `tests/pass24 …` (٢٦ ملف اختبار) | تحديث رقم كاش السيرفس وركر |
| `tests/pass67-qr-expiry.test.mjs` | **جديد** — ٥ اختبارات للـQR |
| `tests/identity-guard.test.mjs` + `tests/fixtures/identity-baseline.json` | **جديد** — حارس الهوية |
| `scripts/refresh-identity-baseline.mjs` | **جديد** — تحديث البصمة بموافقة صريحة فقط |
| `.github/workflows/rollback.yml` | **جديد** — زر الرجوع |
| `docs/ROLLBACK-AR.md`, `docs/ACADEMY-AUDIT-AR.md` | **جديد** — دليل الرجوع + التقرير ده |
| ٨ ملفات أصول + ٥ مكوّنات | **رجعت** من الريبو الأصلي (إضافة) |

## ١١) نتائج الاختبارات

```
npx tsc -b        ✅ بدون أخطاء
npm test          ✅ 420/420
npm run build     ✅ built in 5.35s · index 588.98 kB / 179.47 kB gzip
identity-guard    ✅ 6/6
pass67-qr-expiry  ✅ 5/5
```

## ١٢) مشاكل مفتوحة / تحتاج موافقة

| # | البند | محتاج إيه |
|---|---|---|
| ١ | المكوّنات الراجعة (`AcademyCommunityHub`, `AcademyHeroHall`, `UnifiedAppSuite`, `AcademyComicGallery/Trailer`) مش مربوطة بالتنقّل | موافقة على مكانها في الواجهة (تغيير بصري) |
| ٢ | زر تحميل قاموس بصيغة ZIP | موافقة (زر إضافي) |
| ٣ | أسرار التقارير الأسبوعية (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `REPORT_FROM`) لسه مش مضافة في GitHub | تتضاف من عندك في Settings → Secrets |
| ٤ | `academy-ocr` محتاجة مفتاح `GEMINI_API_KEY` في بيئة الدالة | يتأكد من الإعداد في Supabase |
| ٥ | الحدود المجانية: 1 GB ستوريج + 500 MB داتا | متابعة مع `docs/FREE-PLAN-2026-AR.md` |

## ١٣) الرجوع لأي نقطة

شوف `docs/ROLLBACK-AR.md`: من GitHub → Actions → **Rollback to a verified point** → اكتب اسم النقطة (tag زي `pass66-verified` أو commit) → اكتب `ROLLBACK` → Run. بيرجع الموقع لحالته السابقة في كوميت جديد من غير ما يمسح التاريخ ولا الداتا.
