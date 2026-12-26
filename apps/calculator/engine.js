"use strict";
/* The maths. A small parser instead of eval, so only calculations can run. */
var Calc = (function () {
  var FN = ["sin", "cos", "tan", "asin", "acos", "atan", "ln", "log", "sqrt", "cbrt", "abs"];
  function Bad(m) { this.message = m; }
  function tidy(n) { if (!isFinite(n)) throw new Bad(isNaN(n) ? "Not a number" : "Too large"); var r = Number(n.toPrecision(13)); return Math.abs(r) < 1e-300 ? 0 : r; }
  function fact(n) { if (n < 0 || n !== Math.floor(n)) throw new Bad("! needs a whole number"); if (n > 170) throw new Bad("Too large"); var r = 1; for (var i = 2; i <= n; i++) r *= i; return r; }
  function read(s) {
    s = s.replace(/[\s,]/g, "").replace(/[০-৯]/g, function (d) { return d.charCodeAt(0) - 2534; }).replace(/×/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").replace(/π/g, "pi").replace(/√/g, "sqrt");
    var t = [], i = 0, m;
    while (i < s.length) {
      var r = s.slice(i);
      if ((m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(r))) t.push({ n: parseFloat(m[0]) });
      else if ((m = /^[a-z]+/i.exec(r))) { var w = m[0].toLowerCase(), k = FN.concat(["pi", "ans", "mod", "e"]).sort(function (a, b) { return b.length - a.length; }).find(function (x) { return w.indexOf(x) === 0; }); if (!k) throw new Bad("I do not know “" + w.slice(0, 8) + "”"); m = [k]; t.push(k === "mod" ? { o: "mod" } : FN.indexOf(k) >= 0 ? { f: k } : { c: k }); }
      else if ((m = /^[-+*/^()!%]/.exec(r))) t.push({ o: m[0] });
      else throw new Bad("“" + r[0] + "” does not belong here");
      i += m[0].length;
    }
    return t;
  }
  function run(s, o) {
    o = o || {}; var t = read(s), i = 0, rad = o.deg === false ? 1 : Math.PI / 180;
    var is = function (x) { return t[i] && t[i].o === x; };
    // a value knows whether it was written as a percentage, so 200 + 10% means 220
    function sum() { var a = mul(), v = a.v, only = a.p; while (is("+") || is("-")) { var g = t[i++].o === "+" ? 1 : -1, b = mul(); v += g * (b.p ? v * b.v : b.v); only = false; } return { v: v, p: only }; }
    function mul() { var a = sign(), v = a.v, p = a.p; for (;;) { if (is("*")) { i++; v *= sign().v; } else if (is("/")) { i++; var d = sign().v; if (d === 0) throw new Bad("Cannot divide by zero"); v /= d; } else if (is("mod")) { i++; var q = sign().v; if (q === 0) throw new Bad("Cannot divide by zero"); v = v - q * Math.floor(v / q); } else if (t[i] && ("n" in t[i] || t[i].c || t[i].f || is("("))) v *= pow().v; else return { v: v, p: p }; p = false; } }
    function sign() { if (is("-")) { i++; var a = sign(); return { v: -a.v, p: a.p }; } if (is("+")) { i++; return sign(); } return pow(); }
    function pow() { var a = post(); if (is("^")) { i++; var e = sign().v; if (a.v === 0 && e < 0) throw new Bad("Cannot divide by zero"); return { v: Math.pow(a.v, e) }; } return a; }
    function post() { var v = atom(), p = false; for (;;) { if (is("!")) { i++; v = fact(v); p = false; } else if (is("%")) { i++; v /= 100; p = true; } else return { v: v, p: p }; } }
    function atom() {
      var k = t[i++]; if (!k) throw new Bad("Unfinished");
      if ("n" in k) return k.n;
      if (k.c) return k.c === "pi" ? Math.PI : k.c === "e" ? Math.E : o.ans || 0;
      if (k.o === "(") { if (is(")")) throw new Bad("Empty brackets"); var v = sum().v; if (is(")")) i++; else if (t[i]) throw new Bad("Check the brackets"); return v; }
      if (k.f) return fn(k.f, is("(") ? atom() : post().v);
      throw new Bad(k.o === ")" ? "Check the brackets" : "Unfinished");
    }
    function fn(f, x) {
      var snap = function (y) { return Math.abs(y) < 1e-15 ? 0 : y; };
      switch (f) {
        case "sin": return snap(Math.sin(x * rad)); case "cos": return snap(Math.cos(x * rad));
        case "tan": if (Math.abs(Math.cos(x * rad)) < 1e-15) throw new Bad("tan has no value here"); return snap(Math.tan(x * rad));
        case "asin": case "acos": if (Math.abs(x) > 1) throw new Bad(f + " needs −1 to 1"); return Math[f](x) / rad; case "atan": return Math.atan(x) / rad;
        case "ln": case "log": if (x <= 0) throw new Bad(f + " needs more than 0"); return f === "ln" ? Math.log(x) : Math.log10(x);
        case "sqrt": if (x < 0) throw new Bad("√ needs 0 or more"); return Math.sqrt(x); default: return Math[f](x);
      }
    }
    if (!t.length) throw new Bad("Unfinished"); var r = sum().v; if (i < t.length) throw new Bad("Check the brackets"); return tidy(r);
  }
  function show(n, south) { // south: 12,34,567 instead of 1,234,567
    if (n === 0) return "0"; var a = Math.abs(n); if (a >= 1e15 || a < 1e-9) return n.toExponential(9).replace(/\.?0+e/, "e").replace("e+", "e").replace("-", "−");
    return n.toLocaleString(south ? "en-IN" : "en-US", { maximumSignificantDigits: 13, maximumFractionDigits: 12, useGrouping: true }).replace("-", "−");
  }
  var ONE = " one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), TEN = "  twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  function small(n) { var h = Math.floor(n / 100), r = n % 100, s = r < 20 ? ONE[r] : TEN[Math.floor(r / 10)] + (r % 10 ? "-" + ONE[r % 10] : ""); return (h ? ONE[h] + " hundred" + (r ? " and " : "") : "") + s; }
  function words(n, south) {
    if (!isFinite(n) || Math.abs(n) >= 1e12) return ""; var whole = Math.floor(Math.abs(n)), out = [], parts;
    if (south) { var cr = Math.floor(whole / 1e7), r = whole % 1e7; parts = [[Math.floor(r / 1e5), "lakh"], [Math.floor(r / 1e3) % 100, "thousand"], [r % 1e3, ""]]; if (cr) out.push(words(cr, true) + " crore"); }
    else parts = [[Math.floor(whole / 1e9), "billion"], [Math.floor(whole / 1e6) % 1e3, "million"], [Math.floor(whole / 1e3) % 1e3, "thousand"], [whole % 1e3, ""]];
    parts.forEach(function (p) { if (p[0]) out.push(small(p[0]) + (p[1] ? " " + p[1] : "")); });
    return (n < 0 && whole ? "minus " : "") + (out.join(" ") || "zero");
  }
  return { run: run, show: show, words: words };
})();
if (typeof module !== "undefined") module.exports = Calc;
