# مشروع OKQA (كافيه طرطوس) — دليل التنفيذ + كل الأكواد

> **ملاحظة صريحة:** الكود مكتوب بنفس معمارية Dí piú (JSON + i18n + مكوّنات مشتركة) بس بهوية وترتيب مختلفين. أنا ما شغّلته عندي، فاختبره حسب قائمة الفحص بآخر الدليل.

---

## 1) شو تغيّر مقارنة مع Dí piú

| | Dí piú | OKQA |
|---|---|---|
| الطابع | داكن + علم إيطاليا + قهوة محروقة | **فاتح دافئ** (كريمي/بني/كراميل/أخضر ريحاني) مأخوذ من التصميم اللي بعتّه، وأحمر اللوغو كلون علامة |
| التنقل | أزرار علوية + قائمة جانبية | **شريط علوي ثابت** (Menu / Gallery / About / Location / Contact + زر Order) + قائمة جانبية كاملة |
| الهيدر الداخلي | صورة + أعلام | **شريط بني داكن بحافة سفلية مموجة** |
| الصفحة الرئيسية | هيرو + الأكثر طلباً | هيرو ← شريط صور ← الأصناف ← الأكثر طلباً ← قصتنا ← معرض ← زورونا |
| الصفحات | 7 | **11** (أضفنا: About، Gallery، Visit، Contact) |
| Tailwind | مستخدم | **غير مستخدم**: ملف CSS واحد `css/style.css`، بلا بناء ولا `--watch` |
| الأكثر طلباً | ملف `popularEN.json` | حقل `"popular": true` داخل المنتج نفسه |
| الإعدادات | `config.js` | **`data/config.json`** (كل شي قابل للتعديل بمكان واحد) |
| الفعاليات | مصفوفة بـ JS | **`data/events.json`**، والمنتهية بتختفي لحالها |
| ساعات الدوام | تحقق جزئي | تحقق كامل من `config.json` (حتى بعد منتصف الليل) |

**الميزات الموجودة (نفس Dí piú):** ثنائي اللغة EN/AR مع RTL، منيو بأصناف ديناميكية، صفحة منتج مع صور متعددة، مفضلة، سلة مع تغيير الكمية والحذف، اختيار طاولة، طلب واتساب بدون أسعار، حجز طاولة واتساب، فعاليات، قائمة جانبية مع خريطة، فوتر بأزرار شغالة، أزرار رجوع بكل الصفحات.

**الجديد:** تبويب "All" بالمنيو، صفحة اتصال (رسالة واتساب)، معرض صور مع تكبير، حذف الفعاليات المنتهية تلقائياً.

---

## 2) هيكل المشروع

```
okqa/
├─ index.html  menu.html  product.html  cart.html  book.html
├─ contact.html  favorites.html  events.html  gallery.html  about.html  visit.html
├─ css/style.css
├─ data/
│  ├─ config.json      ← الإعدادات
│  ├─ main.json        ← فهرس الأصناف
│  ├─ coffee.json  cold-drinks.json  desserts.json  food.json   ← ملف لكل صنف
│  ├─ gallery.json     ← صور المعرض
│  └─ events.json      ← الفعاليات
├─ images/
│  ├─ logo.jpg
│  ├─ main/      hero.jpg  coffee1.jfif  coffee2.jfif  coffee3.jfif  about.jpg
│  ├─ categories/  coffee.jpg  cold.jpg  desserts.jpg  food.jpg
│  ├─ menu/      (صور المنتجات)
│  ├─ gallery/   (صور المعرض)
│  └─ events/    (صور الفعاليات)
└─ js/
   ├─ core.js  i18n.js  ui.js
   └─ pages/  home.js  menu.js  product.js  cart.js  book.js
              contact.js  favorites.js  events.js  gallery.js
```

**احذف من المشروع القديم:** `js/translate.js` و`index.html` القديم (استبدلهم بالملفات تحت). مجلد `src/` وTailwind ما عادوا لازمين لهالمشروع. ما في `js/pages/about.js` ولا `visit.js` لأن الصفحتين بلا منطق.

---

## 3) كيف يشتغل (مختصر)

1. كل صفحة HTML فيها `<body data-page="اسم">` وسكربت واحد: `js/core.js`.
2. `core.js` يحمّل `data/config.json` أول، وبعدها بالترتيب: `i18n.js` ← `ui.js` ← `js/pages/<اسم>.js`.
3. `ui.js` يبني الهيدر والقائمة الجانبية والفوتر بكل صفحة، ويحتوي المكوّنات المشتركة (كرت المنتج، القلب، السعر، السلة، المفضلة). تعديل كرت المنتج بمكان واحد يتغيّر بكل الموقع.
4. **ممنوع** كتابة منتجات أو أرقام أو نصوص ثابتة بالـ JS/HTML. المحتوى بالـ JSON والنصوص بقاموس `i18n.js`.
5. المسارات كلها نسبة لملف الـ HTML: `./data/...` و`./images/...`.
6. شغّل الموقع عبر **Live Server** (فتح الملف مباشرة `file://` ما بيقرأ الـ JSON).

---

## 4) الصور اللي لازم تجهزها

| المسار | ملاحظة |
|---|---|
| `images/logo.jpg` | اللوغو اللي بعتّه (بيظهر دائري) |
| `images/main/hero.jpg` | موجودة عندك، يفضّل صورة عريضة |
| `images/main/coffee1.jfif` ...3 | موجودة عندك (يفضّل تحويلها لـ `.jpg` وتعديل المسار بـ `index.html`) |
| `images/main/about.jpg` | صورة داخل المقهى لقسم "قصتنا" |
| `images/categories/*.jpg` | صورة لكل صنف |
| `images/menu/*.jpg` | صور المنتجات |
| `images/gallery/*.jpg` | صور المعرض |

أسماء الملفات حساسة لحالة الأحرف على الاستضافة (`Latte.jpg` ≠ `latte.jpg`). خلّي الصور بحجم معقول (أقل من 300KB للمنتج) حتى يضل الموقع سريع.

---

## 5) كيف تكتب ملفات الـ JSON

### قواعد عامة (أهم سبب لكسر الموقع)
- علامات `"` المزدوجة فقط. ممنوع `'` وممنوع التعليقات `//`.
- فاصلة بين العناصر، **وبدون فاصلة بعد آخر عنصر**.
- أي خطأ بالملف بيخلي الصفحة فاضية. افحص الملف بـ jsonlint.com.

### `data/config.json`
| الحقل | معناه |
|---|---|
| `brand` | اسم العلامة (بيظهر برسالة الواتساب) |
| `whatsappNumber` | بصيغة دولية بدون `+` ولا أصفار ولا مسافات (`963944123456`) |
| `instagramUrl` / `messengerUrl` | روابط صفحاتك. اترك `messengerUrl` فاضي ليختفي زر ماسنجر |
| `map.lat` / `map.lng` | إحداثيات المحل: بخرائط غوغل كليك يمين على المكان، كبس على الرقمين ليتنسخوا |
| `map.url` | اختياري: رابط مشاركة جاهز يتغلب على الإحداثيات |
| `tablesCount` | عدد الطاولات |
| `openingHours.open/close` | بصيغة `HH:MM` (`00:00` = منتصف الليل) |
| `hoursText` / `address` | النص اللي بيظهر بالإنكليزي والعربي |
| `price.divider` | تقسيم السعر القديم للجديد (100 = حذف صفرين). اجعله `1` لو ما بدك سعرين |
| `price.showOld` | `false` ليظهر سعر واحد فقط |
| `defaultLang` | `"en"` أو `"ar"` |

### الأصناف
**إضافة صنف جديد = خطوتان فقط، بدون لمس أي كود:**
1. أنشئ `data/<id>.json`.
2. أضف سطره بـ `data/main.json`.

`id` الصنف لازم يكون فريد (ما تكرر متل ما صار بـ Dí piú).

### المنتج (داخل ملف الصنف)
```json
{
  "id": "1",
  "name": "Latte", "name_ar": "لاتيه",
  "tagline": "Smooth and creamy.", "tagline_ar": "ناعم وكريمي.",
  "descreption": "Espresso with steamed milk.", "descreption_ar": "إسبريسو مع حليب مبخّر.",
  "Price": "25000",
  "imgUrl": "./images/menu/latte.jpg",
  "images": ["./images/menu/latte.jpg", "./images/menu/latte-2.jpg"],
  "popular": true
}
```
- `id` فريد داخل نفس الملف.
- الأسماء حرفياً: `Price` بحرف P كبير، و`descreption` بهالإملاء (الكود بيقرأها هيك).
- `Price` هو **السعر القديم**؛ الجديد = القديم ÷ `price.divider`.
- `images` و`tagline` و`popular` اختيارية. المنتجات اللي فيها `"popular": true` بتظهر بالرئيسية (أول 4).
- الحقول العربية اختيارية (إذا نسيتها بيعرض الإنكليزي).

### المعرض `data/gallery.json`
```json
{ "images": [ { "src": "./images/gallery/1.jpg", "alt": "Latte art", "alt_ar": "لاتيه آرت" } ] }
```

### الفعاليات `data/events.json`
```json
{ "events": [
  { "title": "Live Music Night", "title_ar": "أمسية موسيقى حية",
    "date": "2027-01-15", "time": "8:00 PM",
    "description": "An evening of live jazz.", "description_ar": "أمسية جاز حية.",
    "imgUrl": "./images/events/live.jpg" }
] }
```
- `date` بصيغة `YYYY-MM-DD` بالضبط. الفعالية بتختفي أوتوماتيك بعد انتهاء يومها.
- `time` و`description` و`imgUrl` اختيارية.
- لو بدك تكتب HTML بإيدك بصفحة الفعاليات، في مكان معلّم بتعليق داخل `events.html`.

---

## 6) الهوية البصرية (لا تضف ألواناً غيرها)

| الاستخدام | القيمة |
|---|---|
| خلفية الصفحة | `#f4e9dc` |
| كرت/ورقة | `#fbf5ec` |
| حدود/رمل | `#e3cdb4` |
| كراميل (تمييز) | `#b98258` |
| بني داكن (نص/أزرار/فوتر) | `#3b2a1f` |
| كحلي | `#2b3441` |
| أخضر ريحاني | `#84957a` |
| أحمر اللوغو (عدّادات) | `#a31d2f` |
| واتساب | `#1f9d55` |

**الخطوط:** عناوين Playfair Display، نص DM Sans، وللعربي Cairo.
**الحيوية:** حافة موجة سفلية بالهيرو وشريط الصفحات وصور الكروت، وظهور ناعم للكروت (يُلغى تلقائياً مع `prefers-reduced-motion`).

لتغيير ألوان الموجة: بـ `css/style.css` الأكواد `%23f4e9dc` و`%23fbf5ec` داخل `data:image/svg+xml` (`%23` = `#`).

---

## 7) قائمة فحص قبل النشر
1. `Ctrl+Shift+R` على كل صفحة، وافتح Console (F12) وتأكد ما في أخطاء.
2. بدّل اللغة: الصفحة بتنعكس RTL والنصوص كلها بتتبدّل.
3. جرّب كل تبويب بالمنيو، ثم صفحة منتج، وزر القلب والإضافة للسلة.
4. بالسلة: غيّر الكمية، احذف، اختر طاولة، وابعت. تأكد الرسالة مرتبة وبلا أسعار.
5. جرّب الحجز (ساعة خارج الدوام لازم ترفض) وصفحة التواصل.
6. القائمة الجانبية: الروابط والخريطة.
7. جرّب عالموبايل (320px) والتابلت واللابتوب.

## 8) حدود معروفة
- ما في Backend: الطلب والحجز برابط واتساب والزبون هو اللي بيضغط "إرسال".
- السلة والمفضلة محفوظتين بمتصفح الزبون على جهازه فقط.
- السلة والمفضلة بتحفظ **نسخة** من المنتج: تغيير السعر بالـ JSON ما بيغيّر اللي ضافه قبل.
- الخريطة تحتاج إنترنت وإحداثيات صحيحة (اللي بالملف تقريبية لطرطوس، غيّرها).
- الفوتر مثبّت عاليسار بكل اللغات (متل Dí piú). لو بدك يتبع اللغة، احذف `direction:ltr;text-align:left` من `.foot` بالـ CSS.

