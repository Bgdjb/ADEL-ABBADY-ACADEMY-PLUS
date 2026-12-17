# توليد أيقونات الأكاديمية من اللوجو

كل أيقونات الموقع (PNG + webp + SVG + صورة المشاركة) متولّدة من اللوجو الماستر:

- `docs/brand/academy-logo-master.png` — اللوجو الأصلي بخلفية شفافة (1254×1254).

## المقاسات الناتجة في `public/`
| الملف | الاستخدام |
| --- | --- |
| `academy-icon-512.png` | الأيقونة الأساسية (PWA + جوجل) |
| `academy-icon-192.png` | أندرويد |
| `academy-icon-180.png` | آيفون / apple-touch-icon |
| `academy-icon-maskable-512.png` | أندرويد maskable (اللوجو جوه المنطقة الآمنة) |
| `academy-icon.webp` | داخل واجهة الموقع |
| `favicon-96.png` · `favicon-48.png` | تاب المتصفح (نسخة مبسّطة) |
| `favicon.svg` · `academy-icon.svg` | نسخة متجهة (كأس + نجمة) |
| `academy-social.png` | ١٢٠٠×٦٣٠ للمشاركة على السوشيال |

## إعادة التوليد
```bash
npm i --no-save @resvg/resvg-js @fontsource/cairo
node scripts/brand/build-icons.mjs
```
السكربت بيقرأ اللوجو الماستر، بيقص الشعار (emblem) من غير سطر الكتابة، ويرسم الخلفية المتدرجة
ثم يصدّر كل المقاسات. صورة المشاركة بتستخدم خط Cairo (عربي + لاتيني) عشان النص العربي يظهر صح.
