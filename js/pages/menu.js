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
    list.forEach(function (item, i) {
      grid.appendChild(UI.productCard(item, i));
    });
  }

  function select(id) {
    var my = ++token; // يتجاهل الطلبات القديمة عند الضغط السريع
    UI.qa(".tab", tabs).forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-id") === id);
    });
    try {
      history.replaceState(null, "", "?cat=" + encodeURIComponent(id));
    } catch (e) {}
    if (id === "all") {
      UI.loadAll(function (l) {
        if (my === token) show(l);
      });
    } else {
      var c = cats.filter(function (x) {
        return x.id === id;
      })[0];
      if (c)
        UI.loadProducts(c, function (l) {
          if (my === token) show(l);
        });
    }
  }

  UI.loadCategories(function (list) {
    cats = list;
    var items = [{ id: "all", label: i18n.t("all") }].concat(
      list.map(function (c) {
        return { id: c.id, label: i18n.pick(c, "name") };
      }),
    );
    items.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "tab";
      b.textContent = it.label;
      b.setAttribute("data-id", it.id);
      b.addEventListener("click", function () {
        select(it.id);
      });
      tabs.appendChild(b);
    });
    var want = new URLSearchParams(location.search).get("cat") || "all";
    var ok =
      want === "all" ||
      list.some(function (c) {
        return c.id === want;
      });
    select(ok ? want : "all");
  });
})();