---

# الأكواد (كل ملف باسمه)

## `data/config.json`
```json
{
  "brand": "okqa",
  "defaultLang": "en",
  "whatsappNumber": "963000000000",
  "instagramUrl": "https://instagram.com/",
  "messengerUrl": "",
  "map": { "lat": 34.889, "lng": 35.8866, "url": "" },
  "tablesCount": 12,
  "openingHours": { "open": "08:00", "close": "00:00" },
  "hoursText": { "en": "Daily 8am – 12am", "ar": "يومياً 8 ص – 12 م" },
  "address": { "en": "Tartus, Syria", "ar": "طرطوس، سوريا" },
  "price": { "divider": 100, "showOld": true }
}
```

## `data/main.json`
```json
{
  "categories": [
    { "id": "coffee", "name": "Coffee & Hot Drinks", "name_ar": "قهوة ومشروبات ساخنة", "image": "./images/categories/coffee.jpg", "file": "./data/coffee.json" },
    { "id": "cold-drinks", "name": "Cold Drinks", "name_ar": "مشروبات باردة", "image": "./images/categories/cold.jpg", "file": "./data/cold-drinks.json" },
    { "id": "desserts", "name": "Desserts", "name_ar": "حلويات", "image": "./images/categories/desserts.jpg", "file": "./data/desserts.json" },
    { "id": "food", "name": "Food", "name_ar": "طعام", "image": "./images/categories/food.jpg", "file": "./data/food.json" }
  ]
}
```

## `data/coffee.json`
```json
{
  "products": [
    { "id": "1", "name": "Latte", "name_ar": "لاتيه", "descreption": "Espresso with steamed milk.", "descreption_ar": "إسبريسو مع حليب مبخّر.", "Price": "25000", "imgUrl": "./images/menu/latte.jpg", "popular": true },
    { "id": "2", "name": "Cappuccino", "name_ar": "كابتشينو", "descreption": "Espresso with milk foam.", "descreption_ar": "إسبريسو مع رغوة حليب.", "Price": "25000", "imgUrl": "./images/menu/cappuccino.jpg" }
  ]
}
```

## `data/cold-drinks.json`
```json
{
  "products": [
    { "id": "1", "name": "Iced Coffee", "name_ar": "قهوة مثلجة", "descreption": "Cold brew over ice.", "descreption_ar": "قهوة باردة مع الثلج.", "Price": "28000", "imgUrl": "./images/menu/iced-coffee.jpg", "popular": true },
    { "id": "2", "name": "Matcha", "name_ar": "ماتشا", "descreption": "Iced matcha with milk.", "descreption_ar": "ماتشا مثلجة مع الحليب.", "Price": "32000", "imgUrl": "./images/menu/matcha.jpg" }
  ]
}
```

## `data/desserts.json`
```json
{
  "products": [
    { "id": "1", "name": "Chocolate Cake", "name_ar": "كيك الشوكولا", "descreption": "Rich layered chocolate cake.", "descreption_ar": "كيك شوكولا غني بطبقات.", "Price": "30000", "imgUrl": "./images/menu/cake.jpg", "popular": true },
    { "id": "2", "name": "Waffles", "name_ar": "وافل", "descreption": "Warm waffles with toppings.", "descreption_ar": "وافل دافئ مع إضافات.", "Price": "35000", "imgUrl": "./images/menu/waffles.jpg" }
  ]
}
```

## `data/food.json`
```json
{
  "products": [
    { "id": "1", "name": "Croissant", "name_ar": "كرواسان", "descreption": "Buttery and freshly baked.", "descreption_ar": "بالزبدة ومخبوز طازج.", "Price": "18000", "imgUrl": "./images/menu/croissant.jpg" },
    { "id": "2", "name": "Cookies", "name_ar": "كوكيز", "descreption": "Soft chocolate chip cookies.", "descreption_ar": "كوكيز طرية برقائق الشوكولا.", "Price": "15000", "imgUrl": "./images/menu/cookies.jpg" }
  ]
}
```

## `data/gallery.json`
```json
{
  "images": [
    { "src": "./images/gallery/1.jpg", "alt": "Inside OKQA", "alt_ar": "داخل OKQA" },
    { "src": "./images/gallery/2.jpg", "alt": "Latte art", "alt_ar": "لاتيه آرت" },
    { "src": "./images/gallery/3.jpg", "alt": "Iced drinks", "alt_ar": "مشروبات مثلجة" },
    { "src": "./images/gallery/4.jpg", "alt": "Desserts", "alt_ar": "حلويات" }
  ]
}
```

## `data/events.json`
```json
{ "events": [] }
```

