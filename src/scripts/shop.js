import { products, money } from "../data/products";
const $ = (s) => document.querySelector(s);
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    $("#notice").textContent =
      "El navegador no permite guardar cambios en este dispositivo.";
  }
}
$("#theme").onclick = () => {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.theme = dark ? "dark" : "light";
  } catch {}
};
const search = $("[name=q]");
search.value = (new URLSearchParams(location.search).get("q") || "").slice(
  0,
  80,
);
const filters = $("#filters");
if (filters) {
  const favorites = read("favorites");
  const likes = new Set(
    products.filter((p) => favorites[p.id] === true).map((p) => p.id),
  );
  const fav = $("#favorites");
  const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  function filter() {
    const query = normalize(search.value);
    const price = $("#price").value,
      brand = $("#brand").value,
      gb = $("#gb").value;
    const only = fav.ariaPressed === "true";
    const active = !!(query || price || brand || gb || only);
    let count = 0;
    products.forEach((p, index) => {
      const card = $('[data-id="' + p.id + '"]');
      const range = p.price <= 400 ? "1" : p.price <= 800 ? "2" : "3";
      card.hidden = !!(
        (!active && $(".hero") && index >= 4) ||
        (only && !likes.has(p.id)) ||
        (brand && brand !== p.brand) ||
        (gb && +gb !== p.gb) ||
        (price && range !== price) ||
        !normalize(p.brand + p.name + p.gb + "GB").includes(query)
      );
      if (!card.hidden) count++;
      card.querySelector("button").ariaPressed = String(likes.has(p.id));
    });

    $("[type=reset]").hidden = !active;
    $("#results").textContent = !count
      ? "No encontramos equipos con estos filtros."
      : active
        ? count + (count === 1 ? " resultado" : " resultados")
        : "";
  }
  document.querySelectorAll(".heart").forEach(
    (btn) =>
      (btn.onclick = () => {
        const id = btn.closest("article").dataset.id;
        if (likes.has(id)) likes.delete(id);
        else likes.add(id);
        save(
          "favorites",
          Object.fromEntries([...likes].map((id) => [id, true])),
        );
        filter();
      }),
  );
  fav.onclick = () => {
    fav.ariaPressed = String(fav.ariaPressed !== "true");
    filter();
  };
  filters.onchange = filter;
  filters.onreset = () => {
    fav.ariaPressed = "false";
    search.value = "";
    history.replaceState(null, "", location.pathname);
    queueMicrotask(filter);
  };
  search.oninput = filter;
  filter();
}
const cart = $("#cart"),
  checkout = $("#checkout"),
  lines = $("#lines"),
  notice = $("#notice");
let basket = {};
function load() {
  const stored = read("cart");
  basket = {};
  for (const p of products) {
    const n = stored[p.id];
    if (Number.isInteger(n) && n > 0 && p.stock)
      basket[p.id] = Math.min(n, p.stock);
  }
  render();
}
function change(p, n) {
  if (n > 0) basket[p.id] = Math.min(n, p.stock);
  else delete basket[p.id];
  save("cart", basket);
  render();
  if (n > p.stock)
    notice.textContent = "Ya tienes todas las unidades disponibles.";
}
function render() {
  lines.replaceChildren();
  let subtotal = 0,
    count = 0;
  for (const p of products) {
    const n = basket[p.id];
    if (!n) continue;
    subtotal += p.price * n;
    count += n;
    const item = $("#item").content.firstElementChild.cloneNode(true);
    item.querySelector("img").src = p.image;
    item.querySelector("strong").textContent = p.name;
    item.querySelector("p").textContent =
      money(p.price * n) + " · " + p.gb + " GB";
    item.querySelector("b").textContent = n;
    const [minus, plus, remove] = item.querySelectorAll("button");
    minus.onclick = () => change(p, n - 1);
    plus.onclick = () => change(p, n + 1);
    plus.disabled = n >= p.stock;
    remove.onclick = () => change(p, 0);
    lines.append(item);
  }
  $("#count").textContent = count;
  $("#summary").hidden = !count;
  notice.textContent = count ? "" : "Tu carrito está vacío.";
  $("#subtotal").textContent = money(subtotal);
  const tax = Math.round(subtotal * 15) / 100;
  $("#tax").textContent = money(tax);
  $("#total").textContent = money(subtotal + tax);
  if (!count) resetForm();
}
function resetForm() {
  checkout.reset();
  checkout.hidden = true;
  $("#next").hidden = false;
}
cart.onclose = resetForm;
$("#open").onclick = () => {
  render();
  cart.showModal();
};
document.querySelectorAll("[data-add]").forEach(
  (btn) =>
    (btn.onclick = () => {
      const p = products.find((p) => p.id === btn.dataset.add);
      change(p, (basket[p.id] || 0) + 1);
      cart.showModal();
    }),
);
$("#next").onclick = () => {
  checkout.hidden = false;
  $("#next").hidden = true;
  checkout.querySelector("input").focus();
};
for (const field of checkout.querySelectorAll("input")) {
  field.oninput = () =>
    field.setCustomValidity(
      field.value.trim().length < field.minLength
        ? "Completa este campo sin espacios de relleno."
        : "",
    );
}
checkout.onsubmit = (e) => {
  e.preventDefault();
  if (!Object.keys(basket).length) return;
  const total = $("#total").textContent;
  basket = {};
  save("cart", basket);
  render();
  notice.textContent =
    "¡Compra simulada con éxito! Total " +
    total +
    ". No se realizó ningún cobro.";
};
window.addEventListener("storage", (e) => {
  if (!e.key || e.key === "cart") load();
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) load();
});
load();
