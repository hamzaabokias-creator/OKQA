(function () {
  var box = document.getElementById("g-grid");
  var empty = document.getElementById("g-empty");

  function lightbox(src, alt) {
    var o = document.createElement("div");
    o.className = "lightbox";
    var img = document.createElement("img");
    img.src = src;
    img.alt = alt;
    o.appendChild(img);
    function close() {
      o.remove();
      document.removeEventListener("keydown", esc);
    }
    function esc(e) {
      if (e.key === "Escape") close();
    }
    o.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    document.body.appendChild(o);
  }

  UI.getJSON(
    "./data/gallery.json",
    function (d) {
      var imgs = d.images || [];
      empty.hidden = imgs.length > 0;
      imgs.forEach(function (g) {
        var img = document.createElement("img");
        img.src = g.src;
        img.alt = i18n.pick(g, "alt");
        img.loading = "lazy";
        img.addEventListener("click", function () {
          lightbox(g.src, img.alt);
        });
        box.appendChild(img);
      });
    },
    function () {
      empty.hidden = false;
    },
  );
})();