## `css/style.css`
```css
@import url("https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=DM+Sans:wght@400;500;700&family=Cairo:wght@400;600;700&display=swap");
@import url("https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css");

:root{--cream:#f4e9dc;--paper:#fbf5ec;--sand:#e3cdb4;--caramel:#b98258;--brown:#3b2a1f;--navy:#2b3441;--sage:#84957a;--brand:#a31d2f;--muted:#7a6454;--wa:#1f9d55}
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;min-height:100vh;display:flex;flex-direction:column;background:var(--cream);color:var(--brown);font-family:"DM Sans",system-ui,sans-serif;line-height:1.55}
html[dir="rtl"] body,html[dir="rtl"] h1,html[dir="rtl"] h2,html[dir="rtl"] h3,html[dir="rtl"] .brand span{font-family:"Cairo",system-ui,sans-serif}
main{flex:1}
img{max-width:100%}
a{color:inherit}
button{font-family:inherit}
h1,h2,h3{font-family:"Playfair Display",Georgia,serif;line-height:1.15;margin:0}
p{margin:0}
[hidden]{display:none!important}
:focus-visible{outline:3px solid var(--caramel);outline-offset:2px}
.wrap{max-width:72rem;margin:0 auto;padding:0 1rem}
.section{padding:2.2rem 0}
.muted{color:var(--muted)}
.center{text-align:center}
.no-scrollbar{scrollbar-width:none;-ms-overflow-style:none}
.no-scrollbar::-webkit-scrollbar{display:none}
html[dir="rtl"] .flip{transform:scaleX(-1)}

/* ===== شريط علوي ===== */
.site-header{position:sticky;top:0;z-index:50;background:rgba(244,233,220,.92);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid var(--sand)}
.bar{display:flex;align-items:center;justify-content:space-between;gap:.75rem;min-height:4rem}
.brand{display:flex;align-items:center;gap:.6rem;text-decoration:none}
.brand img{width:2.5rem;height:2.5rem;border-radius:50%;object-fit:cover}
.brand span{font-size:1.6rem;font-weight:700;letter-spacing:-.03em;color:var(--brown)}
.links{display:none;gap:1.6rem}
.links a{text-decoration:none;font-size:.92rem;font-weight:500;padding:.3rem 0;border-bottom:2px solid transparent}
.links a.is-current{border-color:var(--caramel)}
@media(min-width:900px){.links{display:flex}}
.actions{display:flex;align-items:center;gap:.5rem}
.btn-ico{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.3rem;min-width:2.5rem;height:2.5rem;padding:0 .7rem;border:1px solid var(--sand);border-radius:99px;background:var(--paper);color:var(--brown);font-size:.8rem;font-weight:700;text-decoration:none;cursor:pointer;transition:background .2s,color .2s}
.btn-ico:active{background:var(--brown);color:var(--cream)}
.btn-ico .badge{position:absolute;top:-.3rem;inset-inline-end:-.3rem}
.btn-dark{display:inline-flex;align-items:center;gap:.5rem;height:2.5rem;padding:0 1rem;border-radius:99px;background:var(--brown);color:var(--cream);font-size:.85rem;font-weight:700;text-decoration:none;transition:background .2s}
.btn-dark:active{background:var(--caramel)}
@media(max-width:480px){.btn-dark>span[data-i18n]{display:none}.btn-dark{padding:0 .8rem}}
.badge{display:inline-flex;align-items:center;justify-content:center;min-width:1.25rem;height:1.25rem;padding:0 .3rem;border-radius:99px;background:var(--brand);color:#fff;font-size:.7rem;font-weight:700}
@media(hover:hover){.btn-ico:hover{background:var(--brown);color:var(--cream)}.btn-dark:hover{background:var(--caramel)}.links a:hover{border-color:var(--sand)}}

/* ===== موجة سفلية ===== */
.wave-bottom{position:relative}
.wave-bottom::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2.2rem;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 60' preserveAspectRatio='none'%3E%3Cpath fill='%23f4e9dc' d='M0,30 C240,60 480,0 720,30 C960,60 1200,0 1440,30 L1440,60 L0,60 Z'/%3E%3C/svg%3E") center/100% 100% no-repeat}

/* ===== هيرو ===== */
.hero{display:flex;align-items:center;min-height:72vh;padding:4rem 0 5rem;color:#fff;background:url("../images/main/hero.jpg") center/cover no-repeat var(--brown)}
.hero::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(43,28,19,.88),rgba(43,28,19,.35))}
html[dir="rtl"] .hero::before{background:linear-gradient(270deg,rgba(43,28,19,.88),rgba(43,28,19,.35))}
.hero .wrap{position:relative;z-index:1;width:100%}
.hero p.eyebrow{max-width:26rem;color:#ecd5bd;font-size:1rem;margin-bottom:.9rem}
.hero h1{font-size:clamp(2.4rem,7vw,4.4rem);font-weight:700;margin-bottom:1.6rem;animation:rise .7s ease both}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:.6rem;padding:.8rem 1.5rem;border:0;border-radius:99px;background:var(--brown);color:var(--cream);font-size:.95rem;font-weight:700;text-decoration:none;cursor:pointer;transition:background .2s}
.btn:active{background:var(--caramel)}
.btn--light{background:var(--paper);color:var(--brown)}
.btn--wa{background:var(--wa);color:#fff;width:100%}
.btn--ghost{background:transparent;color:var(--brown);border:1px solid var(--brown)}
.btn--danger{background:transparent;color:var(--brand);border:1px solid var(--brand);width:100%}
@media(hover:hover){.btn:hover{background:var(--caramel)}.btn--light:hover{background:#fff}.btn--wa:hover{background:#17803f}.btn--ghost:hover{background:var(--brown);color:var(--cream)}.btn--danger:hover{background:var(--brand);color:#fff}}

/* ===== رأس الصفحات الداخلية ===== */
.page-head{padding:1.4rem 0 4rem;text-align:center;color:var(--cream);background:radial-gradient(circle at 20% 0,#52392a,var(--brown) 65%)}
.page-head h1{font-size:clamp(1.9rem,5vw,2.8rem);margin-top:.9rem}
.page-head p.sub{margin-top:.4rem;color:#d9bfa4}
.back{display:inline-flex;align-items:center;gap:.5rem;padding:.4rem .9rem;border:1px solid rgba(255,255,255,.3);border-radius:99px;color:var(--cream);font-size:.85rem;font-weight:500;text-decoration:none}
.page-head .back{float:inline-start}
.back.dark{color:var(--brown);border-color:var(--sand);background:var(--paper)}
.page-head .wrap::after{content:"";display:block;clear:both}

/* ===== عناوين الأقسام ===== */
.section-head{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;margin-bottom:1.1rem}
.section-title{font-size:clamp(1.5rem,4vw,2.1rem)}
.link-more{font-weight:700;font-size:.9rem;color:var(--caramel);text-decoration:none}

/* ===== شريط الصور بالرئيسية ===== */
.strip{display:flex;gap:.8rem;margin-top:1.2rem;overflow-x:auto}
.strip img{flex:0 0 auto;width:14rem;height:11rem;object-fit:cover;border-radius:1.6rem}

/* ===== تبويبات ===== */
.tabs{display:flex;gap:.5rem;overflow-x:auto;padding-bottom:.4rem;margin-bottom:1.2rem}
.tab{flex:0 0 auto;padding:.5rem 1.1rem;border:1px solid var(--sand);border-radius:99px;background:var(--paper);color:var(--brown);font-size:.88rem;font-weight:700;cursor:pointer;transition:background .2s,color .2s}
.tab.is-active{background:var(--brown);border-color:var(--brown);color:var(--cream)}
@media(hover:hover){.tab:not(.is-active):hover{border-color:var(--caramel)}}

/* ===== الشبكات والكروت ===== */
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:1rem}
@media(min-width:768px){.grid{grid-template-columns:repeat(3,1fr);gap:1.25rem}}
@media(min-width:1024px){.grid{grid-template-columns:repeat(4,1fr)}}
.cats{display:grid;grid-template-columns:repeat(2,1fr);gap:1rem}
@media(min-width:768px){.cats{grid-template-columns:repeat(4,1fr)}}
.cat-tile{position:relative;display:flex;align-items:flex-end;aspect-ratio:1/1.15;padding:1rem;border-radius:1.6rem;overflow:hidden;color:#fff;text-decoration:none;background:var(--sand) center/cover no-repeat}
.cat-tile::before{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(43,28,19,.82),transparent 60%)}
.cat-tile span{position:relative;font-family:"Playfair Display",Georgia,serif;font-size:1.15rem;font-weight:700;line-height:1.2}
html[dir="rtl"] .cat-tile span{font-family:"Cairo",sans-serif}
.pcard{position:relative;overflow:hidden;cursor:pointer;border:1px solid var(--sand);border-radius:1.5rem;background:var(--paper);box-shadow:0 2px 10px rgba(59,42,31,.06);transition:transform .2s,box-shadow .2s}
@media(hover:hover){.pcard:hover{transform:translateY(-3px);box-shadow:0 10px 24px rgba(59,42,31,.14)}}
.pimg{position:relative;aspect-ratio:4/3;background:var(--sand)}
.pimg img{display:block;width:100%;height:100%;object-fit:cover}
.pimg::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:1.1rem;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 60' preserveAspectRatio='none'%3E%3Cpath fill='%23fbf5ec' d='M0,30 C240,60 480,0 720,30 C960,60 1200,0 1440,30 L1440,60 L0,60 Z'/%3E%3C/svg%3E") center/100% 100% no-repeat}
.pbody{padding:.4rem 1rem 1.1rem;text-align:center}
.pbody h3{font-size:1.1rem;text-transform:capitalize}
.pbody p{min-height:1.2rem;margin-top:.25rem;font-size:.8rem;color:var(--muted)}
.heart-btn{position:absolute;top:.6rem;inset-inline-end:.6rem;z-index:2;display:inline-flex;align-items:center;justify-content:center;width:2.3rem;height:2.3rem;border:0;border-radius:50%;background:rgba(251,245,236,.95);color:var(--muted);font-size:1rem;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2);transition:transform .15s}
.heart-btn:active{transform:scale(.88)}
.heart-btn.is-fav{color:var(--brand)}
.heart-btn.static{position:static;flex:0 0 auto;border:1px solid var(--sand)}

/* ===== السعر ===== */
.price-box{display:grid;gap:.45rem;margin-top:.85rem}
.price-item{display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.45rem .9rem;border:1px solid var(--sand);border-radius:99px;background:#fff}
.price-item--new{border-color:var(--caramel);background:#fff6ec}
.price-label{font-size:.7rem;font-weight:700;color:var(--muted)}
.price-value{font-size:1rem;font-weight:700;line-height:1}
.price-item--new .price-value{font-size:1.1rem;color:#8a5230}
.price-cur{margin-inline-start:.25rem;font-size:.65rem;font-weight:700;color:var(--muted)}

/* ===== ظهور ناعم ===== */
.reveal{opacity:0;transform:translateY(10px);transition:opacity .4s ease,transform .4s ease}
.reveal.in{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.reveal{opacity:1;transform:none}}

/* ===== كروت وفورم ===== */
.card{padding:1.3rem;border:1px solid var(--sand);border-radius:1.5rem;background:var(--paper)}
.narrow{max-width:40rem;margin:0 auto}
.empty{padding:2.5rem 1rem;text-align:center}
.empty i.big{font-size:2.6rem;color:var(--caramel)}
.empty h3{margin-top:.8rem;font-size:1.3rem}
.empty p{margin:.4rem 0 1.2rem;color:var(--muted);font-size:.92rem}
.form{display:grid;gap:1rem}
.field label{display:block;margin-bottom:.35rem;font-size:.85rem;font-weight:700}
.field input,.field textarea{width:100%;padding:.75rem .95rem;border:1px solid var(--sand);border-radius:1rem;background:#fff;color:var(--brown);font:inherit;font-size:.95rem;outline:none;color-scheme:light;transition:border-color .2s,box-shadow .2s}
.field input:focus,.field textarea:focus{border-color:var(--caramel);box-shadow:0 0 0 3px rgba(185,130,88,.25)}
.field textarea{min-height:6rem;resize:vertical}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:.75rem}
.stepper{display:inline-flex;align-items:center;gap:.4rem;padding:.3rem;border:1px solid var(--sand);border-radius:1rem;background:#fff}
.stepper button{width:2.4rem;height:2.4rem;border:0;border-radius:.75rem;background:var(--cream);color:var(--brown);font-size:1.2rem;font-weight:700;cursor:pointer}
.stepper output{min-width:2.2rem;text-align:center;font-size:1.1rem;font-weight:700}
.err{min-height:1.3rem;margin-top:.3rem;color:var(--brand);font-size:.85rem;font-weight:700}
.ok{min-height:1.3rem;margin-top:.6rem;color:#4f6a45;font-size:.9rem;font-weight:700}
.two{display:grid;gap:1rem}
@media(min-width:768px){.two{grid-template-columns:1.2fr 1fr}}
.btn-row{display:grid;gap:.6rem}

/* ===== صفحة المنتج ===== */
.product{display:grid;gap:1.6rem;margin-top:1.2rem}
@media(min-width:768px){.product{grid-template-columns:1fr 1fr;align-items:start}}
.gal{position:relative;overflow:hidden;border-radius:1.8rem;background:var(--sand);aspect-ratio:1/1}
.gal img{display:block;width:100%;height:100%;object-fit:cover}
.gal-btn{position:absolute;top:50%;width:2.4rem;height:2.4rem;margin-top:-1.2rem;border:0;border-radius:50%;background:rgba(59,42,31,.6);color:#fff;font-size:1.4rem;cursor:pointer}
.gal-btn.prev{left:.6rem}.gal-btn.next{right:.6rem}
.p-top{display:flex;align-items:flex-start;justify-content:space-between;gap:1rem}
.p-top h1{font-size:clamp(1.7rem,4vw,2.4rem);text-transform:capitalize}
.tagline{margin-top:.3rem;color:var(--caramel);font-weight:700}
.p-info .muted{margin-top:.8rem}
.p-info .stepper{margin:1.1rem 0}
.p-info .btn{width:100%}

/* ===== السلة ===== */
.citem{display:flex;gap:.9rem;padding:.8rem;border:1px solid var(--sand);border-radius:1.3rem;background:var(--paper)}
.citem img{flex:0 0 auto;width:5.5rem;height:5.5rem;border-radius:1rem;object-fit:cover}
.cinfo{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:space-between;gap:.5rem}
.ctop{display:flex;justify-content:space-between;gap:.5rem}
.ctop h3{font-size:1.05rem;text-transform:capitalize}
.rm{flex:0 0 auto;height:1.9rem;padding:0 .7rem;border:1px solid var(--brand);border-radius:99px;background:transparent;color:var(--brand);font-size:.75rem;font-weight:700;cursor:pointer}
.cbot{display:flex;align-items:center;justify-content:space-between;gap:.5rem}
.qty{display:flex;align-items:center;gap:.5rem;font-weight:700}
.qty button{width:2rem;height:2rem;border:1px solid var(--sand);border-radius:50%;background:#fff;color:var(--brown);font-size:1.1rem;font-weight:700;cursor:pointer}
.qty button:disabled{opacity:.35;cursor:not-allowed}
.line{font-weight:700;color:#8a5230}
.total{margin:1.2rem 0;padding:.7rem 1.1rem;border:1px solid var(--caramel);border-radius:99px;background:#fff6ec;text-align:center;font-weight:700}
.tables{display:grid;grid-template-columns:repeat(auto-fill,minmax(3rem,1fr));gap:.5rem;margin-top:.6rem}
.table-chip{height:2.7rem;border:1px solid var(--sand);border-radius:.9rem;background:#fff;color:var(--brown);font-weight:700;cursor:pointer}
.table-chip.is-active{border-color:var(--brown);background:var(--brown);color:var(--cream)}

/* ===== about / visit / contact ===== */
.teaser{display:grid;overflow:hidden;padding:0}
@media(min-width:768px){.teaser{grid-template-columns:1fr 1fr}}
.teaser img{display:block;width:100%;height:100%;min-height:14rem;object-fit:cover}
.teaser .txt{padding:1.6rem;display:grid;gap:.8rem;align-content:center}
.vibes{display:grid;gap:.5rem;margin:.6rem 0;padding:0;list-style:none}
.vibes li{display:flex;align-items:center;gap:.6rem;font-weight:700}
.vibes i{color:var(--sage)}
.map{width:100%;height:16rem;border:0;border-radius:1.2rem;background:var(--sand)}
.info-row{display:flex;gap:.8rem;align-items:flex-start;margin-bottom:1rem}
.info-row i{width:1.4rem;margin-top:.2rem;color:var(--caramel);text-align:center}
.info-row b{display:block}
.socials{display:flex;gap:.6rem;margin-top:.6rem}
.circle{display:inline-flex;align-items:center;justify-content:center;width:2.6rem;height:2.6rem;border-radius:50%;background:var(--brown);color:var(--cream);text-decoration:none}

/* ===== معرض الصور ===== */
.masonry{columns:2;column-gap:.75rem}
@media(min-width:768px){.masonry{columns:3}}
.masonry img{display:block;width:100%;margin-bottom:.75rem;border-radius:1.2rem;cursor:zoom-in}
.mini-gal{display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem}
.mini-gal img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:1.1rem;display:block}
@media(min-width:768px){.mini-gal{grid-template-columns:repeat(6,1fr)}}
.lightbox{position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:1rem;background:rgba(20,12,8,.9);cursor:zoom-out}
.lightbox img{max-width:100%;max-height:90vh;border-radius:1rem}

/* ===== فعاليات ===== */
.events{display:grid;gap:1rem}
.event img{display:block;width:100%;height:12rem;margin-bottom:.9rem;border-radius:1.1rem;object-fit:cover}
.event h3{font-size:1.3rem}
.event .meta{margin-top:.25rem;color:var(--caramel);font-size:.85rem;font-weight:700}
.event p.d{margin-top:.5rem;color:var(--muted);font-size:.92rem}

/* ===== قائمة جانبية ===== */
.overlay{position:fixed;inset:0;z-index:90;background:rgba(20,12,8,.55);opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}
.overlay.open{opacity:1;visibility:visible}
.drawer{position:fixed;top:0;bottom:0;inset-inline-end:0;z-index:100;display:flex;flex-direction:column;width:min(22rem,88vw);overflow-y:auto;background:var(--brown);color:var(--cream);transform:translateX(105%);visibility:hidden;transition:transform .3s ease,visibility .3s}
html[dir="rtl"] .drawer{transform:translateX(-105%)}
.drawer.open{transform:none;visibility:visible}
.d-head{display:flex;align-items:center;justify-content:space-between;padding:1rem 1.1rem;border-bottom:1px solid rgba(255,255,255,.12)}
.d-head .brand span{color:var(--cream)}
.d-head .btn-ico{background:transparent;color:var(--cream);border-color:rgba(255,255,255,.3)}
.d-sec{padding:1rem 1rem 0}
.d-label{margin-bottom:.4rem;color:#d9bfa4;font-size:.8rem;font-weight:700}
.d-link{display:flex;align-items:center;gap:.8rem;padding:.7rem .8rem;border-radius:.9rem;color:var(--cream);font-weight:500;text-decoration:none}
.d-link i{width:1.4rem;text-align:center;color:#d9bfa4}
.d-link .badge{margin-inline-start:auto}
.d-link.is-current{background:rgba(185,130,88,.3)}
@media(hover:hover){.d-link:hover{background:rgba(255,255,255,.08)}}
.d-map{position:relative;height:11rem;overflow:hidden;border-radius:1rem;background:#2d1f16}
.d-map iframe{width:100%;height:100%;border:0;pointer-events:none}
.d-map a{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:.6rem;text-decoration:none}
.d-map a span{padding:.4rem .9rem;border-radius:99px;background:var(--caramel);color:#fff;font-size:.78rem;font-weight:700}
.d-end{height:1.5rem;flex-shrink:0}

/* ===== فوتر ===== */
.site-footer{margin-top:2.5rem;background:var(--brown);color:var(--cream)}
.foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1.2rem;padding:2rem 1rem;direction:ltr;text-align:left}
.foot-brand{display:flex;align-items:center;gap:.8rem}
.foot-brand img{width:3rem;height:3rem;border-radius:50%;object-fit:cover}
.foot-name{font-size:1.5rem;font-weight:700;letter-spacing:-.03em}
.foot-brand p:last-child{max-width:20rem;color:#d9bfa4;font-size:.85rem}
.foot-social{display:flex;flex-wrap:wrap;gap:.6rem}
.foot-social a{display:inline-flex;align-items:center;gap:.5rem;padding:.55rem 1rem;border:1px solid rgba(255,255,255,.3);border-radius:99px;color:var(--cream);font-size:.85rem;font-weight:700;text-decoration:none;transition:background .2s}
.foot-social a:active{background:var(--caramel)}
@media(hover:hover){.foot-social a:hover{background:var(--caramel);border-color:var(--caramel)}}
.foot-line{padding:1rem;border-top:1px solid rgba(255,255,255,.12);color:#d9bfa4;font-size:.72rem;letter-spacing:.18em;text-align:center}
.foot-copy{padding:0 1rem 1.2rem;color:#b89c82;font-size:.75rem;text-align:center}
```

