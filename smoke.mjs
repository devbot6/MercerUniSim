import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";
import { mkdir } from "node:fs/promises";

// Pre: simulator ready in a local browser. Post: checks routing, numbering and collisions.
async function audit(page) {
  // Pre: loaded modules and JSON. Post: returns directory and collision exceptions.
  return page.evaluate(async () => {
    const { prepare } = await import("/world.js");
    const { places } = await import("/directory.js");
    const { routeField } = await import("/directions.js");
    const data = await (await fetch("./mercer.json")).json();
    prepare(data);
    const stops = places(data),
      blocked = [],
      issues = [],
      missing = [],
      camera = [];
    const trace = routeField(data, stops[0]);
    for (const stop of stops) {
      if (data.blocked(stop.x, stop.z)) blocked.push(stop.name);
      if (!trace(stop)) issues.push(stop.name);
      const a = Math.atan2(stop.x - stop.tx, stop.z - stop.tz);
      for (let i = 1; i < 5; i++)
        if (data.blocked(stop.x + Math.sin(a) * i, stop.z + Math.cos(a) * i)) {
          camera.push(stop.name);
          break;
        }
    }
    for (let n = 1; n <= 123; n++)
      if (!stops.some((s) => s.number === n) && ![9, 59, 108].includes(n))
        missing.push(n);
    return { count: stops.length, blocked, camera, issues, missing };
  });
}

// Pre: local dependencies available. Post: exercises navigation on new browser page.
async function test() {
  const server = process.env.SIM_URL
    ? null
    : await createServer({ server: { host: "127.0.0.1", port: 5197 } });
  if (server) await server.listen();
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const failures = [];
    const page = await browser.newPage({
      viewport: { width: 1140, height: 730 },
    });
    // Pre: browser error event. Post: reports failure.
    page.on("pageerror", (error) => failures.push(error.message));
    // Pre: console event. Post: reports browser diagnostics.
    page.on("console", (m) => {
      if (m.type() === "error") failures.push(m.text());
    });
    await page.goto(process.env.SIM_URL || server.resolvedUrls.local[0]);
    await page.waitForSelector("#loading", {
      state: "detached",
      timeout: 18000,
    });
    await mkdir(".playwright-cli", { recursive: true });
    // Pre: active view. Post: saves desktop or touch viewport evidence.
    async function shot(name) {
      await page.waitForTimeout(300);
      await page.screenshot({
        path: ".playwright-cli/" + name + ".jpg",
        quality: 84,
      });
    }
    if (server) {
      const report = await audit(page);
      console.log(report);
      assert.ok(report.count >= 159);
      for (const list of [
        report.blocked,
        report.camera,
        report.issues,
        report.missing,
      ])
        assert.deepEqual(list, []);
    }
    await shot("home");
    await page.keyboard.press("m");
    await page.selectOption("#group", "Greek Village");
    assert.equal(await page.locator(".result").count(), 15);
    await shot("map");
    await page.selectOption("#group", "");
    await page.fill("input", "Phi Mu");
    await page.locator(".result button+button").first().click();
    await shot("walk");
    assert.match(await page.locator("#guideMe").textContent(), /Phi Mu.*m/);
    await page.locator("#guideMe button").click();
    await page.keyboard.press("v");
    await shot("aerial");
    await page.keyboard.press("v");
    for (const place of process.argv.slice(2)) {
      await page.keyboard.press("m");
      await page.fill("input", place);
      await page
        .locator(".result button:first-child")
        .first()
        .click({ timeout: 3000 });
      await shot(place.replace(/[^a-z0-9 _-]/gi, "_"));
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await shot("mobile");
    await page.keyboard.press("m");
    await shot("mobileMap");
    assert.equal(await page.locator(".result").count(), 161);
    await page.fill("input", "ΦΜ");
    assert.match(await page.locator(".result").first().textContent(), /Phi Mu/);
    await page.locator(".result button").first().click();
    await page
      .locator("#place")
      .filter({ hasText: "Phi Mu" })
      .waitFor({ timeout: 3000 });
    assert.deepEqual(failures, []);
    console.log("Desktop and mobile navigation passed");
  } finally {
    await browser.close();
    await server?.close();
  }
}
await test();
