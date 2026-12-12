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
      s.onerror = function () {
        console.error("Failed to load", s.src);
        next();
      };
      document.head.appendChild(s);
    })();
  }

  function start() {
    load(["i18n", "ui"].concat(page ? ["pages/" + page] : []));
  }

  var x = new XMLHttpRequest();
  x.open("GET", "./data/config.json", true);
  x.onload = function () {
    try {
      window.CFG = JSON.parse(x.responseText);
    } catch (e) {
      console.error("config.json is invalid JSON", e);
      window.CFG = {};
    }
    start();
  };
  x.onerror = function () {
    window.CFG = {};
    start();
  };
  x.send();
})();