## `js/core.js`
```js
// يحمّل الإعدادات أول، ثم i18n ثم ui ثم سكربت الصفحة (حسب data-page)
(function () {
  var page = document.body.getAttribute("data-page");

  function load(list) {
    var i = 0;
    (function next() {
      if (i >= list.length) return;
      var s = document.createElement("script");
      s.src = "./js/" + list[i++] + ".js";
      s.onload = next;
      s.onerror = function () { console.error("Failed to load", s.src); next(); };
      document.head.appendChild(s);
    })();
  }

  function start() {
    load(["i18n", "ui"].concat(page ? ["pages/" + page] : []));
  }

  var x = new XMLHttpRequest();
  x.open("GET", "./data/config.json", true);
  x.onload = function () {
    try { window.CFG = JSON.parse(x.responseText); } catch (e) { console.error("config.json is invalid JSON", e); window.CFG = {}; }
    start();
  };
  x.onerror = function () { window.CFG = {}; start(); };
  x.send();
})();
```

## `js/i18n.js`
```js
(function () {
  var CFG = window.CFG || {};
  var KEY = "okqa_lang";

  var dict = {
    en: {
      home: "Home", menu: "Menu", gallery: "Gallery", about: "About", location: "Location", contact: "Contact",
      order: "Order", events: "Events", book: "Book a table", favorites: "Favorites",
      openMenu: "Open menu", close: "Close", explore: "Explore", contactUs: "Contact us",
      whatsapp: "WhatsApp", instagram: "Instagram", messenger: "Messenger", ourLocation: "Our location", openInMaps: "Open in Maps",
      backHome: "Home", backMenu: "Menu",

      brewing: "Brewing more than coffee. We brew experiences.",
      heroTitle1: "A little pause,", heroTitle2: "a better day.", exploreMenu: "Explore the menu",
      goodCoffee1: "Good coffee.", goodCoffee2: "Good mood.",
      goodCoffeeSub: "A cozy spot in Tartus for coffee, desserts and more.",
      exploreCats: "Explore our menu", mostLoved: "Most loved", viewAll: "View all",
      storyTeaser: "A cozy café in Tartus, where good coffee meets good vibes.", readMore: "Read more",
      seeGallery: "See the gallery", visitUs: "Visit us",

      menuTitle: "Our Menu", menuSub: "Fresh, handmade, made with care.", all: "All", noItems: "No items here yet.",
      addToOrder: "Add to order", added: "Added {qty} × {name} to your order", price: "Price", priceNew: "New", priceOld: "Old", sy: "S.Y",
      addFav: "Add to favorites", removeFav: "Remove from favorites", notFound: "Product not found",

      cartTitle: "Your Order", items: "items", total: "Total",
      cartEmptyTitle: "Your order is empty", cartEmptyText: "Add some tasty drinks and desserts first.", browseMenu: "Browse menu",
      chooseTable: "Choose your table", tableRequired: "Please choose a table first.",
      orderWhatsapp: "Order via WhatsApp", clearCart: "Clear order", remove: "Remove", confirmClear: "Clear all items?",

      bookTitle: "Book a Table", bookSub: "We'd love to host you", bookName: "Your name", bookNamePh: "e.g. Ahmad",
      bookGuests: "Number of guests", bookDate: "Date", bookTime: "Time", bookNotes: "Notes (optional)",
      bookNotesPh: "Birthday, window seat, ...", bookSend: "Book via WhatsApp",
      errName: "Please enter your name.", errDate: "Please choose a date.", errTime: "Please choose a time.",
      errHours: "That time is outside our opening hours.", errPast: "This time has already passed.",

      contactTitle: "Contact Us", contactSub: "Have a question? Reach out!", yourName: "Your name", yourMessage: "Your message",
      sendMessage: "Send message", chatWhatsapp: "Chat on WhatsApp", followUs: "Follow us", errMessage: "Please write a message.",

      aboutTitle: "Our Story",
      aboutP1: "OKQA is a cozy café in Tartus, where good coffee meets good vibes.",
      aboutP2: "We believe a little pause can make a better day, so we brew with care, bake fresh and keep every corner warm.",
      vibe1: "Relax", vibe2: "Study & Work", vibe3: "Enjoy every sip", mood: "More than a café… it's a mood.",

      galleryTitle: "Our Gallery", gallerySub: "A peek inside OKQA.", galleryEmpty: "Photos coming soon.",
      visitTitle: "Visit Us", visitSub: "We'd love to see you.", address: "Address", hours: "Opening hours", getDirections: "Get directions",

      eventsTitle: "Events", eventsEmptyTitle: "No events right now", eventsEmptyText: "We're planning something special. Check back soon!",
      favTitle: "Favorites", favEmptyTitle: "No favorites yet", favEmptyText: "Tap the heart on any item to save it here.",

      footerDesc: "Crafted coffee & warm moments every single day.",
      footerTags: "OKQA • TARTUS, SYRIA • COFFEE • DESSERTS • GOOD VIBES",
      footerCopy: "© 2026 OKQA. All rights reserved."
    },
    ar: {
      home: "الرئيسية", menu: "القائمة", gallery: "المعرض", about: "من نحن", location: "الموقع", contact: "تواصل معنا",
      order: "الطلب", events: "الفعاليات", book: "احجز طاولة", favorites: "المفضلة",
      openMenu: "فتح القائمة", close: "إغلاق", explore: "استكشف", contactUs: "تواصل معنا",
      whatsapp: "واتساب", instagram: "إنستغرام", messenger: "ماسنجر", ourLocation: "موقعنا", openInMaps: "افتح في الخرائط",
      backHome: "الرئيسية", backMenu: "القائمة",

      brewing: "نحن نحضّر أكثر من القهوة، نحن نحضّر تجارب.",
      heroTitle1: "استراحة صغيرة،", heroTitle2: "ويوم أجمل.", exploreMenu: "استكشف القائمة",
      goodCoffee1: "قهوة جيدة.", goodCoffee2: "مزاج جيد.",
      goodCoffeeSub: "مكان دافئ في طرطوس للقهوة والحلويات وأكثر.",
      exploreCats: "استكشف قائمتنا", mostLoved: "الأكثر طلباً", viewAll: "عرض الكل",
      storyTeaser: "مقهى دافئ في طرطوس، حيث تلتقي القهوة الجيدة بالأجواء الجميلة.", readMore: "اقرأ المزيد",
      seeGallery: "شاهد المعرض", visitUs: "زورونا",

      menuTitle: "قائمتنا", menuSub: "طازج، محضّر بيدينا، وبكل عناية.", all: "الكل", noItems: "ما في منتجات هون لسا.",
      addToOrder: "أضف للطلب", added: "تمت إضافة {qty} × {name} للطلب", price: "السعر", priceNew: "جديد", priceOld: "قديم", sy: "ل.س",
      addFav: "أضف للمفضلة", removeFav: "احذف من المفضلة", notFound: "المنتج غير موجود",

      cartTitle: "طلبك", items: "منتجات", total: "المجموع",
      cartEmptyTitle: "طلبك فاضي", cartEmptyText: "ضيف مشروبات وحلويات لذيذة أول.", browseMenu: "تصفح القائمة",
      chooseTable: "اختر طاولتك", tableRequired: "لازم تختار طاولة أول.",
      orderWhatsapp: "اطلب عبر واتساب", clearCart: "تفريغ الطلب", remove: "حذف", confirmClear: "تفريغ كل المنتجات؟",

      bookTitle: "احجز طاولة", bookSub: "نتشرف باستضافتك", bookName: "الاسم", bookNamePh: "مثال: أحمد",
      bookGuests: "عدد الأشخاص", bookDate: "التاريخ", bookTime: "الساعة", bookNotes: "ملاحظات (اختياري)",
      bookNotesPh: "عيد ميلاد، جنب الشباك، ...", bookSend: "احجز عبر واتساب",
      errName: "اكتب اسمك لو سمحت.", errDate: "اختر التاريخ.", errTime: "اختر الساعة.",
      errHours: "هالوقت خارج ساعات الدوام.", errPast: "هالوقت مضى.",

      contactTitle: "تواصل معنا", contactSub: "عندك سؤال؟ راسلنا!", yourName: "اسمك", yourMessage: "رسالتك",
      sendMessage: "إرسال الرسالة", chatWhatsapp: "راسلنا على واتساب", followUs: "تابعنا", errMessage: "اكتب رسالتك لو سمحت.",

      aboutTitle: "قصتنا",
      aboutP1: "OKQA مقهى دافئ في طرطوس، حيث تلتقي القهوة الجيدة بالأجواء الجميلة.",
      aboutP2: "منؤمن إن استراحة صغيرة بتصنع يوم أجمل، فمنحضّر القهوة بعناية، ومنخبز طازج، ومنخلّي كل زاوية دافئة.",
      vibe1: "ارتاح", vibe2: "ادرس واشتغل", vibe3: "استمتع بكل رشفة", mood: "أكتر من مقهى… هو مزاج.",

      galleryTitle: "معرضنا", gallerySub: "نظرة من داخل OKQA.", galleryEmpty: "الصور قريباً.",
      visitTitle: "زورونا", visitSub: "منحب نشوفك عنا.", address: "العنوان", hours: "ساعات الدوام", getDirections: "الاتجاهات",

      eventsTitle: "الفعاليات", eventsEmptyTitle: "ما في فعاليات حالياً", eventsEmptyText: "عم نجهّز شي مميز. ترقّبونا قريباً!",
      favTitle: "المفضلة", favEmptyTitle: "ما في مفضلة لسا", favEmptyText: "اضغط على القلب بأي منتج لتحفظه هون.",

      footerDesc: "قهوة مختصة ولحظات دافئة كل يوم.",
      footerTags: "OKQA • طرطوس، سوريا • قهوة • حلويات • مزاج جيد",
      footerCopy: "© 2026 OKQA. جميع الحقوق محفوظة."
    }
  };

  var lang = CFG.defaultLang === "ar" ? "ar" : "en";
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "ar" || saved === "en") lang = saved;
  } catch (e) {}

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  function t(key, vars) {
    var text = (dict[lang] && dict[lang][key]) || dict.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { text = text.replace("{" + k + "}", vars[k]); });
    return text;
  }

  // اسم/وصف حسب اللغة: name_ar إذا عربي وإلا name
  function pick(obj, field) {
    if (!obj) return "";
    return obj[field + "_" + lang] || obj[field] || "";
  }

  // نص من config على شكل { "en": "...", "ar": "..." }
  function cfgText(o) {
    if (!o) return "";
    if (typeof o === "string") return o;
    return o[lang] || o.en || "";
  }

  function apply(root) {
    root = root || document;
    [].forEach.call(root.querySelectorAll("[data-i18n]"), function (n) { n.textContent = t(n.getAttribute("data-i18n")); });
    [].forEach.call(root.querySelectorAll("[data-i18n-placeholder]"), function (n) { n.setAttribute("placeholder", t(n.getAttribute("data-i18n-placeholder"))); });
    [].forEach.call(root.querySelectorAll("[data-i18n-aria]"), function (n) { n.setAttribute("aria-label", t(n.getAttribute("data-i18n-aria"))); });
    [].forEach.call(root.querySelectorAll("[data-lang-label]"), function (n) { n.textContent = lang === "ar" ? "EN" : "AR"; });
  }

  function toggle() {
    try { localStorage.setItem(KEY, lang === "ar" ? "en" : "ar"); } catch (e) {}
    location.reload();
  }

  window.i18n = { lang: lang, t: t, pick: pick, cfgText: cfgText, apply: apply, toggle: toggle };
  apply(document);
})();
```

