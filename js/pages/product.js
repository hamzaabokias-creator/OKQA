(function () {
  var $ = function (id) {
    return document.getElementById(id);
  };
  var q = new URLSearchParams(location.search);
  var catId = q.get("category") || q.get("cat");
  var pid = String(q.get("id") || "");
  var cur = null,
    imgs = [],
    idx = 0,
    qty = 1;

  function notFound() {
    $("p-name").textContent = i18n.t("notFound");
  }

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
    imgs = Array.isArray(p.images) && p.images.length ? p.images : [p.imgUrl];
    idx = 0;
    document.title = i18n.pick(p, "name") + " | " + UI.brand;
    $("p-name").textContent = i18n.pick(p, "name");
    $("p-tag").textContent = i18n.pick(p, "tagline");
    $("p-desc").textContent = i18n.pick(p, "descreption") || p.description || "";
    $("p-price").innerHTML = "";
    $("p-price").appendChild(UI.priceBox(p.Price || p.price));
    paintImg();
    paintFav();
  }

  $("p-prev").addEventListener("click", function () {
    idx = (idx - 1 + imgs.length) % imgs.length;
    paintImg();
  });
  $("p-next").addEventListener("click", function () {
    idx = (idx + 1) % imgs.length;
    paintImg();
  });
  $("p-minus").addEventListener("click", function () {
    if (qty > 1) {
      qty--;
      $("p-qty").textContent = qty;
    }
  });
  $("p-plus").addEventListener("click", function () {
    qty++;
    $("p-qty").textContent = qty;
  });
  $("p-fav").addEventListener("click", function () {
    if (cur) {
      UI.Favs.toggle(cur);
      paintFav();
    }
  });
  $("p-add").addEventListener("click", function () {
    if (!cur) return;
    UI.Cart.add(cur, qty);
    $("p-msg").textContent = i18n.t("added", { qty: qty, name: i18n.pick(cur, "name") });
    qty = 1;
    $("p-qty").textContent = qty;
  });

  UI.loadCategories(function (cats) {
    var c = cats.filter(function (x) {
      return x.id === catId;
    })[0];
    if (!c) return notFound();
    UI.loadProducts(c, function (list) {
      var p = list.filter(function (x) {
        return String(x.id) === pid;
      })[0];
      if (p) render(p);
      else notFound();
    });
  });
})();
