(function () {
  var $ = function (id) {
    return document.getElementById(id);
  };
  var TABLES = Number(window.CFG.tablesCount) || 12;
  var TK = "okqa_table";
  var sel = null;
  try {
    var s = Number(localStorage.getItem(TK));
    if (s >= 1 && s <= TABLES) sel = s;
  } catch (e) {}

  function btn(label, fn, disabled) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.disabled = !!disabled;
    b.addEventListener("click", fn);
    return b;
  }

  function row(it, i, q) {
    var pi = UI.priceInfo(it.price);
    var card = UI.el("div", "citem");
    var img = UI.el("img");
    img.src = it.imgUrl || "";
    img.alt = i18n.pick(it, "name");
    card.appendChild(img);

    var info = UI.el("div", "cinfo");
    var top = UI.el("div", "ctop");
    top.appendChild(UI.el("h3", "", i18n.pick(it, "name")));
    var rm = UI.el("button", "rm", i18n.t("remove"));
    rm.type = "button";
    rm.addEventListener("click", function () {
      UI.Cart.remove(i);
      render();
    });
    top.appendChild(rm);

    var bot = UI.el("div", "cbot");
    var qty = UI.el("div", "qty");
    qty.appendChild(
      btn(
        "−",
        function () {
          UI.Cart.setQty(i, q - 1);
          render();
        },
        q <= 1,
      ),
    );
    qty.appendChild(UI.el("span", "", q));
    qty.appendChild(
      btn("+", function () {
        UI.Cart.setQty(i, q + 1);
        render();
      }),
    );
    bot.appendChild(qty);
    bot.appendChild(UI.el("span", "line", UI.fmt(pi.now * q) + " " + i18n.t("sy")));

    info.appendChild(top);
    info.appendChild(bot);
    card.appendChild(info);
    return card;
  }

  function tables() {
    var g = $("c-tables");
    g.innerHTML = "";
    for (var n = 1; n <= TABLES; n++) {
      (function (n) {
        var b = UI.el("button", "table-chip" + (sel === n ? " is-active" : ""), n);
        b.type = "button";
        b.addEventListener("click", function () {
          sel = n;
          try {
            localStorage.setItem(TK, String(n));
          } catch (e) {}
          $("c-err").textContent = "";
          tables();
        });
        g.appendChild(b);
      })(n);
    }
  }

  function render() {
    var list = UI.Cart.list(),
      box = $("c-items");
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
    if (!sel) {
      $("c-err").textContent = i18n.t("tableRequired");
      $("c-tables").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    var lines = list.map(function (it) {
      return (it.name_ar || it.name) + ": " + Number(it.qty || 1);
    });
    var msg = ["*طلب جديد - " + UI.brand + "*", "──────────"].concat(lines, ["──────────", "الطاولة: " + sel]).join("\n");
    window.open(UI.waUrl + "?text=" + encodeURIComponent(msg), "_blank");
  });

  $("c-clear").addEventListener("click", function () {
    if (confirm(i18n.t("confirmClear"))) {
      UI.Cart.clear();
      render();
    }
  });

  tables();
  render();
})();
