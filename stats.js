// Visitor count without cookies (GoatCounter). Put the site code between the quotes to switch it on; empty means off.
(function (code) {
  if (!code || /^(localhost|127\.|\[::1\])/.test(location.hostname) || location.protocol === "file:") return;
  var s = document.createElement("script");
  s.async = true; s.src = "https://gc.zgo.at/count.js"; s.dataset.goatcounter = "https://" + code + ".goatcounter.com/count";
  document.head.appendChild(s);
  function hit(path, title) { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: path, title: title, event: true }); }
  // Which projects, case studies and contact links people open.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    var h = a.getAttribute("href"); if (h.charAt(0) === "#") return;
    if (h.indexOf("mailto:") === 0) return hit("contact-email", "Email link");
    if (h.indexOf("wa.me") > 0) return hit("contact-whatsapp", "WhatsApp link");
    if (/\.pdf$/i.test(h)) return hit("cv-download", "CV download");
    if (a.hostname !== location.hostname) hit("open-" + a.hostname + (a.hostname.indexOf("github.io") > 0 ? a.pathname : ""), "Opened " + a.hostname);
  }, true);
  document.addEventListener("submit", function () { hit("form-sent", "Form sent"); }, true);
})("");
