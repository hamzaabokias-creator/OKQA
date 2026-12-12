(function () {
  var list = document.getElementById("ev-list");
  var empty = document.getElementById("ev-empty");

  function show(items) {
    empty.hidden = items.length > 0;
    items.forEach(function (ev) {
      var card = UI.el("article", "card event reveal");
      if (ev.imgUrl) {
        var img = UI.el("img");
        img.src = ev.imgUrl;
        img.alt = i18n.pick(ev, "title");
        img.loading = "lazy";
        card.appendChild(img);
      }
      card.appendChild(UI.el("h3", "", i18n.pick(ev, "title")));

      var dt = ev.date ? new Date(ev.date + "T00:00:00") : null;
      var dateText = dt && !isNaN(dt) ? dt.toLocaleDateString(i18n.lang === "ar" ? "ar" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : ev.date || "";
      var meta = [dateText, ev.time].filter(Boolean).join(" • ");
      if (meta) card.appendChild(UI.el("p", "meta", meta));

      var desc = i18n.pick(ev, "description");
      if (desc) card.appendChild(UI.el("p", "d", desc));
      list.appendChild(card);
    });
  }

  UI.getJSON(
    "./data/events.json",
    function (d) {
      var all = Array.isArray(d) ? d : d.events || [];
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      // الفعاليات المنتهية بتختفي أوتوماتيك
      var up = all
        .filter(function (e) {
          if (!e.date) return true;
          var dt = new Date(e.date + "T00:00:00");
          return isNaN(dt) || dt >= today;
        })
        .sort(function (a, b) {
          return String(a.date || "").localeCompare(String(b.date || ""));
        });
      show(up);
    },
    function () {
      empty.hidden = false;
    },
  );
})();
