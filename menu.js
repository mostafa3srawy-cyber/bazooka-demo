/* menu page: renders the full menu and keeps the shared cart (localStorage bzk_bag_v2) */
(function () {
  var K_BAG = "bzk_bag_v2";
  var ARN = function (n) { return Number(n).toLocaleString("ar-EG"); };
  function readBag() { try { var r = JSON.parse(localStorage.getItem(K_BAG) || "[]"); return Array.isArray(r) ? r.filter(function (x) { return x && x.n && x.q > 0; }) : []; } catch (e) { return []; } }
  function writeBag(b) { try { localStorage.setItem(K_BAG, JSON.stringify(b)); } catch (e) {} }
  function bagCount() { return readBag().reduce(function (a, x) { return a + (x.q || 0); }, 0); }
  function addItem(o) {
    var b = readBag(), key = o.n + "|" + (o.s || "");
    var f = b.filter(function (x) { return (x.n + "|" + (x.s || "")) === key; })[0];
    if (f) f.q = Math.min(99, f.q + (o.q || 1)); else b.push({ n: o.n, p: +o.p || 0, s: o.s || "", img: o.img || "", q: o.q || 1 });
    writeBag(b); paintBadge();
  }
  function paintBadge() { var el = document.getElementById("mnBadge"); if (el) el.textContent = bagCount(); }
  paintBadge();

  var chipsEl = document.getElementById("mnChips"), bodyEl = document.getElementById("mnBody");
  if (!chipsEl || !bodyEl || !window.MENU) return;
  var secEls = [];
  window.MENU.forEach(function (sec, si) {
    var wrap = document.createElement("section"); wrap.className = "mnsec"; wrap.id = "mns" + si;
    var h = document.createElement("h3"); h.textContent = sec.t; wrap.appendChild(h);
    var list = document.createElement("div"); list.className = "mnlist";
    sec.items.forEach(function (it) {
      var row = document.createElement("div"); row.className = "mnrow";
      var nm = document.createElement("div"); nm.className = "mnnm"; nm.textContent = it.n;
      var pc = document.createElement("div"); pc.className = "mnpr";
      var pv = document.createElement("b");
      var add = document.createElement("button"); add.className = "mnadd"; add.type = "button"; add.textContent = "+";
      add.setAttribute("aria-label", "ضيف " + it.n + " للسلة");
      pc.appendChild(pv); pc.appendChild(add);
      var chosen = Math.max(0, it.sz.findIndex(function (x) { return x.p != null; }));
      function priceText() { var z = it.sz[chosen]; pv.textContent = (!z || z.p == null) ? "السعر في الفرع" : ARN(z.p) + " ج.م"; add.disabled = !z || z.p == null; }
      add.onclick = function () {
        var z = it.sz[chosen]; if (!z || z.p == null) return;
        addItem({ n: it.n, p: z.p, s: z.l || "", img: "", q: 1 });
        add.animate([{ transform: "scale(1)" }, { transform: "scale(.82)" }, { transform: "scale(1)" }], { duration: 240 });
      };
      row.appendChild(nm); row.appendChild(pc);
      if (it.d) { var ds = document.createElement("div"); ds.className = "mnds"; ds.textContent = it.d; row.appendChild(ds); }
      if (it.sz.length > 1) {
        var sz = document.createElement("div"); sz.className = "mnsz";
        it.sz.forEach(function (z, k) {
          var b = document.createElement("button"); b.type = "button"; b.className = k === chosen ? "on" : "";
          b.textContent = (z.l || "عادي") + (z.p != null ? " · " + ARN(z.p) : "");
          b.onclick = function () { chosen = k; Array.prototype.forEach.call(sz.querySelectorAll("button"), function (x, j) { x.classList.toggle("on", j === k); }); priceText(); };
          sz.appendChild(b);
        });
        row.appendChild(sz);
      }
      priceText();
      list.appendChild(row);
    });
    wrap.appendChild(list); bodyEl.appendChild(wrap); secEls.push(wrap);
  });

  var chips = window.MENU.map(function (sec, si) {
    var b = document.createElement("button"); b.type = "button"; b.className = "mnchip" + (si === 0 ? " on" : "");
    b.textContent = sec.t;
    b.onclick = function () { setChip(si); window.scrollTo({ top: secEls[si].getBoundingClientRect().top + scrollY - 76, behavior: "smooth" }); };
    chipsEl.appendChild(b); return b;
  });
  var on = 0;
  function setChip(i) { if (i === on) return; on = i; chips.forEach(function (c, j) { c.classList.toggle("on", j === i); }); }
  window.addEventListener("scroll", function () {
    var a = 0;
    secEls.forEach(function (el, i) { if (el.getBoundingClientRect().top <= 150) a = i; });
    setChip(a);
  }, { passive: true });
})();
