/* ============================================================
   تنظیمات: فقط این بخش را ویرایش کنید
   ============================================================ */
const CONFIG = {
  // شماره واتساپ به‌صورت بین‌المللی و بدون + و صفر اول. مثال: 989121234567
  whatsapp: "",
  // شماره تلفن برای تماس. مثال: 09121234567
  phone: "",
  // نام کاربری اینستاگرام بدون @. مثال: noavaran.dress
  instagram: "",
  // آدرس (اختیاری)
  address: ""
};

// رنگ‌ها. اگر برای هر رنگ عکس واقعی دارید، مسیرش را در img بنویسید. مثال: img: "colors/red.jpg"
// اگر img خالی باشد، رنگ روی عکس اصلی به‌صورت تقریبی نمایش داده می‌شود.
const COLORS = [
  { id: "pink",  name: "صورتی",     hex: "#e58aa8", filter: "none",                                        img: "" },
  { id: "red",   name: "قرمز",      hex: "#c0213a", filter: "hue-rotate(28deg) saturate(1.6) brightness(.85)", img: "" },
  { id: "navy",  name: "سرمه‌ای",   hex: "#1f2c5c", filter: "hue-rotate(235deg) saturate(1.2) brightness(.6)", img: "" },
  { id: "amber", name: "کهربایی",   hex: "#c98a2b", filter: "hue-rotate(75deg) saturate(1.4) brightness(.95)", img: "" },
  { id: "sky",   name: "آبی آسمانی", hex: "#7fb7e6", filter: "hue-rotate(225deg) saturate(1.1) brightness(1.05)", img: "" }
];

const DESIGNS = [
  { id: "gul",      name: "گل‌دوزی",    img: "hero-dress.jpg",            recolor: true },
  { id: "princess", name: "شاهزاده",    img: "designs/t-princess.webp",   recolor: false },
  { id: "mermaid",  name: "پری دریایی", img: "designs/t-mermaid.webp",    recolor: false },
  { id: "boho",     name: "بوهو",       img: "designs/t-boho.webp",       recolor: false }
];

const PRODUCTS = [
  { id: "p1", color: "pink",  price: 8500000, badge: "جدید" },
  { id: "p2", color: "red",   price: 9200000, badge: "پرفروش" },
  { id: "p3", color: "navy",  price: 8900000, badge: "" },
  { id: "p4", color: "amber", price: 9800000, badge: "محدود" },
  { id: "p5", color: "sky",   price: 8700000, badge: "" }
];

const SIZES = ["S", "M", "L", "XL", "XXL"];

// نظر مشتریان: فقط نظرهای واقعی را اضافه کنید. تا وقتی خالی باشد این بخش نمایش داده نمی‌شود.
// مثال: { text: "لباس دقیقاً مطابق عکس بود.", name: "سارا، تهران" }
const REVIEWS = [];

/* ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const fa = n => Number(n).toLocaleString("fa-IR");
const colorOf = id => COLORS.find(c => c.id === id);
const waLink = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
const hasWa = () => /^\d{10,15}$/.test(CONFIG.whatsapp);

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- منوی موبایل ---------- */
const burger = $("#burger"), nav = $("#nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.tagName === "A") setMenu(false); });

/* ---------- انتخاب رنگ و طرح در هیرو ---------- */
const heroImg = $("#heroImg");
let state = { color: "pink", design: "gul" };

function renderHero() {
  const d = DESIGNS.find(x => x.id === state.design);
  const c = colorOf(state.color);
  const src = d.recolor && c.img ? c.img : d.img;
  if (!heroImg.src.endsWith(src)) heroImg.src = src;
  heroImg.style.filter = d.recolor && !c.img ? c.filter : "none";
  heroImg.alt = `لباس مجلسی ${d.name} ${d.recolor ? "رنگ " + c.name : ""}`.trim();
  $("#colorName").textContent = d.recolor ? c.name : "رنگ اصلی طرح";
  $("#designName").textContent = d.name;
  document.querySelectorAll(".sw").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === state.color && d.recolor));
  document.querySelectorAll(".ds").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === state.design));
}