## `js/ui.js`
```js
(function () {
  var CFG = window.CFG || {};
  var I = window.i18n;
  var K = { cart: "okqa_cart", favs: "okqa_favs" };
  var BRAND = CFG.brand || "okqa";

  /* ---------- أدوات ---------- */
  function qa(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function read(k) {
    try { var d = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(d) ? d : []; } catch (e) { return []; }
  }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  function getJSON(url, ok, fail) {
    var x = new XMLHttpRequest();
    x.open("GET", url, true);
    x.onload = function () {
      if (x.status === 200) {
        try { ok(JSON.parse(x.responseText)); } catch (e) { console.error("Invalid JSON:", url, e); fail && fail(e); }
      } else { console.error("HTTP " + x.status + ":", url); fail && fail(x.status); }
    };
    x.onerror = function () { console.error("Network error:", url); fail && fail("network"); };
    x.send();
  }

  /* ---------- الأصناف والمنتجات ---------- */
  var catsCache = null, prodCache = {};

  function loadCategories(cb) {
    if (catsCache) return cb(catsCache);
    getJSON("./data/main.json", function (d) {
      catsCache = Array.isArray(d) ? d : (d.categories || []);
      cb(catsCache);
    }, function () { cb([]); });
  }
  function extract(d) {
    if (Array.isArray(d)) return d;
    if (Array.isArray(d.products)) return d.products;
    var f = Object.keys(d).map(function (k) { return d[k]; }).filter(Array.isArray)[0];
    return f || [];
  }
  function loadProducts(cat, cb) {
    if (prodCache[cat.id]) return cb(prodCache[cat.id]);
    getJSON(cat.file, function (d) {
      var list = extract(d).map(function (p) { p._cat = cat.id; return p; });
      prodCache[cat.id] = list;
      cb(list);
    }, function () { cb([]); });
  }
  function loadAll(cb) {
    loadCategories(function (cats) {
      if (!cats.length) return cb([]);
      var out = [], left = cats.length;
      cats.forEach(function (c, i) {
        loadProducts(c, function (l) { out[i] = l; if (--left === 0) cb([].concat.apply([], out)); });
      });
    });
  }

  /* ---------- الأسعار ---------- */
  function priceInfo(raw) {
    var old = Number(raw) || 0;
    var P = CFG.price || {};
    var d = Number(P.divider) || 1;
    return { old: old, now: old / d, showOld: d !== 1 && P.showOld !== false };
  }
  function priceBox(raw) {
    var p = priceInfo(raw), box = el("div", "price-box");
    var rows = p.showOld ? [["new", p.now, "priceNew"], ["old", p.old, "priceOld"]] : [["new", p.now, "price"]];
    rows.forEach(function (r) {
      var item = el("div", "price-item price-item--" + r[0]);
      item.appendChild(el("span", "price-label", I.t(r[2])));
      var v = el("span", "price-value", fmt(r[1]));
      v.appendChild(el("span", "price-cur", I.t("sy")));
      item.appendChild(v);
      box.appendChild(item);
    });
    return box;
  }

  /* ---------- السلة ---------- */
  var Cart = {
    list: function () { return read(K.cart); },
    count: function () { return Cart.list().reduce(function (s, i) { return s + Number(i.qty || 1); }, 0); },
    add: function (p, qty) {
      var l = Cart.list();
      var i = l.findIndex(function (x) { return String(x.id) === String(p.id) && x.category === p._cat; });
      if (i > -1) { l[i].qty = Number(l[i].qty || 1) + qty; }
      else {
        l.push({ id: p.id, category: p._cat, name: p.name || "", name_ar: p.name_ar || "",
          price: Number(p.Price || p.price) || 0, imgUrl: (p.images && p.images[0]) || p.imgUrl || "", qty: qty });
      }
      write(K.cart, l); badges();
    },
    setQty: function (i, q) { var l = Cart.list(); if (!l[i]) return; l[i].qty = Math.max(1, q); write(K.cart, l); badges(); },
    remove: function (i) { var l = Cart.list(); l.splice(i, 1); write(K.cart, l); badges(); },
    clear: function () { write(K.cart, []); badges(); }
  };

  /* ---------- المفضلة ---------- */
  var Favs = {
    list: function () { return read(K.favs); },
    has: function (cat, id) { return Favs.list().some(function (f) { return f._cat === cat && String(f.id) === String(id); }); },
    toggle: function (p) {
      var l = Favs.list();
      var i = l.findIndex(function (f) { return f._cat === p._cat && String(f.id) === String(p.id); });
      if (i > -1) { l.splice(i, 1); }
      else {
        l.push({ id: p.id, _cat: p._cat, name: p.name || "", name_ar: p.name_ar || "",
          descreption: p.descreption || p.description || "", descreption_ar: p.descreption_ar || "",
          Price: p.Price || p.price || 0, imgUrl: p.imgUrl || (p.images && p.images[0]) || "" });
      }
      write(K.favs, l); badges();
      return i === -1;
    }
  };

  function badges() {
    var c = Cart.count(), f = Favs.list().length;
    qa("[data-cart-count]").forEach(function (n) { n.textContent = c; n.style.display = c ? "" : "none"; });
    qa("[data-fav-count]").forEach(function (n) { n.textContent = f; n.style.display = f ? "" : "none"; });
  }

  /* ---------- كرت المنتج ---------- */
  function heart(p, onChange) {
    var b = el("button", "heart-btn");
    b.type = "button";
    function paint() {
      var on = Favs.has(p._cat, p.id);
      b.classList.toggle("is-fav", on);
      b.innerHTML = '<i class="' + (on ? "fa-solid" : "fa-regular") + ' fa-heart"></i>';
      b.setAttribute("aria-label", I.t(on ? "removeFav" : "addFav"));
    }
    b.addEventListener("click", function (e) {
      e.stopPropagation(); e.preventDefault();
      Favs.toggle(p); paint();
      if (onChange) onChange();
    });
    paint();
    return b;
  }

  function productCard(p, idx, onFavChange) {
    var card = el("article", "pcard reveal");
    card.style.transitionDelay = Math.min(idx || 0, 8) * 40 + "ms";

    var imgWrap = el("div", "pimg");
    var img = el("img");
    img.src = p.imgUrl || (p.images && p.images[0]) || "";
    img.alt = I.pick(p, "name");
    img.loading = "lazy";
    imgWrap.appendChild(img);

    var body = el("div", "pbody");
    body.appendChild(el("h3", "", I.pick(p, "name")));
    body.appendChild(el("p", "", I.pick(p, "descreption") || p.description || ""));
    body.appendChild(priceBox(p.Price || p.price));

    card.appendChild(imgWrap);
    card.appendChild(body);
    card.appendChild(heart(p, onFavChange));
    card.addEventListener("click", function () {
      location.href = "./product.html?category=" + encodeURIComponent(p._cat) + "&id=" + encodeURIComponent(p.id);
    });
    return card;
  }

  /* ---------- روابط من الإعدادات ---------- */
  var WA = "https://wa.me/" + (CFG.whatsappNumber || "");
  var MAP = CFG.map || {};
  var MAPS_URL = MAP.url || "https://www.google.com/maps/search/?api=1&query=" + MAP.lat + "," + MAP.lng;
  var EMBED = "https://maps.google.com/maps?q=" + MAP.lat + "," + MAP.lng + "&z=16&output=embed&hl=" + I.lang;

  function bindLinks() {
    qa("[data-wa]").forEach(function (a) { a.href = WA; a.target = "_blank"; a.rel = "noopener"; });
    qa("[data-insta]").forEach(function (a) { a.href = CFG.instagramUrl || "#"; a.target = "_blank"; a.rel = "noopener"; });
    qa("[data-messenger]").forEach(function (a) {
      if (!CFG.messengerUrl) { a.style.display = "none"; return; }
      a.href = CFG.messengerUrl; a.target = "_blank"; a.rel = "noopener";
    });
    qa("[data-maps]").forEach(function (a) { a.href = MAPS_URL; a.target = "_blank"; a.rel = "noopener"; });
    qa("[data-map-embed]").forEach(function (f) {
      f.setAttribute("data-src", EMBED);
      if (!f.hasAttribute("data-lazy")) f.src = EMBED;
    });
    qa("[data-cfg]").forEach(function (n) { n.textContent = I.cfgText(CFG[n.getAttribute("data-cfg")]); });
  }

  /* ---------- الهيدر ---------- */
  var PAGE = location.pathname.split("/").pop() || "index.html";
  function cur(href) { return href === PAGE ? " is-current" : ""; }

  function buildHeader() {
    var h = document.getElementById("site-header");
    if (!h) return;
    var links = [["menu.html", "menu"], ["gallery.html", "gallery"], ["about.html", "about"], ["visit.html", "location"], ["contact.html", "contact"]];
    h.className = "site-header";
    h.innerHTML =
      '<div class="wrap bar">' +
        '<a class="brand" href="./index.html"><img src="./images/logo.jpg" alt=""><span>' + BRAND + "</span></a>" +
        '<nav class="links">' + links.map(function (l) { return '<a class="' + cur(l[0]).trim() + '" href="./' + l[0] + '" data-i18n="' + l[1] + '"></a>'; }).join("") + "</nav>" +
        '<div class="actions">' +
          '<button type="button" class="btn-ico" data-lang-toggle aria-label="Language"><i class="fa-solid fa-globe"></i><span data-lang-label></span></button>' +
          '<a class="btn-ico" href="./favorites.html" data-i18n-aria="favorites"><i class="fa-regular fa-heart"></i><span class="badge" data-fav-count>0</span></a>' +
          '<a class="btn-dark" href="./cart.html"><i class="fa-solid fa-bag-shopping"></i><span data-i18n="order"></span><span class="badge" data-cart-count>0</span></a>' +
          '<button type="button" class="btn-ico" data-open-drawer data-i18n-aria="openMenu"><i class="fa-solid fa-bars"></i></button>' +
        "</div>" +
      "</div>";
  }

  /* ---------- القائمة الجانبية ---------- */
  function buildDrawer() {
    var nav = [
      ["index.html", "fa-house", "home"], ["menu.html", "fa-mug-hot", "menu"], ["gallery.html", "fa-images", "gallery"],
      ["about.html", "fa-leaf", "about"], ["visit.html", "fa-location-dot", "location"], ["contact.html", "fa-comments", "contact"],
      ["events.html", "fa-champagne-glasses", "events"], ["book.html", "fa-calendar-check", "book"],
      ["favorites.html", "fa-heart", "favorites", "data-fav-count"], ["cart.html", "fa-bag-shopping", "order", "data-cart-count"]
    ];
    var navHtml = nav.map(function (n) {
      var badge = n[3] ? '<span class="badge" ' + n[3] + ">0</span>" : "";
      return '<a class="d-link' + cur(n[0]) + '" href="./' + n[0] + '"><i class="fa-solid ' + n[1] + '"></i><span data-i18n="' + n[2] + '"></span>' + badge + "</a>";
    }).join("");

    var wrap = el("div");
    wrap.innerHTML =
      '<div class="overlay" id="overlay"></div>' +
      '<aside class="drawer" id="drawer" aria-hidden="true">' +
        '<div class="d-head"><a class="brand" href="./index.html"><img src="./images/logo.jpg" alt=""><span>' + BRAND + "</span></a>" +
          '<button type="button" class="btn-ico" id="drawer-close" data-i18n-aria="close"><i class="fa-solid fa-xmark"></i></button></div>' +
        '<div class="d-sec"><p class="d-label" data-i18n="explore"></p>' + navHtml + "</div>" +
        '<div class="d-sec"><p class="d-label" data-i18n="contactUs"></p>' +
          '<a class="d-link" data-wa href="#"><i class="fa-brands fa-whatsapp"></i><span data-i18n="whatsapp"></span></a>' +
          '<a class="d-link" data-insta href="#"><i class="fa-brands fa-instagram"></i><span data-i18n="instagram"></span></a>' +
          '<a class="d-link" data-messenger href="#"><i class="fa-brands fa-facebook-messenger"></i><span data-i18n="messenger"></span></a></div>' +
        '<div class="d-sec"><p class="d-label" data-i18n="ourLocation"></p>' +
          '<div class="d-map"><iframe title="map" data-map-embed data-lazy tabindex="-1" referrerpolicy="no-referrer-when-downgrade"></iframe>' +
          '<a data-maps href="#" data-i18n-aria="openInMaps"><span data-i18n="openInMaps"></span></a></div></div>' +
        '<div class="d-end"></div>' +
      "</aside>";
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
  }

  function wireDrawer() {
    var overlay = document.getElementById("overlay"), drawer = document.getElementById("drawer");
    var frame = drawer.querySelector("iframe");
    function open() {
      if (frame && !frame.getAttribute("src")) frame.setAttribute("src", frame.getAttribute("data-src"));
      overlay.classList.add("open"); drawer.classList.add("open");
      drawer.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
    }
    function close() {
      overlay.classList.remove("open"); drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true"); document.body.style.overflow = "";
    }
    qa("[data-open-drawer]").forEach(function (b) { b.addEventListener("click", open); });
    overlay.addEventListener("click", close);
    document.getElementById("drawer-close").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  /* ---------- الفوتر ---------- */
  function buildFooter() {
    var f = document.getElementById("site-footer");
    if (!f) return;
    f.className = "site-footer";
    f.innerHTML =
      '<div class="wrap foot">' +
        '<div class="foot-brand"><img src="./images/logo.jpg" alt=""><div><p class="foot-name">' + BRAND + '</p><p data-i18n="footerDesc"></p></div></div>' +
        '<div class="foot-social">' +
          '<a data-wa href="#"><i class="fa-brands fa-whatsapp"></i><span data-i18n="whatsapp"></span></a>' +
          '<a data-insta href="#"><i class="fa-brands fa-instagram"></i><span data-i18n="instagram"></span></a>' +
          '<a data-maps href="#"><i class="fa-solid fa-location-dot"></i><span data-i18n="location"></span></a>' +
        "</div>" +
      "</div>" +
      '<p class="foot-line" data-i18n="footerTags"></p><p class="foot-copy" data-i18n="footerCopy"></p>';
  }

  /* ---------- ظهور ناعم ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.08 }) : null;
  function watch() {
    qa(".reveal:not(.in)").forEach(function (n) { if (io) io.observe(n); else n.classList.add("in"); });
  }

  /* ---------- تشغيل ---------- */
  window.UI = {
    qa: qa, el: el, fmt: fmt, getJSON: getJSON,
    loadCategories: loadCategories, loadProducts: loadProducts, loadAll: loadAll,
    priceInfo: priceInfo, priceBox: priceBox, productCard: productCard,
    Cart: Cart, Favs: Favs, refreshBadges: badges,
    waUrl: WA, brand: BRAND
  };

  buildHeader(); buildDrawer(); buildFooter();
  bindLinks();
  I.apply(document);
  wireDrawer();
  qa("[data-lang-toggle]").forEach(function (b) { b.addEventListener("click", I.toggle); });
  badges();
  watch();
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true });
})();
```

