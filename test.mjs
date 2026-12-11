import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(3000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/*", (route) => {
    const path = new URL(route.request().url()).pathname;
    return route.fulfill({
      path: "dist" + path + (path.endsWith("/") ? "index.html" : ""),
    });
  });
  await p.goto("http://localhost/");
  for (const width of [1440, 768, 390]) {
    await p.setViewportSize({ width, height: 950 });
    assert(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.images].every((i) => i.naturalWidth),
      ),
    );
  }
  await p.click(".arrows button:last-child");
  await p.click("#theme");
  await p.click(".heart");
  await p.click("#favorites");
  assert.equal(await p.locator(".card:visible").count(), 1);
  await p.click("[type=reset]");
  await p.fill("[name=q]", "galaxy");
  await p.press("[name=q]", "Enter");
  await p.waitForURL("**/catalogo/**");
  await p.selectOption("#brand", "Samsung");
  await p.selectOption("#price", "2");
  await p.selectOption("#gb", "512");
  assert.equal(await p.locator(".card:visible").count(), 1);
  await p.click(".card:visible a");
  await p.click("[data-add]");
  await p.click('[aria-label="Sumar unidad"]');
  await p.reload();
  await p.click("#open");
  assert.equal(await p.textContent("#total"), "$1837.70");
  await p.click('[aria-label="Eliminar"]');
  await p.click("[aria-label=Cerrar]");
  await p.click("[data-add]");
  await p.click("#next");
  await p.click("#checkout button");
  assert(await p.isVisible("#checkout:invalid"));
  for (const [i, value] of [
    "Demo Prueba",
    "demo@example.com",
    "Calle Prueba Quito",
  ].entries())
    await p.locator("#checkout input").nth(i).fill(value);
  await p.click("#checkout button");
  assert.match(await p.textContent("#notice"), /éxito/);
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await browser.close();
}
