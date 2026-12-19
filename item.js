/* صفحة الصنف — بتقرا ?id= من بيانات الوجبات، أو ?id=m-<قسم>-<صنف> من المنيو الكامل */
(function () {
  var K = "bzk_bag_v2";
  var ARN = function (n) { return Number(n).toLocaleString("ar-EG"); };
  var app = document.getElementById("app");
  var bagN = document.getElementById("bagN");
  function readBag() { try { var r = JSON.parse(localStorage.getItem(K) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
  function writeBag(b) { try { localStorage.setItem(K, JSON.stringify(b)); } catch (e) {} }
  function paint() { if (bagN) bagN.textContent = readBag().reduce(function (a, x) { return a + (x.q || 0); }, 0); }
  function add(o, q) {
    var b = readBag(), key = o.n + "|" + (o.s || "");
    var f = b.filter(function (x) { return (x.n + "|" + (x.s || "")) === key; })[0];
    if (f) f.q = Math.min(99, f.q + q); else b.push({ n: o.n, p: +o.p || 0, s: o.s || "", img: o.img || "", q: q });
    writeBag(b); paint();
  }
  paint();

  var id = (new URLSearchParams(location.search).get("id") || "").trim();
  var P = (window.BZK_PRODUCTS || []).filter(function (x) { return x.id === id; })[0];
  var M = null; // صنف من المنيو
  if (!P && /^m-\d+-\d+$/.test(id) && window.MENU) {
    var parts = id.split("-"), sec = window.MENU[+parts[1]], it = sec && sec.items[+parts[2]];
    if (it) {
      var z = it.sz.filter(function (x) { return x.p != null; })[0] || it.sz[0];
      M = { name: it.n, desc: it.d || "", sizes: it.sz, price: z && z.p, sizeLabel: (z && z.l) || "" };
    }
  }

  if (!P && !M) {
    app.innerHTML = '<div class="empty"><p class="kicker">٤٠٤</p><h1 class="disp">الصنف ده مش موجود</h1>'
      + '<p>يمكن اللينك قديم أو الصنف اتشال من المنيو. المنيو الكامل فيه ١٢٨ صنف في ٩ أقسام.</p>'
      + '<div class="btnrow"><a class="add" style="flex:0 0 auto;min-width:180px;padding:0 26px" href="menu.html">افتح المنيو</a>'
      + '<a class="chip ghost" style="height:56px;padding:0 24px" href="index.html">الرئيسية</a></div></div>';
    return;
  }

  var name = P ? P.name : M.name;
  var price = P ? P.price : M.price;
  var desc = P ? "" : M.desc;
  var ing = P ? P.ing : "";
  var chosen = 0;

  var stage = P
    ? '<div class="stage"><span class="code">' + P.code + '</span><span class="badge">' + (P.for || "كومبو") + '</span>'
      + '<video id="vd" muted autoplay loop playsinline preload="metadata" poster="' + P.poster + '" aria-label="' + name + '"><source src="' + P.video + '" type="video/mp4"></video></div>'
    : '<div class="stage"><span class="code">المنيو</span><img src="hd/bazooka-logo-ar.webp" alt="بازوكا" style="padding:16%"></div>';

  var sizesHtml = "";
  if (M && M.sizes.length > 1) {
    sizesHtml = '<div class="tags" id="szs">' + M.sizes.map(function (s, i) {
      return '<button class="tag" type="button" data-i="' + i + '"' + (s.p == null ? ' disabled style="opacity:.45"' : '') + '>'
        + (s.l || "عادي") + (s.p != null ? " · " + ARN(s.p) + " ج.م" : " · في الفرع") + '</button>';
    }).join("") + '</div>';
  }

  var others = (window.BZK_PRODUCTS || []).filter(function (x) { return !P || x.id !== P.id; }).slice(0, 4);

  app.innerHTML = '<div class="crumb"><a href="index.html">الرئيسية</a> ‹ <a href="menu.html">المنيو</a> ‹ <b>' + name + '</b></div>'
    + '<div class="pgrid">' + stage
    + '<div class="info"><p class="kicker">' + (P ? "كومبو بازوكا" : "من المنيو") + '</p>'
    + '<h1 class="disp">' + name + '</h1>'
    + '<div class="price"><b id="prc">' + (price != null ? ARN(price) + " ج.م" : "السعر في الفرع") + '</b><span>السعر من المنيو الرسمي</span></div>'
    + (desc ? '<p class="desc">' + desc + '</p>' : '')
    + (ing ? '<div class="ing"><h2>اللي جواه</h2><ul>' + ing.split("،").map(function (t) { return '<li>' + t.trim() + '</li>'; }).join("") + '</ul></div>' : '')
    + sizesHtml
    + '<div class="tags"><span class="tag">توصيل ١١ص–٣ص</span><span class="tag">استلام من الفرع</span><span class="tag">الطلب على واتساب</span></div>'
    + '<div class="buyrow"><div class="qty"><button type="button" id="mi" aria-label="أقل">−</button><b id="qn">1</b><button type="button" id="pl" aria-label="أكتر">+</button></div>'
    + '<button class="add" type="button" id="addb">ضيف للسلة · <span id="sum">' + (price != null ? ARN(price) : "—") + ' ج.م</span></button></div>'
    + '<p class="wa">الإجمالي النهائي ورسوم التوصيل بيتأكدوا مع الفرع. لو محتاج حاجة مخصوص اكتبها في ملاحظات الطلب.</p></div></div>'
    + (others.length ? '<div class="more"><h2>وجبات تانية</h2><div class="mrow">' + others.map(function (o) {
        return '<a class="mcard" href="item.html?id=' + o.id + '"><div class="th"><img src="' + o.img + '" alt="' + o.name + '"></div><b>' + o.name + '</b><span>' + ARN(o.price) + ' ج.م</span></a>';
      }).join("") + '</div></div>' : '')
    + '<div class="foot">الأسعار من المنيو الرسمي على <span dir="ltr">bazookaegy.com</span> — آخر تحديث ١٩ ديسمبر ٢٠٢٦. الخط الساخن <a href="tel:16455" dir="ltr">16455</a>.</div>';

  var qn = document.getElementById("qn"), sum = document.getElementById("sum"), addb = document.getElementById("addb");
  var q = 1;
  function unit() { return M ? (M.sizes[chosen] && M.sizes[chosen].p) : price; }
  function refresh() {
    qn.textContent = q;
    var u = unit();
    sum.textContent = u != null ? ARN(u * q) + " ج.م" : "—";
    document.getElementById("prc").textContent = u != null ? ARN(u) + " ج.م" : "السعر في الفرع";
  }
  document.getElementById("pl").onclick = function () { q = Math.min(99, q + 1); refresh(); };
  document.getElementById("mi").onclick = function () { q = Math.max(1, q - 1); refresh(); };
  var szs = document.getElementById("szs");
  if (szs) szs.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-i]"); if (!b || b.disabled) return;
    chosen = +b.dataset.i;
    Array.prototype.forEach.call(szs.querySelectorAll("button"), function (x, i) { x.style.background = i === chosen ? "var(--amber)" : "transparent"; x.style.color = i === chosen ? "var(--cherry2)" : "var(--powder)"; x.style.borderColor = i === chosen ? "var(--amber)" : "rgba(255,246,246,.24)"; });
    refresh();
  });
  if (szs) szs.querySelector('button[data-i="0"]').click();
  addb.onclick = function () {
    var u = unit();
    if (u == null) return;
    add({ n: name, p: u, s: M ? (M.sizes[chosen].l || "") : "", img: P ? P.img : "" }, q);
    addb.classList.add("done"); addb.textContent = "اتضاف للسلة ✓";
    setTimeout(function () { addb.classList.remove("done"); addb.innerHTML = 'ضيف للسلة · <span id="sum">' + ARN(u * q) + ' ج.م</span>'; sum = document.getElementById("sum"); }, 1600);
  };
  refresh();
  var vd = document.getElementById("vd");
  if (vd && matchMedia("(prefers-reduced-motion: reduce)").matches) { vd.removeAttribute("autoplay"); vd.pause(); }
})();