## `js/pages/home.js`
```js
(function () {
  var $ = function (id) { return document.getElementById(id); };

  // الأصناف
  UI.loadCategories(function (cats) {
    var box = $("home-cats");
    cats.forEach(function (c, i) {
      var a = document.createElement("a");
      a.className = "cat-tile reveal";
      a.href = "./menu.html?cat=" + encodeURIComponent(c.id);
      a.style.transitionDelay = i * 60 + "ms";
      if (c.image) a.style.backgroundImage = 'url("' + c.image + '")';
      var s = document.createElement("span");
      s.textContent = i18n.pick(c, "name");
      a.appendChild(s);
      box.appendChild(a);
    });
  });

  // الأكثر طلباً: المنتجات اللي فيها "popular": true (أول 4)
  UI.loadAll(function (all) {
    var pop = all.filter(function (p) { return p.popular === true || p.popular === "true"; });
    if (!pop.length) pop = all;
    pop.slice(0, 4).forEach(function (p, i) { $("home-popular").appendChild(UI.productCard(p, i)); });
  });

  // معرض مصغّر
  UI.getJSON("./data/gallery.json", function (d) {
    var box = $("home-gallery");
    (d.images || []).slice(0, 6).forEach(function (g) {
      var a = document.createElement("a");
      a.href = "./gallery.html";
      var img = document.createElement("img");
      img.src = g.src; img.alt = i18n.pick(g, "alt"); img.loading = "lazy";
      a.appendChild(img);
      box.appendChild(a);
    });
  }, function () {});
})();
```

## `js/pages/menu.js`
```js
(function () {
  var tabs = document.getElementById("tabs");
  var grid = document.getElementById("grid");
  var cats = [];
  var token = 0;

  function show(list) {
    grid.innerHTML = "";
    if (!list.length) {
      var p = document.createElement("p");
      p.className = "muted center";
      p.style.gridColumn = "1 / -1";
      p.textContent = i18n.t("noItems");
      grid.appendChild(p);
      return;
    }
    list.forEach(function (item, i) { grid.appendChild(UI.productCard(item, i)); });
  }

  function select(id) {
    var my = ++token; // يتجاهل الطلبات القديمة عند الضغط السريع
    UI.qa(".tab", tabs).forEach(function (b) { b.classList.toggle("is-active", b.getAttribute("data-id") === id); });
    try { history.replaceState(null, "", "?cat=" + encodeURIComponent(id)); } catch (e) {}
    if (id === "all") {
      UI.loadAll(function (l) { if (my === token) show(l); });
    } else {
      var c = cats.filter(function (x) { return x.id === id; })[0];
      if (c) UI.loadProducts(c, function (l) { if (my === token) show(l); });
    }
  }

  UI.loadCategories(function (list) {
    cats = list;
    var items = [{ id: "all", label: i18n.t("all") }].concat(list.map(function (c) { return { id: c.id, label: i18n.pick(c, "name") }; }));
    items.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "tab"; b.textContent = it.label;
      b.setAttribute("data-id", it.id);
      b.addEventListener("click", function () { select(it.id); });
      tabs.appendChild(b);
    });
    var want = new URLSearchParams(location.search).get("cat") || "all";
    var ok = want === "all" || list.some(function (c) { return c.id === want; });
    select(ok ? want : "all");
  });
})();
```

## `js/pages/product.js`
```js
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(location.search);
  var catId = q.get("category") || q.get("cat");
  var pid = String(q.get("id") || "");
  var cur = null, imgs = [], idx = 0, qty = 1;

  function notFound() { $("p-name").textContent = i18n.t("notFound"); }

  function paintFav() {
    var on = UI.Favs.has(cur._cat, cur.id);
    var b = $("p-fav");
    b.classList.toggle("is-fav", on);
    b.innerHTML = '<i class="' + (on ? "fa-solid" : "fa-regular") + ' fa-heart"></i>';
    b.setAttribute("aria-label", i18n.t(on ? "removeFav" : "addFav"));
  }

  function paintImg() {
    $("p-img").src = imgs[idx] || "";
    $("p-img").alt = i18n.pick(cur, "name");
    $("p-prev").hidden = $("p-next").hidden = imgs.length < 2;
  }

  function render(p) {
    cur = p;
    imgs = (Array.isArray(p.images) && p.images.length) ? p.images : [p.imgUrl];
    idx = 0;
    document.title = i18n.pick(p, "name") + " | " + UI.brand;
    $("p-name").textContent = i18n.pick(p, "name");
    $("p-tag").textContent = i18n.pick(p, "tagline");
    $("p-desc").textContent = i18n.pick(p, "descreption") || p.description || "";
    $("p-price").innerHTML = "";
    $("p-price").appendChild(UI.priceBox(p.Price || p.price));
    paintImg(); paintFav();
  }

  $("p-prev").addEventListener("click", function () { idx = (idx - 1 + imgs.length) % imgs.length; paintImg(); });
  $("p-next").addEventListener("click", function () { idx = (idx + 1) % imgs.length; paintImg(); });
  $("p-minus").addEventListener("click", function () { if (qty > 1) { qty--; $("p-qty").textContent = qty; } });
  $("p-plus").addEventListener("click", function () { qty++; $("p-qty").textContent = qty; });
  $("p-fav").addEventListener("click", function () { if (cur) { UI.Favs.toggle(cur); paintFav(); } });
  $("p-add").addEventListener("click", function () {
    if (!cur) return;
    UI.Cart.add(cur, qty);
    $("p-msg").textContent = i18n.t("added", { qty: qty, name: i18n.pick(cur, "name") });
    qty = 1; $("p-qty").textContent = qty;
  });

  UI.loadCategories(function (cats) {
    var c = cats.filter(function (x) { return x.id === catId; })[0];
    if (!c) return notFound();
    UI.loadProducts(c, function (list) {
      var p = list.filter(function (x) { return String(x.id) === pid; })[0];
      if (p) render(p); else notFound();
    });
  });
})();
```

## `js/pages/cart.js`
```js
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var TABLES = Number(window.CFG.tablesCount) || 12;
  var TK = "okqa_table";
  var sel = null;
  try { var s = Number(localStorage.getItem(TK)); if (s >= 1 && s <= TABLES) sel = s; } catch (e) {}

  function btn(label, fn, disabled) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = label; b.disabled = !!disabled;
    b.addEventListener("click", fn);
    return b;
  }

  function row(it, i, q) {
    var pi = UI.priceInfo(it.price);
    var card = UI.el("div", "citem");
    var img = UI.el("img"); img.src = it.imgUrl || ""; img.alt = i18n.pick(it, "name"); card.appendChild(img);

    var info = UI.el("div", "cinfo");
    var top = UI.el("div", "ctop");
    top.appendChild(UI.el("h3", "", i18n.pick(it, "name")));
    var rm = UI.el("button", "rm", i18n.t("remove")); rm.type = "button";
    rm.addEventListener("click", function () { UI.Cart.remove(i); render(); });
    top.appendChild(rm);

    var bot = UI.el("div", "cbot");
    var qty = UI.el("div", "qty");
    qty.appendChild(btn("−", function () { UI.Cart.setQty(i, q - 1); render(); }, q <= 1));
    qty.appendChild(UI.el("span", "", q));
    qty.appendChild(btn("+", function () { UI.Cart.setQty(i, q + 1); render(); }));
    bot.appendChild(qty);
    bot.appendChild(UI.el("span", "line", UI.fmt(pi.now * q) + " " + i18n.t("sy")));

    info.appendChild(top); info.appendChild(bot);
    card.appendChild(info);
    return card;
  }

  function tables() {
    var g = $("c-tables"); g.innerHTML = "";
    for (var n = 1; n <= TABLES; n++) {
      (function (n) {
        var b = UI.el("button", "table-chip" + (sel === n ? " is-active" : ""), n);
        b.type = "button";
        b.addEventListener("click", function () {
          sel = n;
          try { localStorage.setItem(TK, String(n)); } catch (e) {}
          $("c-err").textContent = ""; tables();
        });
        g.appendChild(b);
      })(n);
    }
  }

  function render() {
    var list = UI.Cart.list(), box = $("c-items");
    box.innerHTML = "";
    $("c-count").textContent = UI.Cart.count();
    $("c-empty").hidden = list.length > 0;
    $("c-full").hidden = !list.length;
    if (!list.length) return;
    var total = 0;
    list.forEach(function (it, i) {
      var q = Number(it.qty || 1);
      total += UI.priceInfo(it.price).now * q;
      box.appendChild(row(it, i, q));
    });
    $("c-total").textContent = i18n.t("total") + ": " + UI.fmt(total) + " " + i18n.t("sy");
  }

  // الرسالة عربي دائماً (صاحب المحل بيقرأها) وبدون أسعار
  $("c-wa").addEventListener("click", function () {
    var list = UI.Cart.list();
    if (!list.length) return;
    if (!sel) { $("c-err").textContent = i18n.t("tableRequired"); $("c-tables").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    var lines = list.map(function (it) { return (it.name_ar || it.name) + ": " + Number(it.qty || 1); });
    var msg = ["*طلب جديد - " + UI.brand + "*", "──────────"].concat(lines, ["──────────", "الطاولة: " + sel]).join("\n");
    window.open(UI.waUrl + "?text=" + encodeURIComponent(msg), "_blank");
  });

  $("c-clear").addEventListener("click", function () {
    if (confirm(i18n.t("confirmClear"))) { UI.Cart.clear(); render(); }
  });

  tables();
  render();
})();
```

