/* Estadísticas de visitas con GoatCounter (sin cookies, sin guardar IP)
   - Solo funciona en la dirección oficial: no cuenta pruebas locales ni copias del sitio.
   - Si el navegador pide no ser rastreado (Do Not Track o Global Privacy Control), no se comunica con GoatCounter.
   - Cuenta la sección que se ve (#community, #skills, …) y muestra el total de visitas en el pie.
   - El script de GoatCounter (goatcounter.js) se sirve desde este mismo sitio.
   Para cambiar de cuenta: modificar CODIGO acá y la dirección en la política de seguridad (CSP) de index.html. */
(function () {
  "use strict";
  var CODIGO = "cariluna";
  var OFICIAL = "xandcari.github.io";
  var BASE = "https://" + CODIGO + ".goatcounter.com";

  if (location.hostname !== OFICIAL) return;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;

  // 1) recuento de visitas por sección
  var ultima = null;
  function ruta() {
    var h = location.hash.replace(/^#\/?/, "").split(/[?&]/)[0];
    return location.pathname + (h ? "#" + h : "");
  }
  function contar() {
    var p = ruta();
    if (p === ultima || !window.goatcounter || !window.goatcounter.count) return;
    ultima = p;
    window.goatcounter.count({ path: p, title: document.title });
  }
  var s = document.createElement("script");
  s.src = "goatcounter.js";
  s.async = true;
  s.setAttribute("data-goatcounter", BASE + "/count");
  s.setAttribute("data-goatcounter-settings", '{"no_onload": true, "no_events": true}');
  s.onload = function () {
    contar();
    window.addEventListener("hashchange", contar);
  };
  document.head.appendChild(s);

  // 2) contador de visitas en el pie
  var total = null;
  function pintar() {
    var caja = document.getElementById("visitas"), n = document.getElementById("visitasN");
    if (!caja || !n || total === null) return;
    n.textContent = total.toLocaleString(document.documentElement.lang || "es");
    caja.hidden = false;
  }
  fetch(BASE + "/counter/TOTAL.json", { credentials: "omit" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      var v = d && parseInt(String(d.count).replace(/\D/g, ""), 10);
      if (v >= 0) { total = v; pintar(); }
    })
    .catch(function () { /* si GoatCounter no responde, el contador simplemente no se muestra */ });
  // al cambiar de idioma, se reformatea el número (1.234 / 1,234)
  try { new MutationObserver(pintar).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); } catch (e) {}
})();
