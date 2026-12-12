(function () {
  // دالة فورية التنفيذ لعزل المتغيرات وعدم تلويث النطاق العام
  var CFG = window.CFG || {}; // إعدادات الموقع العامة أو كائن فارغ إذا لم تكن معرفة
  var I = window.i18n; // مرجع لأداة الترجمة وتعدد اللغات
  var K = { cart: "okqa_cart", favs: "okqa_favs" }; // مفاتيح التخزين المحلي للسلة والمفضلة
  var BRAND = CFG.brand || "okqa"; // اسم العلامة التجارية من الإعدادات أو القيمة الافتراضية

  /* ---------- أدوات ---------- */
  function qa(sel, root) {
    // دالة مساعدة لجلب جميع العناصر المطابقة لمحدد CSS كمصفوفة
    return [].slice.call((root || document).querySelectorAll(sel)); // تحويل NodeList إلى مصفوفة عادية
  }
  function el(tag, cls, text) {
    // دالة مساعدة لإنشاء عنصر HTML مع كلاس ونص اختياري
    var n = document.createElement(tag); // إنشاء العنصر حسب اسم الوسم
    if (cls) n.className = cls; // تعيين الكلاسات إذا تم تمريرها
    if (text !== undefined) n.textContent = text; // تعيين النص إذا تم تمريره
    return n; // إرجاع العنصر الجاهز
  }
  function read(k) {
    // دالة لقراءة مصفوفة من localStorage بأمان
    try {
      // محاولة القراءة والتحليل
      var d = JSON.parse(localStorage.getItem(k) || "[]"); // قراءة القيمة وتحويلها من JSON
      return Array.isArray(d) ? d : []; // إرجاع البيانات إذا كانت مصفوفة وإلا مصفوفة فارغة
    } catch (e) {
      // التقاط أي خطأ في التحليل أو التخزين
      return []; // إرجاع مصفوفة فارغة عند الخطأ
    }
  }
  function write(k, v) {
    // دالة لحفظ قيمة في localStorage بعد تحويلها لـ JSON
    try {
      // محاولة الكتابة
      localStorage.setItem(k, JSON.stringify(v)); // تخزين القيمة بصيغة نصية
    } catch (e) {} // تجاهل الأخطاء مثل امتلاء مساحة التخزين
  }
  function fmt(n) {
    // دالة لتنسيق الأرقام بفواصل الآلاف بالإنجليزية
    return Number(n).toLocaleString("en-US"); // تحويل الرقم وتنسيقه
  }
  function getJSON(url, ok, fail) {
    // دالة لجلب ملف JSON عبر طلب AJAX غير متزامن
    var x = new XMLHttpRequest(); // إنشاء كائن طلب HTTP جديد
    x.open("GET", url, true); // تهيئة طلب GET غير متزامن للرابط المحدد
    x.onload = function () {
      // معالج يتم تنفيذه عند وصول استجابة من الخادم
      if (x.status === 200) {
        // التحقق من نجاح الطلب
        try {
          // محاولة تحليل نص الاستجابة كـ JSON
          ok(JSON.parse(x.responseText)); // استدعاء دالة النجاح وتمرير البيانات المحللة
        } catch (e) {
          // في حال كان النص ليس JSON صحيحاً
          console.error("Invalid JSON:", url, e); // طباعة خطأ التحليل في الكونسول
          fail && fail(e); // استدعاء دالة الفشل إذا كانت موجودة
        }
      } else {
        // في حال كانت حالة HTTP غير 200
        console.error("HTTP " + x.status + ":", url); // طباعة رمز الحالة والرابط في الكونسول
        fail && fail(x.status); // استدعاء دالة الفشل مع تمرير رمز الحالة
      }
    };
    x.onerror = function () {
      // معالج يتم تنفيذه عند حدوث خطأ في الشبكة
      console.error("Network error:", url); // طباعة خطأ الشبكة في الكونسول
      fail && fail("network"); // استدعاء دالة الفشل مع تمرير سبب الخطأ
    };
    x.send(); // إرسال الطلب فعلياً
  }

  /* ---------- الأصناف والمنتجات ---------- */
  var catsCache = null, // كاش لتخزين الأصناف بعد أول تحميل لتجنب إعادة الطلب
    prodCache = {}; // كائن كاش لتخزين منتجات كل صنف حسب معرفه

  function loadCategories(cb) {
    // دالة لتحميل قائمة الأصناف من main.json
    if (catsCache) return cb(catsCache); // إرجاع البيانات المخبأة مباشرة إذا كانت متوفرة
    getJSON(
      // طلب ملف الأصناف
      "./data/main.json", // مسار ملف الأصناف
      function (d) {
        // دالة النجاح عند جلب البيانات
        catsCache = Array.isArray(d) ? d : d.categories || []; // استخراج مصفوفة الأصناف وتخزينها في الكاش
        cb(catsCache); // تمرير قائمة الأصناف إلى دالة الاستدعاء
      },
      function () {
        // دالة الفشل عند تعذر التحميل
        cb([]); // إرجاع مصفوفة فارغة
      },
    );
  }
  function extract(d) {
    // دالة لاستخراج مصفوفة المنتجات من أشكال بيانات JSON المختلفة
    if (Array.isArray(d)) return d; // إذا كانت البيانات نفسها مصفوفة فأعدها كما هي
    if (Array.isArray(d.products)) return d.products; // إذا وجدت خاصية products وهي مصفوفة فأعدها
    var f = Object.keys(d) // جلب مفاتيح الكائن
      .map(function (k) {
        // تحويل كل مفتاح إلى قيمته المقابلة
        return d[k]; // إرجاع قيمة المفتاح
      })
      .filter(Array.isArray)[0]; // تصفية القيم لأخذ أول مصفوفة موجودة
    return f || []; // إرجاع المصفوفة الأولى أو مصفوفة فارغة إذا لم توجد
  }
  function loadProducts(cat, cb) {
    // دالة لتحميل منتجات صنف معين من ملفه الخاص
    if (prodCache[cat.id]) return cb(prodCache[cat.id]); // إرجاع منتجات الصنف من الكاش إذا تم تحميلها سابقاً
    getJSON(
      // طلب ملف منتجات الصنف
      cat.file, // مسار ملف JSON الخاص بالصنف
      function (d) {
        // دالة النجاح عند وصول البيانات
        var list = extract(d).map(function (p) {
          // استخراج المنتجات وإضافة معرف الصنف لكل منتج
          p._cat = cat.id; // تخزين معرف الصنف داخل كائن المنتج
          return p; // إرجاع المنتج المعدل
        });
        prodCache[cat.id] = list; // حفظ قائمة منتجات الصنف في الكاش
        cb(list); // تمرير القائمة إلى دالة الاستدعاء
      },
      function () {
        // دالة الفشل
        cb([]); // إرجاع مصفوفة فارغة
      },
    );
  }
  function loadAll(cb) {
    // دالة لتحميل جميع المنتجات من جميع الأصناف دفعة واحدة
    loadCategories(function (cats) {
      // أولاً تحميل قائمة الأصناف
      if (!cats.length) return cb([]); // إذا لم توجد أصناف فأعد مصفوفة فارغة
      var out = [], // مصفوفة لتجميع منتجات كل صنف في فهرسه
        left = cats.length; // عداد لمعرفة متى تنتهي جميع طلبات تحميل الأصناف
      cats.forEach(function (c, i) {
        // المرور على كل صنف مع فهرسه
        loadProducts(c, function (l) {
          // تحميل منتجات الصنف الحالي
          out[i] = l; // وضع قائمة منتجات الصنف في مكانها المخصص
          if (--left === 0) cb([].concat.apply([], out)); // عند انتهاء كل الأصناف دمجها في مصفوفة واحدة واستدعاء cb
        });
      });
    });
  }

  /* ---------- الأسعار ---------- */
  function priceInfo(raw) {
    // دالة لحساب السعر القديم والجديد وإمكانية إظهار القديم
    var old = Number(raw) || 0; // تحويل السعر الخام إلى رقم أو 0
    var P = CFG.price || {}; // إعدادات التسعير من التكوين العام
    var d = Number(P.divider) || 1; // معامل القسمة لحساب السعر الجديد أو 1 افتراضياً
    return { old: old, now: old / d, showOld: d !== 1 && P.showOld !== false }; // إرجاع كائن تفاصيل السعر
  }
  function priceBox(raw) {
    // دالة لإنشاء عنصر واجهة عرض السعر للمنتج
    var p = priceInfo(raw), // حساب بيانات السعر
      box = el("div", "price-box"); // إنشاء حاوية السعر
    var rows = p.showOld // تحديد الصفوف المعروضة بناءً على إظهار السعر القديم
      ? [
          // إذا كان السعر القديم سيُعرض
          ["new", p.now, "priceNew"], // صف السعر الجديد
          ["old", p.old, "priceOld"], // صف السعر القديم
        ]
      : [["new", p.now, "price"]]; // إذا كان سعر واحد فقط سيُعرض
    rows.forEach(function (r) {
      // إنشاء صف لكل سعر
      var item = el("div", "price-item price-item--" + r[0]); // إنشاء عنصر السطر مع كلاس النوع
      item.appendChild(el("span", "price-label", I.t(r[2]))); // إضافة تسمية السعر المترجمة
      var v = el("span", "price-value", fmt(r[1])); // إنشاء عنصر القيمة الرقمية المنسقة
      v.appendChild(el("span", "price-cur", I.t("sy"))); // إضافة رمز العملة المترجم
      item.appendChild(v); // إلحاق القيمة والعملة بالسطر
      box.appendChild(item); // إلحاق السطر بحاوية السعر
    });
    return box; // إرجاع حاوية السعر الجاهزة
  }

  /* ---------- السلة ---------- */
  var Cart = {
    // كائن إدارة سلة الطلبات
    list: function () {
      // إرجاع قائمة العناصر الحالية في السلة
      return read(K.cart); // قراءة بيانات السلة من localStorage
    },
    count: function () {
      // حساب إجمالي عدد القطع في السلة
      return Cart.list().reduce(function (s, i) {
        // جمع كميات كل العناصر
        return s + Number(i.qty || 1); // إضافة كمية العنصر أو 1 افتراضياً
      }, 0); // القيمة الابتدائية للمجموع 0
    },
    add: function (p, qty) {
      // إضافة منتج إلى السلة أو زيادة كميته إذا كان موجوداً
      var l = Cart.list(); // قراءة السلة الحالية
      var i = l.findIndex(function (x) {
        // البحث عن المنتج بنفس المعرف والصنف
        return String(x.id) === String(p.id) && x.category === p._cat; // شرط تطابق المنتج
      });
      if (i > -1) {
        // إذا كان المنتج موجوداً مسبقاً في السلة
        l[i].qty = Number(l[i].qty || 1) + qty; // زيادة الكمية بالمقدار المطلوب
      } else {
        // إذا لم يكن موجوداً في السلة
        l.push({ id: p.id, category: p._cat, name: p.name || "", name_ar: p.name_ar || "", price: Number(p.Price || p.price) || 0, imgUrl: (p.images && p.images[0]) || p.imgUrl || "", qty: qty }); // إضافة عنصر جديد للسلة
      }
      write(K.cart, l); // حفظ السلة المحدثة في localStorage
      badges(); // تحديث شارات العدادات في الواجهة
    },
    setQty: function (i, q) {
      // تحديث كمية عنصر محدد في السلة حسب فهرسه
      var l = Cart.list(); // قراءة السلة الحالية
      if (!l[i]) return; // الخروج إذا كان الفهرس غير موجود
      l[i].qty = Math.max(1, q); // ضمان أن تكون الكمية 1 على الأقل
      write(K.cart, l); // حفظ السلة بعد التعديل
      badges(); // تحديث شارات العدادات
    },
    remove: function (i) {
      // حذف عنصر من السلة حسب فهرسه
      var l = Cart.list(); // قراءة السلة الحالية
      l.splice(i, 1); // إزالة العنصر من المصفوفة
      write(K.cart, l); // حفظ السلة المحدثة
      badges(); // تحديث شارات العدادات
    },
    clear: function () {
      // إفراغ السلة بالكامل
      write(K.cart, []); // حفظ مصفوفة فارغة في localStorage
      badges(); // تحديث شارات العدادات
    },
  };

  /* ---------- المفضلة ---------- */
  var Favs = {
    // كائن إدارة قائمة المنتجات المفضلة
    list: function () {
      // إرجاع قائمة المنتجات المفضلة
      return read(K.favs); // قراءة المفضلة من localStorage
    },
    has: function (cat, id) {
      // التحقق مما إذا كان المنتج موجوداً في المفضلة
      return Favs.list().some(function (f) {
        // البحث عن تطابق الصنف والمعرف
        return f._cat === cat && String(f.id) === String(id); // شرط التطابق
      });
    },
    toggle: function (p) {
      // إضافة المنتج للمفضلة أو إزالته إذا كان مضافاً
      var l = Favs.list(); // قراءة المفضلة الحالية
      var i = l.findIndex(function (f) {
        // البحث عن موقع المنتج في المفضلة
        return f._cat === p._cat && String(f.id) === String(p.id); // شرط التطابق
      });
      if (i > -1) {
        // إذا كان موجوداً مسبقاً
        l.splice(i, 1); // حذفه من المفضلة
      } else {
        // إذا لم يكن موجوداً
        l.push({ id: p.id, _cat: p._cat, name: p.name || "", name_ar: p.name_ar || "", descreption: p.descreption || p.description || "", descreption_ar: p.descreption_ar || "", Price: p.Price || p.price || 0, imgUrl: p.imgUrl || (p.images && p.images[0]) || "" }); // إضافته إلى المفضلة
      }
      write(K.favs, l); // حفظ المفضلة المحدثة في localStorage
      badges(); // تحديث شارات العدادات
      return i === -1; // إرجاع true إذا تمت الإضافة أو false إذا تمت الإزالة
    },
  };

  function badges() {
    // دالة لتحديث أرقام العدادات الخاصة بالسلة والمفضلة في الصفحة
    var c = Cart.count(), // إجمالي عناصر السلة
      f = Favs.list().length; // عدد عناصر المفضلة
    qa("[data-cart-count]").forEach(function (n) {
      // المرور على كل عناصر عداد السلة
      n.textContent = c; // تحديث النص بالعدد
      n.style.display = c ? "" : "none"; // إخفاء العداد إذا كان صفراً وإظهاره إذا كان أكبر من صفر
    });
    qa("[data-fav-count]").forEach(function (n) {
      // المرور على كل عناصر عداد المفضلة
      n.textContent = f; // تحديث النص بالعدد
      n.style.display = f ? "" : "none"; // إخفاء العداد إذا كان صفراً وإظهاره إذا كان أكبر من صفر
    });
  }

  /* ---------- كرت المنتج ---------- */
  function heart(p, onChange) {
    // دالة لإنشاء زر القلب الخاص بالمفضلة داخل كرت المنتج
    var b = el("button", "heart-btn"); // إنشاء زر القلب
    b.type = "button"; // تحديد نوع الزر كزر عادي وليس submit
    function paint() {
      // دالة داخلية لتحديث شكل وحالة زر القلب حسب حالة المفضلة
      var on = Favs.has(p._cat, p.id); // التحقق هل المنتج في المفضلة
      b.classList.toggle("is-fav", on); // إضافة أو إزالة كلاس is-fav
      b.innerHTML = '<i class="' + (on ? "fa-solid" : "fa-regular") + ' fa-heart"></i>'; // تغيير أيقونة القلب بين ممتلئة وفارغة
      b.setAttribute("aria-label", I.t(on ? "removeFav" : "addFav")); // تحديث الوصف الصوتي للزر حسب اللغة
    }
    b.addEventListener("click", function (e) {
      // مستمع للنقر على زر القلب
      e.stopPropagation(); // منع انتقال الحدث إلى الكرت الأب حتى لا يفتح صفحة المنتج
      e.preventDefault(); // منع السلوك الافتراضي للحدث
      Favs.toggle(p); // تبديل حالة المنتج في المفضلة
      paint(); // إعادة رسم شكل الزر
      if (onChange) onChange(); // استدعاء دالة رد النداء عند التغيير إن وجدت
    });
    paint(); // تهيئة شكل الزر عند الإنشاء
    return b; // إرجاع زر القلب
  }

  function productCard(p, idx, onFavChange) {
    // دالة لإنشاء بطاقة عرض المنتج كاملة
    var card = el("article", "pcard reveal"); // إنشاء عنصر البطاقة مع كلاس الظهور التدريجي
    card.style.transitionDelay = Math.min(idx || 0, 8) * 40 + "ms"; // تعيين تأخير حركة تدريجي بحد أقصى 8 عناصر

    var imgWrap = el("div", "pimg"); // إنشاء حاوية صورة المنتج
    var img = el("img"); // إنشاء عنصر الصورة
    img.src = p.imgUrl || (p.images && p.images[0]) || ""; // تعيين مسار صورة المنتج
    img.alt = I.pick(p, "name"); // تعيين النص البديل للصورة حسب اللغة الحالية
    img.loading = "lazy"; // تفعيل التحميل الكسول للصورة
    img.onerror = function () {
      this.onerror = null;
      this.src = "../images/logo.jpg";
    };
    imgWrap.appendChild(img); // وضع الصورة داخل حاويتها

    var body = el("div", "pbody"); // إنشاء حاوية تفاصيل المنتج النصية
    body.appendChild(el("h3", "", I.pick(p, "name"))); // إضافة اسم المنتج حسب اللغة
    body.appendChild(el("p", "", I.pick(p, "descreption") || p.description || "")); // إضافة وصف المنتج حسب اللغة
    body.appendChild(priceBox(p.Price || p.price)); // إضافة صندوق السعر

    card.appendChild(imgWrap); // إضافة حاوية الصورة إلى البطاقة
    card.appendChild(body); // إضافة جسم البطاقة إلى البطاقة
    card.appendChild(heart(p, onFavChange)); // إضافة زر المفضلة إلى البطاقة
    card.addEventListener("click", function () {
      // الانتقال إلى صفحة تفاصيل المنتج عند النقر على البطاقة
      location.href = "./product.html?category=" + encodeURIComponent(p._cat) + "&id=" + encodeURIComponent(p.id); // بناء رابط صفحة المنتج مع المعاملات
    });
    return card; // إرجاع بطاقة المنتج الجاهزة
  }

  /* ---------- روابط من الإعدادات ---------- */
  var WA = "https://wa.me/" + (CFG.whatsappNumber || ""); // رابط واتساب المباشر من رقم الإعدادات
  var MAP = CFG.map || {}; // بيانات الخريطة من الإعدادات
  var MAPS_URL = MAP.url || "https://www.google.com/maps/search/?api=1&query=" + MAP.lat + "," + MAP.lng; // رابط فتح الموقع في خرائط جوجل
  var EMBED = "https://maps.google.com/maps?q=" + MAP.lat + "," + MAP.lng + "&z=16&output=embed&hl=" + I.lang; // رابط تضمين الخريطة التفاعلية حسب اللغة

  function bindLinks() {
    // دالة لربط الروابط والنصوص الديناميكية في الصفحة بقيم الإعدادات
    qa("[data-wa]").forEach(function (a) {
      // ربط روابط واتساب
      a.href = WA; // تعيين رابط واتساب
      a.target = "_blank"; // فتح الرابط في تبويب جديد
      a.rel = "noopener"; // حماية الأمان عند فتح نافذة جديدة
    });
    qa("[data-insta]").forEach(function (a) {
      // ربط روابط إنستغرام
      a.href = CFG.instagramUrl || "#"; // تعيين رابط إنستغرام أو # إذا لم يتوفر
      a.target = "_blank"; // فتح في تبويب جديد
      a.rel = "noopener"; // حماية الأمان
    });
    qa("[data-messenger]").forEach(function (a) {
      // ربط روابط ماسنجر
      if (!CFG.messengerUrl) {
        // إذا لم يكن رابط ماسنجر مضبوطاً في الإعدادات
        a.style.display = "none"; // إخفاء العنصر
        return; // إنهاء المعالجة لهذا العنصر
      }
      a.href = CFG.messengerUrl; // تعيين رابط ماسنجر
      a.target = "_blank"; // فتح في تبويب جديد
      a.rel = "noopener"; // حماية الأمان
    });
    qa("[data-maps]").forEach(function (a) {
      // ربط روابط الخرائط الخارجية
      a.href = MAPS_URL; // تعيين رابط الخرائط
      a.target = "_blank"; // فتح في تبويب جديد
      a.rel = "noopener"; // حماية الأمان
    });
    qa("[data-map-embed]").forEach(function (f) {
      // تجهيز إطارات الخرائط المضمنة (iframe)
      f.setAttribute("data-src", EMBED); // تخزين رابط التضمين في data-src
      if (!f.hasAttribute("data-lazy")) f.src = EMBED; // تحميل الخريطة مباشرة إذا لم يكن التحميل مؤجلاً
    });
    qa("[data-cfg]").forEach(function (n) {
      // تعبئة النصوص المرتبطة بحقول الإعدادات
      n.textContent = I.cfgText(CFG[n.getAttribute("data-cfg")]); // استخراج النص المترجم من الإعدادات وعرضه
    });
  }

  /* ---------- الهيدر ---------- */
  var PAGE = location.pathname.split("/").pop() || "index.html"; // استخراج اسم الملف الحالي لتحديد الصفحة النشطة
  function cur(href) {
    // دالة لإرجاع كلاس الصفحة الحالية إذا طابق الرابط الصفحة المفتوحة
    return href === PAGE ? " is-current" : ""; // إرجاع is-current مع مسافة أو نص فارغ
  }

  function buildHeader() {
    // دالة لبناء شريط التنقل العلوي (الهيدر)
    var h = document.getElementById("site-header"); // البحث عن عنصر الهيدر في الصفحة
    if (!h) return; // الخروج إذا لم يكن موجوداً
    var links = [
      // قائمة روابط التنقل الرئيسية في الهيدر
      ["menu.html", "menu"], // رابط القائمة
      ["gallery.html", "gallery"], // رابط المعرض
      ["about.html", "about"], // رابط من نحن
      ["visit.html", "location"], // رابط الموقع
      ["contact.html", "contact"], // رابط التواصل
    ];
    h.className = "site-header"; // تعيين كلاس الهيدر
    h.innerHTML = // بناء محتوى HTML الخاص بالهيدر
      '<div class="wrap bar">' + // حاوية شريط الهيدر
      '<a class="brand" href="./index.html"><img src="./images/logo.jpg" alt=""><span>' + // شعار ورابط الصفحة الرئيسية
      BRAND + // اسم العلامة التجارية
      "</span></a>" + // إغلاق رابط الشعار
      '<nav class="links">' + // قائمة الروابط للمنصات الكبيرة
      links
        .map(function (l) {
          // تحويل كل رابط إلى عنصر <a>
          return '<a class="' + cur(l[0]).trim() + '" href="./' + l[0] + '" data-i18n="' + l[1] + '"></a>'; // إنشاء رابط التنقل مع مفتاح الترجمة
        })
        .join("") + // دمج عناصر الروابط في نص واحد
      "</nav>" + // إغلاق قائمة الروابط
      '<div class="actions">' + // حاوية أزرار الإجراءات في الهيدر
      '<button type="button" class="btn-ico" data-lang-toggle aria-label="Language"><i class="fa-solid fa-globe"></i><span data-lang-label></span></button>' + // زر تبديل اللغة
      '<a class="btn-ico" href="./favorites.html" data-i18n-aria="favorites"><i class="fa-regular fa-heart"></i><span class="badge" data-fav-count>0</span></a>' + // زر المفضلة مع عدادها
      '<a class="btn-dark" href="./cart.html"><i class="fa-solid fa-bag-shopping"></i><span data-i18n="order"></span><span class="badge" data-cart-count>0</span></a>' + // زر الطلب/السلة مع عدادها
      '<button type="button" class="btn-ico" data-open-drawer data-i18n-aria="openMenu"><i class="fa-solid fa-bars"></i></button>' + // زر فتح القائمة الجانبية
      "</div>" + // إغلاق حاوية الإجراءات
      "</div>"; // إغلاق الحاوية الرئيسية
  }

  /* ---------- القائمة الجانبية ---------- */
  function buildDrawer() {
    // دالة لبناء القائمة الجانبية والطبقة المظللة خلفها
    var nav = [
      // قائمة الصفحات داخل القائمة الجانبية مع الأيقونات ومفاتيح الترجمة والعدادات الاختيارية
      ["index.html", "fa-house", "home"], // الرئيسية
      ["menu.html", "fa-mug-hot", "menu"], // القائمة
      ["gallery.html", "fa-images", "gallery"], // المعرض
      ["about.html", "fa-leaf", "about"], // من نحن
      ["visit.html", "fa-location-dot", "location"], // الموقع
      ["contact.html", "fa-comments", "contact"], // التواصل
      ["events.html", "fa-champagne-glasses", "events"], // الفعاليات
      ["book.html", "fa-calendar-check", "book"], // الحجز
      ["favorites.html", "fa-heart", "favorites", "data-fav-count"], // المفضلة مع العداد
      ["cart.html", "fa-bag-shopping", "order", "data-cart-count"], // الطلب/السلة مع العداد
    ];
    var navHtml = nav // توليد كود HTML لروابط القائمة الجانبية
      .map(function (n) {
        // المرور على كل عنصر في قائمة التنقل
        var badge = n[3] ? '<span class="badge" ' + n[3] + ">0</span>" : ""; // إضافة شارة العداد إذا كانت محددة للعنصر
        return '<a class="d-link' + cur(n[0]) + '" href="./' + n[0] + '"><i class="fa-solid ' + n[1] + '"></i><span data-i18n="' + n[2] + '"></span>' + badge + "</a>"; // إرجاع رابط القائمة الجانبية
      })
      .join(""); // دمج الروابط في نص واحد

    var wrap = el("div"); // إنشاء حاوية مؤقتة لبناء عناصر القائمة الجانبية
    wrap.innerHTML = '<div class="overlay" id="overlay"></div>' + '<aside class="drawer" id="drawer" aria-hidden="true">' + '<div class="d-head"><a class="brand" href="./index.html"><img src="./images/logo.jpg" alt=""><span>' + BRAND + "</span></a>" + '<button type="button" class="btn-ico" id="drawer-close" data-i18n-aria="close"><i class="fa-solid fa-xmark"></i></button></div>' + '<div class="d-sec"><p class="d-label" data-i18n="explore"></p>' + navHtml + "</div>" + '<div class="d-sec"><p class="d-label" data-i18n="contactUs"></p>' + '<a class="d-link" data-wa href="#"><i class="fa-brands fa-whatsapp"></i><span data-i18n="whatsapp"></span></a>' + '<a class="d-link" data-insta href="#"><i class="fa-brands fa-instagram"></i><span data-i18n="instagram"></span></a>' + '<a class="d-link" data-messenger href="#"><i class="fa-brands fa-facebook-messenger"></i><span data-i18n="messenger"></span></a></div>' + '<div class="d-sec"><p class="d-label" data-i18n="ourLocation"></p>' + '<div class="d-map"><iframe title="map" data-map-embed data-lazy tabindex="-1" referrerpolicy="no-referrer-when-downgrade"></iframe>' + '<a data-maps href="#" data-i18n-aria="openInMaps"><span data-i18n="openInMaps"></span></a></div></div>' + '<div class="d-end"></div>' + "</aside>"; // تعبئة هيكل القائمة الجانبية والروابط والخريطة
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild); // نقل العناصر المنشأة مباشرة إلى نهاية body
  }

  function wireDrawer() {
    // دالة لربط أحداث فتح وإغلاق القائمة الجانبية
    var overlay = document.getElementById("overlay"), // عنصر الخلفية المظللة
      drawer = document.getElementById("drawer"); // عنصر القائمة الجانبية نفسه
    var frame = drawer.querySelector("iframe"); // إطار الخريطة داخل القائمة الجانبية
    function open() {
      // دالة لفتح القائمة الجانبية
      if (frame && !frame.getAttribute("src")) frame.setAttribute("src", frame.getAttribute("data-src")); // تحميل الخريطة عند أول فتح للقائمة إذا لم تكن محمّلة
      overlay.classList.add("open"); // إظهار الطبقة المظللة
      drawer.classList.add("open"); // إظهار القائمة الجانبية
      drawer.setAttribute("aria-hidden", "false"); // تحديث حالة الوصول للقائمة بأنها ظاهرة
      document.body.style.overflow = "hidden"; // منع تمرير الصفحة بالخلف أثناء فتح القائمة
    }
    function close() {
      // دالة لإغلاق القائمة الجانبية
      overlay.classList.remove("open"); // إخفاء الطبقة المظللة
      drawer.classList.remove("open"); // إخفاء القائمة الجانبية
      drawer.setAttribute("aria-hidden", "true"); // تحديث حالة الوصول للقائمة بأنها مخفية
      document.body.style.overflow = ""; // إعادة تمرير الصفحة إلى حالته الطبيعية
    }
    qa("[data-open-drawer]").forEach(function (b) {
      // ربط كل أزرار فتح القائمة بدالة open
      b.addEventListener("click", open); // الاستماع لنقرة الفتح
    });
    overlay.addEventListener("click", close); // إغلاق القائمة عند النقر على الخلفية المظللة
    document.getElementById("drawer-close").addEventListener("click", close); // إغلاق القائمة عند النقر على زر الإغلاق
    document.addEventListener("keydown", function (e) {
      // الاستماع لضغط الأزرار في لوحة المفاتيح
      if (e.key === "Escape") close(); // إغلاق القائمة عند الضغط على زر Escape
    });
  }

  /* ---------- الفوتر ---------- */
  function buildFooter() {
    // دالة لبناء تذييل الصفحة (الفوتر)
    var f = document.getElementById("site-footer"); // البحث عن عنصر الفوتر في الصفحة
    if (!f) return; // الخروج إذا لم يكن موجوداً
    f.className = "site-footer"; // تعيين كلاس الفوتر
    f.innerHTML = '<div class="wrap foot">' + '<div class="foot-brand"><img src="./images/logo.jpg" alt=""><div><p class="foot-name">' + BRAND + '</p><p data-i18n="footerDesc"></p></div></div>' + '<div class="foot-social">' + '<a data-wa href="#"><i class="fa-brands fa-whatsapp"></i><span data-i18n="whatsapp"></span></a>' + '<a data-insta href="#"><i class="fa-brands fa-instagram"></i><span data-i18n="instagram"></span></a>' + '<a data-maps href="#"><i class="fa-solid fa-location-dot"></i><span data-i18n="location"></span></a>' + "</div>" + "</div>" + '<p class="foot-line" data-i18n="footerTags"></p><p class="foot-copy" data-i18n="footerCopy"></p>'; // بناء محتوى الفوتر ومعلومات العلامة التجارية والروابط
  }

  /* ---------- ظهور ناعم ---------- */
  var io = // مراقب التقاطع لإظهار العناصر ذات كلاس reveal عند دخولها مجال الرؤية
    "IntersectionObserver" in window // التحقق من دعم المتصفح لـ IntersectionObserver
      ? new IntersectionObserver( // إنشاء مراقب جديد
          function (es) {
            // دالة تُستدعى عند تغير حالة مراقبة العناصر
            es.forEach(function (e) {
              // المرور على العناصر المرصودة
              if (e.isIntersecting) {
                // إذا أصبح العنصر ظاهراً داخل الشاشة
                e.target.classList.add("in"); // إضافة كلاس in لتفعيل حركة الظهور
                io.unobserve(e.target); // إيقاف مراقبة العنصر بعد ظهوره
              }
            });
          },
          { threshold: 0.08 }, // إظهار العنصر عند ظهور 8% منه على الأقل
        )
      : null; // تعيين null إذا لم يكن المتصفح يدعم المراقب
  function watch() {
    // دالة لبدء مراقبة العناصر الجديدة غير الظاهرة بعد
    qa(".reveal:not(.in)").forEach(function (n) {
      // جلب جميع عناصر reveal التي لم تأخذ كلاس in
      if (io)
        io.observe(n); // مراقبة العنصر عبر IntersectionObserver إن كان متاحاً
      else n.classList.add("in"); // إظهار العنصر مباشرة كبديل في المتصفحات القديمة
    });
  }

  /* ---------- تشغيل ---------- */
  window.UI = {
    // تصدير الدوال والكائنات العامة تحت window.UI لاستخدامها في باقي الملفات
    qa: qa, // دالة اختيار العناصر
    el: el, // دالة إنشاء العناصر
    fmt: fmt, // دالة تنسيق الأرقام
    getJSON: getJSON, // دالة جلب JSON
    loadCategories: loadCategories, // دالة تحميل الأصناف
    loadProducts: loadProducts, // دالة تحميل منتجات صنف
    loadAll: loadAll, // دالة تحميل جميع المنتجات
    priceInfo: priceInfo, // دالة حساب معلومات السعر
    priceBox: priceBox, // دالة إنشاء صندوق السعر
    productCard: productCard, // دالة إنشاء كرت المنتج
    Cart: Cart, // كائن إدارة السلة
    Favs: Favs, // كائن إدارة المفضلة
    refreshBadges: badges, // دالة تحديث شارات العدادات
    waUrl: WA, // رابط واتساب
    brand: BRAND, // اسم العلامة التجارية
  };

  buildHeader(); // بناء الهيدر عند بدء التشغيل
  buildDrawer(); // بناء القائمة الجانبية عند بدء التشغيل
  buildFooter(); // بناء الفوتر عند بدء التشغيل
  bindLinks(); // ربط الروابط والبيانات من الإعدادات
  I.apply(document); // تطبيق الترجمة على عناصر الصفحة
  wireDrawer(); // تفعيل أحداث القائمة الجانبية
  qa("[data-lang-toggle]").forEach(function (b) {
    // ربط أزرار تبديل اللغة
    b.addEventListener("click", I.toggle); // استدعاء دالة تبديل اللغة عند النقر
  });
  badges(); // تحديث عدادات السلة والمفضلة مبدئياً
  watch(); // بدء مراقبة العناصر القابلة للظهور التدريجي
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true }); // مراقبة أي عناصر تُضاف ديناميكياً لـ DOM لتشغيل watch عليها
})(); // إنهاء واستدعاء الدالة الفورية