## `js/pages/book.js`
```js
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var H = (window.CFG && window.CFG.openingHours) || {};
  var guests = 2, MIN = 1, MAX = 20;

  function pad(n) { return String(n).padStart(2, "0"); }
  var d0 = new Date();
  var today = d0.getFullYear() + "-" + pad(d0.getMonth() + 1) + "-" + pad(d0.getDate());
  $("b-date").min = today;

  function paint() { $("g-val").textContent = guests; }
  $("g-minus").addEventListener("click", function () { if (guests > MIN) guests--; paint(); });
  $("g-plus").addEventListener("click", function () { if (guests < MAX) guests++; paint(); });

  // التحقق من ساعات الدوام (يدعم الدوام بعد منتصف الليل)
  function inHours(t) {
    var o = H.open || "08:00", c = H.close || "00:00";
    if (c === "00:00") c = "24:00";
    return c > o ? (t >= o && t <= c) : (t >= o || t <= c);
  }

  function fail(key) { $("b-err").textContent = i18n.t(key); }

  function fmtTime(v) {
    var p = v.split(":").map(Number);
    return (p[0] % 12 || 12) + ":" + pad(p[1]) + " " + (p[0] < 12 ? "صباحاً" : "مساءً");
  }
  function fmtDate(v) {
    var p = v.split("-").map(Number);
    var day = new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("ar", { weekday: "long" });
    return day + " " + pad(p[2]) + "/" + pad(p[1]) + "/" + p[0];
  }

  $("b-form").addEventListener("submit", function (e) {
    e.preventDefault();
    $("b-err").textContent = "";
    var name = $("b-name").value.trim(), date = $("b-date").value, time = $("b-time").value, notes = $("b-notes").value.trim();
    if (!name) return fail("errName");
    if (!date) return fail("errDate");
    if (!time) return fail("errTime");
    if (!inHours(time)) return fail("errHours");
    var n = new Date();
    if (date === today && time <= pad(n.getHours()) + ":" + pad(n.getMinutes())) return fail("errPast");

    var lines = ["*حجز جديد - " + UI.brand + "*", "──────────",
      "الاسم: " + name, "عدد الأشخاص: " + guests, "التاريخ: " + fmtDate(date), "الساعة: " + fmtTime(time)];
    if (notes) lines.push("الملاحظات: " + notes);
    window.open(UI.waUrl + "?text=" + encodeURIComponent(lines.join("\n")), "_blank");
  });

  paint();
})();
```

## `js/pages/contact.js`
```js
(function () {
  var $ = function (id) { return document.getElementById(id); };
  $("c-form").addEventListener("submit", function (e) {
    e.preventDefault();
    $("c-err").textContent = "";
    var name = $("c-name").value.trim(), msg = $("c-msg").value.trim();
    if (!msg) { $("c-err").textContent = i18n.t("errMessage"); return; }
    var lines = ["*رسالة جديدة - " + UI.brand + "*", "──────────"];
    if (name) lines.push("الاسم: " + name);
    lines.push("الرسالة: " + msg);
    window.open(UI.waUrl + "?text=" + encodeURIComponent(lines.join("\n")), "_blank");
  });
})();
```

## `js/pages/favorites.js`
```js
(function () {
  var grid = document.getElementById("f-grid");
  var empty = document.getElementById("f-empty");

  function render() {
    var list = UI.Favs.list();
    grid.innerHTML = "";
    grid.hidden = !list.length;
    empty.hidden = list.length > 0;
    list.forEach(function (p, i) { grid.appendChild(UI.productCard(p, i, render)); });
  }
  render();
})();
```

## `js/pages/events.js`
```js
(function () {
  var list = document.getElementById("ev-list");
  var empty = document.getElementById("ev-empty");

  function show(items) {
    empty.hidden = items.length > 0;
    items.forEach(function (ev) {
      var card = UI.el("article", "card event reveal");
      if (ev.imgUrl) { var img = UI.el("img"); img.src = ev.imgUrl; img.alt = i18n.pick(ev, "title"); img.loading = "lazy"; card.appendChild(img); }
      card.appendChild(UI.el("h3", "", i18n.pick(ev, "title")));

      var dt = ev.date ? new Date(ev.date + "T00:00:00") : null;
      var dateText = dt && !isNaN(dt) ? dt.toLocaleDateString(i18n.lang === "ar" ? "ar" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : (ev.date || "");
      var meta = [dateText, ev.time].filter(Boolean).join(" • ");
      if (meta) card.appendChild(UI.el("p", "meta", meta));

      var desc = i18n.pick(ev, "description");
      if (desc) card.appendChild(UI.el("p", "d", desc));
      list.appendChild(card);
    });
  }

  UI.getJSON("./data/events.json", function (d) {
    var all = Array.isArray(d) ? d : (d.events || []);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    // الفعاليات المنتهية بتختفي أوتوماتيك
    var up = all.filter(function (e) {
      if (!e.date) return true;
      var dt = new Date(e.date + "T00:00:00");
      return isNaN(dt) || dt >= today;
    }).sort(function (a, b) { return String(a.date || "").localeCompare(String(b.date || "")); });
    show(up);
  }, function () { empty.hidden = false; });
})();
```

## `js/pages/gallery.js`
```js
(function () {
  var box = document.getElementById("g-grid");
  var empty = document.getElementById("g-empty");

  function lightbox(src, alt) {
    var o = document.createElement("div");
    o.className = "lightbox";
    var img = document.createElement("img");
    img.src = src; img.alt = alt;
    o.appendChild(img);
    function close() { o.remove(); document.removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") close(); }
    o.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    document.body.appendChild(o);
  }

  UI.getJSON("./data/gallery.json", function (d) {
    var imgs = d.images || [];
    empty.hidden = imgs.length > 0;
    imgs.forEach(function (g) {
      var img = document.createElement("img");
      img.src = g.src; img.alt = i18n.pick(g, "alt"); img.loading = "lazy";
      img.addEventListener("click", function () { lightbox(g.src, img.alt); });
      box.appendChild(img);
    });
  }, function () { empty.hidden = false; });
})();
```

## `index.html`
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OKQA | Café in Tartus</title>
  <link rel="icon" href="./images/logo.jpg">
  <link rel="stylesheet" href="./css/style.css">
</head>
<body data-page="home">
  <header id="site-header"></header>

  <section class="hero wave-bottom">
    <div class="wrap">
      <p class="eyebrow" data-i18n="brewing"></p>
      <h1><span data-i18n="heroTitle1"></span><br><span data-i18n="heroTitle2"></span></h1>
      <a class="btn btn--light" href="./menu.html"><span data-i18n="exploreMenu"></span><i class="fa-solid fa-arrow-right flip"></i></a>
    </div>
  </section>

  <main>
    <!-- شريط صور -->
    <section class="wrap section">
      <h2 class="section-title"><span data-i18n="goodCoffee1"></span> <span data-i18n="goodCoffee2"></span></h2>
      <p class="muted" data-i18n="goodCoffeeSub"></p>
      <div class="strip no-scrollbar">
        <img src="./images/main/coffee1.jfif" alt="" loading="lazy">
        <img src="./images/main/coffee2.jfif" alt="" loading="lazy">
        <img src="./images/main/coffee3.jfif" alt="" loading="lazy">
      </div>
    </section>

    <!-- الأصناف (من data/main.json) -->
    <section class="wrap section">
      <div class="section-head"><h2 class="section-title" data-i18n="exploreCats"></h2></div>
      <div id="home-cats" class="cats"></div>
    </section>

    <!-- الأكثر طلباً -->
    <section class="wrap section">
      <div class="section-head">
        <h2 class="section-title" data-i18n="mostLoved"></h2>
        <a class="link-more" href="./menu.html" data-i18n="viewAll"></a>
      </div>
      <div id="home-popular" class="grid"></div>
    </section>

    <!-- قصتنا -->
    <section class="wrap section">
      <div class="card teaser">
        <img src="./images/main/about.jpg" alt="" loading="lazy">
        <div class="txt">
          <h2 class="section-title" data-i18n="aboutTitle"></h2>
          <p class="muted" data-i18n="storyTeaser"></p>
          <div><a class="btn" href="./about.html" data-i18n="readMore"></a></div>
        </div>
      </div>
    </section>

    <!-- معرض مصغّر -->
    <section class="wrap section">
      <div class="section-head">
        <h2 class="section-title" data-i18n="galleryTitle"></h2>
        <a class="link-more" href="./gallery.html" data-i18n="seeGallery"></a>
      </div>
      <div id="home-gallery" class="mini-gal"></div>
    </section>

    <!-- زورونا -->
    <section class="wrap section">
      <div class="card two">
        <div>
          <h2 class="section-title" data-i18n="visitUs"></h2>
          <div class="info-row" style="margin-top:1rem"><i class="fa-solid fa-location-dot"></i><div><b data-i18n="address"></b><span class="muted" data-cfg="address"></span></div></div>
          <div class="info-row"><i class="fa-regular fa-clock"></i><div><b data-i18n="hours"></b><span class="muted" data-cfg="hoursText"></span></div></div>
          <a class="btn" data-maps href="#" data-i18n="getDirections"></a>
        </div>
        <iframe class="map" title="map" data-map-embed loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
      </div>
    </section>
  </main>

  <footer id="site-footer"></footer>
  <script src="./js/core.js"></script>
</body>
</html>
```

## `menu.html`
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Menu | OKQA</title>
  <link rel="icon" href="./images/logo.jpg">
  <link rel="stylesheet" href="./css/style.css">
</head>
<body data-page="menu">
  <header id="site-header"></header>

  <section class="page-head wave-bottom">
    <div class="wrap">
      <a class="back" href="./index.html"><i class="fa-solid fa-arrow-left flip"></i><span data-i18n="backHome"></span></a>
      <h1 data-i18n="menuTitle"></h1>
      <p class="sub" data-i18n="menuSub"></p>
    </div>
  </section>

  <main class="wrap section">
    <div id="tabs" class="tabs no-scrollbar"></div>
    <div id="grid" class="grid"></div>
  </main>

  <footer id="site-footer"></footer>
  <script src="./js/core.js"></script>
</body>
</html>
```

## `product.html`
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OKQA</title>
  <link rel="icon" href="./images/logo.jpg">
  <link rel="stylesheet" href="./css/style.css">
</head>
<body data-page="product">
  <header id="site-header"></header>

  <main class="wrap section">
    <a class="back dark" href="./menu.html"><i class="fa-solid fa-arrow-left flip"></i><span data-i18n="backMenu"></span></a>

    <div class="product">
      <div class="gal">
        <img id="p-img" alt="">
        <button id="p-prev" class="gal-btn prev" type="button" hidden aria-label="Previous">‹</button>
        <button id="p-next" class="gal-btn next" type="button" hidden aria-label="Next">›</button>
      </div>

      <div class="p-info">
        <div class="p-top">
          <h1 id="p-name"></h1>
          <button id="p-fav" class="heart-btn static" type="button"><i class="fa-regular fa-heart"></i></button>
        </div>
        <p id="p-tag" class="tagline"></p>
        <p id="p-desc" class="muted"></p>
        <div id="p-price"></div>

        <div class="stepper">
          <button id="p-minus" type="button" aria-label="-">−</button>
          <output id="p-qty">1</output>
          <button id="p-plus" type="button" aria-label="+">+</button>
        </div>

        <button id="p-add" class="btn" type="button" data-i18n="addToOrder"></button>
        <p id="p-msg" class="ok"></p>
      </div>
    </div>
  </main>

  <footer id="site-footer"></footer>
  <script src="./js/core.js"></script>