COLORS.forEach(c => {
  const b = document.createElement("button");
  b.className = "sw"; b.dataset.id = c.id;
  b.style.background = c.hex;
  b.setAttribute("aria-label", c.name);
  b.addEventListener("click", () => { state.color = c.id; state.design = "gul"; renderHero(); });
  $("#swatches").appendChild(b);
});
DESIGNS.forEach(d => {
  const b = document.createElement("button");
  b.className = "ds"; b.dataset.id = d.id;
  b.setAttribute("aria-label", d.name);
  b.innerHTML = `<img src="${d.img}" alt="" loading="lazy">`;
  b.addEventListener("click", () => { state.design = d.id; renderHero(); });
  $("#designs").appendChild(b);
});
renderHero();

/* ---------- سبد سفارش ---------- */
let cart = [];
try { cart = JSON.parse(sessionStorage.getItem("cart") || "[]"); } catch (e) { cart = []; }
const saveCart = () => { try { sessionStorage.setItem("cart", JSON.stringify(cart)); } catch (e) {} };
const productName = p => `لباس مجلسی حریر گل‌دوزی ${colorOf(p.color).name}`;

function renderCart() {
  $("#cartCount").textContent = fa(cart.length);
  const list = $("#cartList");
  list.innerHTML = "";
  let total = 0;
  cart.forEach((item, i) => {
    const p = PRODUCTS.find(x => x.id === item.id);
    total += p.price;
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = `${productName(p)} · سایز ${item.size}`;
    const rm = document.createElement("button");
    rm.textContent = "حذف";
    rm.addEventListener("click", () => { cart.splice(i, 1); saveCart(); renderCart(); });
    li.append(span, rm);
    list.appendChild(li);
  });
  $("#cartEmpty").hidden = cart.length > 0;
  $("#cartTotal").textContent = cart.length ? `جمع: ${fa(total)} تومان` : "";
  $("#cartTotal").hidden = !cart.length;
  const send = $("#cartSend");
  send.hidden = !cart.length;
  if (cart.length) {
    const lines = cart.map(it => {
      const p = PRODUCTS.find(x => x.id === it.id);
      return `- ${productName(p)}، سایز ${it.size}، ${fa(p.price)} تومان`;
    });
    const text = `سلام، می‌خواهم این لباس‌ها را سفارش بدهم:\n${lines.join("\n")}\nجمع: ${fa(total)} تومان`;
    send.href = hasWa() ? waLink(text) : "#contact";
    send.target = hasWa() ? "_blank" : "";
    send.rel = "noopener";
  }
}

const dlg = $("#cartDialog");
$("#cartBtn").addEventListener("click", () => { renderCart(); dlg.showModal(); });
$("#cartClose").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
$("#cartSend").addEventListener("click", () => { if (!hasWa()) { dlg.close(); toast("راه ارتباطی هنوز تنظیم نشده است"); } });

/* ---------- کالکشن ---------- */
const track = $("#track");
PRODUCTS.forEach(p => {
  const c = colorOf(p.color);
  const card = document.createElement("article");
  card.className = "card";
  let size = null;
  card.innerHTML = `
    <div class="pic">
      <img src="${c.img || "hero-dress.jpg"}" alt="لباس مجلسی بلند حریر با گل‌دوزی سه‌بعدی رنگ ${c.name}" loading="lazy" style="${c.img ? "" : "filter:" + c.filter}">
      ${p.badge ? `<span class="tag">${p.badge}</span>` : ""}
    </div>
    <div class="info">
      <h3>لباس مجلسی حریر گل‌دوزی</h3>
      <div class="color"><span class="dot" style="background:${c.hex}"></span>${c.name}</div>
      <div class="price">${fa(p.price)} <small>تومان</small></div>
      <div class="sizes" role="group" aria-label="انتخاب سایز"></div>
      <button class="btn">افزودن به سفارش</button>
    </div>`;
  const box = card.querySelector(".sizes");
  SIZES.forEach(s => {
    const b = document.createElement("button");
    b.textContent = s;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      size = s;
      box.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    });
    box.appendChild(b);
  });
  card.querySelector(".btn").addEventListener("click", () => {
    if (!size) { toast("ابتدا سایز را انتخاب کنید"); return; }
    cart.push({ id: p.id, size });
    saveCart(); renderCart();
    toast("به لیست سفارش اضافه شد");
  });
  track.appendChild(card);
});
const step = () => track.clientWidth * 0.8;
$("#next").addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
$("#prev").addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));