</body>
</html>
```

## `cart.html`
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Order | OKQA</title>
  <link rel="icon" href="./images/logo.jpg">
  <link rel="stylesheet" href="./css/style.css">
</head>
<body data-page="cart">
  <header id="site-header"></header>

  <section class="page-head wave-bottom">
    <div class="wrap">
      <a class="back" href="./menu.html"><i class="fa-solid fa-arrow-left flip"></i><span data-i18n="backMenu"></span></a>
      <h1 data-i18n="cartTitle"></h1>
      <p class="sub"><span id="c-count">0</span> <span data-i18n="items"></span></p>
    </div>
  </section>

  <main class="wrap section narrow">
    <div id="c-empty" class="card empty" hidden>
      <i class="fa-solid fa-bag-shopping big"></i>
      <h3 data-i18n="cartEmptyTitle"></h3>
      <p data-i18n="cartEmptyText"></p>
      <a class="btn" href="./menu.html" data-i18n="browseMenu"></a>
    </div>

    <div id="c-full" hidden>
      <div id="c-items" class="btn-row"></div>
      <div id="c-total" class="total"></div>

      <div class="card">
        <p><b><i class="fa-solid fa-chair"></i> <span data-i18n="chooseTable"></span></b></p>
        <div id="c-tables" class="tables"></div>
        <p id="c-err" class="err"></p>
      </div>

      <div class="btn-row" style="margin-top:1rem">
        <button id="c-wa" class="btn btn--wa" type="button"><i class="fa-brands fa-whatsapp"></i><span data-i18n="orderWhatsapp"></span></button>
        <button id="c-clear" class="btn btn--danger" type="button" data-i18n="clearCart"></button>
      </div>
    </div>
  </main>

  <footer id="site-footer"></footer>
  <script src="./js/core.js"></script>
</body>
</html>
```

## `book.html`
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Book a Table | OKQA</title>
  <link rel="icon" href="./images/logo.jpg">
  <link rel="stylesheet" href="./css/style.css">
</head>
<body data-page="book">
  <header id="site-header"></header>

  <section class="page-head wave-bottom">
    <div class="wrap">
      <a class="back" href="./index.html"><i class="fa-solid fa-arrow-left flip"></i><span data-i18n="backHome"></span></a>
      <h1 data-i18n="bookTitle"></h1>
      <p class="sub"><i class="fa-regular fa-clock"></i> <span data-cfg="hoursText"></span></p>
    </div>
  </section>

  <main class="wrap section narrow">
    <form id="b-form" class="card form" novalidate>
      <div class="field">
        <label for="b-name" data-i18n="bookName"></label>
        <input id="b-name" type="text" autocomplete="name" data-i18n-placeholder="bookNamePh">
      </div>

      <div class="field">
        <label data-i18n="bookGuests"></label>
        <div class="stepper">
          <button type="button" id="g-minus" aria-label="-">−</button>
          <output id="g-val">2</output>
          <button type="button" id="g-plus" aria-label="+">+</button>
        </div>
      </div>

      <div class="row2">
        <div class="field"><label for="b-date" data-i18n="bookDate"></label><input id="b-date" type="date"></div>
        <div class="field"><label for="b-time" data-i18n="bookTime"></label><input id="b-time" type="time"></div>
      </div>

      <div class="field">
        <label for="b-notes" data-i18n="bookNotes"></label>
        <textarea id="b-notes" data-i18n-placeholder="bookNotesPh"></textarea>
      </div>

      <div>
        <p id="b-err" class="err"></p>
        <button type="submit" class="btn btn--wa"><i class="fa-brands fa-whatsapp"></i><span data-i18n="bookSend"></span></button>
      </div>
    </form>
  </main>

  <footer id="site-footer"></footer>
  <script src="./js/core.js"></script>
</body>
</html>
```

## `contact.html`
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Contact | OKQA</title>
  <link rel="icon" href="./images/logo.jpg">
  <link rel="stylesheet" href="./css/style.css">
</head>
<body data-page="contact">
  <header id="site-header"></header>

  <section class="page-head wave-bottom">
    <div class="wrap">
      <a class="back" href="./index.html"><i class="fa-solid fa-arrow-left flip"></i><span data-i18n="backHome"></span></a>
      <h1 data-i18n="contactTitle"></h1>
      <p class="sub" data-i18n="contactSub"></p>
    </div>
  </section>

  <main class="wrap section">
    <div class="two">
      <form id="c-form" class="card form" novalidate>
        <div class="field"><label for="c-name" data-i18n="yourName"></label><input id="c-name" type="text" autocomplete="name"></div>
        <div class="field"><label for="c-msg" data-i18n="yourMessage"></label><textarea id="c-msg"></textarea></div>
        <div>
          <p id="c-err" class="err"></p>
          <button type="submit" class="btn btn--wa"><i class="fa-brands fa-whatsapp"></i><span data-i18n="sendMessage"></span></button>
        </div>
      </form>

      <div class="btn-row" style="align-content:start">
        <a class="card btn--ghost btn" data-wa href="#"><i class="fa-brands fa-whatsapp"></i><span data-i18n="chatWhatsapp"></span></a>
        <a class="card btn--ghost btn" href="./book.html"><i class="fa-regular fa-calendar-check"></i><span data-i18n="book"></span></a>
        <div class="card">
          <b data-i18n="followUs"></b>
          <div class="socials">
            <a class="circle" data-insta href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
            <a class="circle" data-wa href="#" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
            <a class="circle" data-messenger href="#" aria-label="Messenger"><i class="fa-brands fa-facebook-messenger"></i></a>
          </div>
        </div>
      </div>
    </div>
  </main>

  <footer id="site-footer"></footer>
  <script src="./js/core.js"></script>
</body>
</html>
```

## `favorites.html`
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Favorites | OKQA</title>
  <link rel="icon" href="./images/logo.jpg">
  <link rel="stylesheet" href="./css/style.css">
</head>
<body data-page="favorites">
  <header id="site-header"></header>

  <section class="page-head wave-bottom">
    <div class="wrap">
      <a class="back" href="./menu.html"><i class="fa-solid fa-arrow-left flip"></i><span data-i18n="backMenu"></span></a>
      <h1 data-i18n="favTitle"></h1>
    </div>
  </section>

  <main class="wrap section">
    <div id="f-empty" class="card empty narrow" hidden>
      <i class="fa-regular fa-heart big"></i>
      <h3 data-i18n="favEmptyTitle"></h3>
      <p data-i18n="favEmptyText"></p>
      <a class="btn" href="./menu.html" data-i18n="browseMenu"></a>
    </div>
    <div id="f-grid" class="grid" hidden></div>
  </main>

  <footer id="site-footer"></footer>
  <script src="./js/core.js"></script>
</body>
</html>
```

## `events.html`
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Events | OKQA</title>
  <link rel="icon" href="./images/logo.jpg">
  <link rel="stylesheet" href="./css/style.css">
</head>
<body data-page="events">
  <header id="site-header"></header>

  <section class="page-head wave-bottom">
    <div class="wrap">
      <a class="back" href="./index.html"><i class="fa-solid fa-arrow-left flip"></i><span data-i18n="backHome"></span></a>
      <h1 data-i18n="eventsTitle"></h1>
    </div>
  </section>

  <main class="wrap section narrow">
    <!-- ✏️ الفعاليات بتنضاف من data/events.json
         أو اكتب HTML الخاص فيك جوّا هالـ section -->
    <section id="ev-list" class="events"></section>
    <!-- نهاية مكان الفعاليات -->

    <div id="ev-empty" class="card empty" hidden>
      <i class="fa-solid fa-champagne-glasses big"></i>
      <h3 data-i18n="eventsEmptyTitle"></h3>
      <p data-i18n="eventsEmptyText"></p>
    </div>
  </main>

  <footer id="site-footer"></footer>
  <script src="./js/core.js"></script>
</body>
</html>
```

## `gallery.html`
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Gallery | OKQA</title>
  <link rel="icon" href="./images/logo.jpg">
  <link rel="stylesheet" href="./css/style.css">
</head>
<body data-page="gallery">
  <header id="site-header"></header>

  <section class="page-head wave-bottom">
    <div class="wrap">
      <a class="back" href="./index.html"><i class="fa-solid fa-arrow-left flip"></i><span data-i18n="backHome"></span></a>
      <h1 data-i18n="galleryTitle"></h1>
      <p class="sub" data-i18n="gallerySub"></p>
    </div>
  </section>

  <main class="wrap section">
    <div id="g-grid" class="masonry"></div>
    <p id="g-empty" class="muted center" data-i18n="galleryEmpty" hidden></p>
  </main>

  <footer id="site-footer"></footer>
  <script src="./js/core.js"></script>
</body>
</html>
```

## `about.html`
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>About | OKQA</title>
  <link rel="icon" href="./images/logo.jpg">
  <link rel="stylesheet" href="./css/style.css">
</head>
<body>
  <header id="site-header"></header>

  <section class="page-head wave-bottom">
    <div class="wrap">
      <a class="back" href="./index.html"><i class="fa-solid fa-arrow-left flip"></i><span data-i18n="backHome"></span></a>
      <h1 data-i18n="aboutTitle"></h1>
    </div>
  </section>

  <main class="wrap section">
    <div class="card teaser">
      <img src="./images/main/about.jpg" alt="" loading="lazy">
      <div class="txt">
        <p data-i18n="aboutP1"></p>
        <p class="muted" data-i18n="aboutP2"></p>
        <ul class="vibes">
          <li><i class="fa-solid fa-circle-check"></i><span data-i18n="vibe1"></span></li>
          <li><i class="fa-solid fa-circle-check"></i><span data-i18n="vibe2"></span></li>
          <li><i class="fa-solid fa-circle-check"></i><span data-i18n="vibe3"></span></li>
        </ul>
        <b data-i18n="mood"></b>
      </div>
    </div>
  </main>

  <footer id="site-footer"></footer>
  <script src="./js/core.js"></script>
</body>
</html>
```

## `visit.html`
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Visit | OKQA</title>
  <link rel="icon" href="./images/logo.jpg">
  <link rel="stylesheet" href="./css/style.css">
</head>
<body>
  <header id="site-header"></header>

  <section class="page-head wave-bottom">
    <div class="wrap">
      <a class="back" href="./index.html"><i class="fa-solid fa-arrow-left flip"></i><span data-i18n="backHome"></span></a>
      <h1 data-i18n="visitTitle"></h1>
      <p class="sub" data-i18n="visitSub"></p>
    </div>
  </section>

  <main class="wrap section">
    <div class="card two">
      <div>
        <div class="info-row"><i class="fa-solid fa-location-dot"></i><div><b data-i18n="address"></b><span class="muted" data-cfg="address"></span></div></div>
        <div class="info-row"><i class="fa-regular fa-clock"></i><div><b data-i18n="hours"></b><span class="muted" data-cfg="hoursText"></span></div></div>
        <a class="btn" data-maps href="#"><i class="fa-solid fa-diamond-turn-right"></i><span data-i18n="getDirections"></span></a>
      </div>
      <iframe class="map" style="height:20rem" title="map" data-map-embed loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </div>
  </main>

  <footer id="site-footer"></footer>
  <script src="./js/core.js"></script>
</body>
</html>
```

---

## ملاحظات أخيرة
- **`about.html` و`visit.html`** ما فيهم `data-page` لأنهم بلا منطق خاص (`core.js` بيحمّل فقط الإعدادات + اللغة + المكوّنات المشتركة).
- **صفحة جديدة؟** انسخ هيكل أي صفحة داخلية، حط `data-page` (وأنشئ `js/pages/<اسم>.js` إذا بدها منطق)، وأضفها لمصفوفة `nav` داخل `buildDrawer()` بـ `ui.js` + مفاتيح نصوصها للغتين بـ `i18n.js`.
- **نص جديد؟** مفتاح بالقاموس للغتين دائماً.
- **منتج/صنف جديد؟** JSON فقط.
- **إذا طلع خطأ:** ابعتلي نص الخطأ من Console (F12) واسم الصفحة.