/* ---------- مدل‌ها ---------- */
DESIGNS.forEach(d => {
  const el = document.createElement("article");
  el.className = "model";
  el.innerHTML = `<img src="${d.img}" alt="لباس مجلسی طرح ${d.name}" loading="lazy"><div><strong>${d.name}</strong><a href="#contact">درخواست این مدل</a></div>`;
  el.querySelector("a").addEventListener("click", e => {
    if (hasWa()) { e.preventDefault(); window.open(waLink(`سلام، درباره‌ی مدل «${d.name}» و سفارش آن در رنگ دلخواه سؤال دارم.`), "_blank", "noopener"); }
  });
  $("#models-grid").appendChild(el);
});

/* ---------- نظرها ---------- */
if (REVIEWS.length) {
  $("#reviews").hidden = false;
  REVIEWS.forEach(r => {
    const q = document.createElement("blockquote");
    const p = document.createElement("p"); p.textContent = r.text;
    const c = document.createElement("cite"); c.textContent = r.name;
    q.append(p, c);
    $("#reviews-grid").appendChild(q);
  });
}

/* ---------- تماس ---------- */
const links = $("#contactLinks"), socials = $("#socials");
function addLink(label, href, primary) {
  const a = document.createElement("a");
  a.className = primary ? "btn" : "btn ghost";
  a.textContent = label; a.href = href;
  if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
  links.appendChild(a);
}
if (hasWa()) addLink("پیام در واتساپ", waLink("سلام، می‌خواهم درباره‌ی لباس مجلسی سفارشی سؤال کنم."), true);
if (CONFIG.phone) addLink("تماس: " + CONFIG.phone, "tel:" + CONFIG.phone.replace(/\s/g, ""), !hasWa());
if (CONFIG.instagram) {
  const url = "https://instagram.com/" + CONFIG.instagram.replace("@", "");
  addLink("اینستاگرام", url, false);
  socials.innerHTML = `<a href="${url}" target="_blank" rel="noopener">اینستاگرام</a>`;
}
if (CONFIG.address) {
  const p = document.createElement("p"); p.className = "setup"; p.textContent = CONFIG.address;
  links.after(p);
}
if (!links.children.length) {
  const p = document.createElement("p"); p.className = "setup";
  p.textContent = "راه‌های ارتباطی به‌زودی اضافه می‌شود.";
  links.appendChild(p);
}
if (hasWa()) {
  const f = $("#waFloat");
  f.hidden = false; f.href = waLink("سلام، سؤالی درباره‌ی لباس مجلسی داشتم."); f.target = "_blank"; f.rel = "noopener";
}

/* ---------- لینک‌های فوتر ---------- */
document.querySelectorAll("[data-open]").forEach(a => a.addEventListener("click", () => {
  const d = document.querySelector(a.getAttribute("href"));
  if (d) d.open = true;
}));
document.querySelectorAll("[data-track]").forEach(a => a.addEventListener("click", e => {
  if (hasWa()) { e.preventDefault(); window.open(waLink("سلام، می‌خواهم سفارشم را پیگیری کنم. شماره‌ی تماس/نام: "), "_blank", "noopener"); }
}));

renderCart();
