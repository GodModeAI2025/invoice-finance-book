// Run with Node and Playwright. No live service or personal browser profile.
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const { chromium, webkit } = require("playwright");

const expected = "database storage pdf file channel".split(" ");
const url = pathToFileURL(resolve(__dirname, "../index.html")).href;

async function verify(engine) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 750 } });
    page.setDefaultTimeout(16000);
    const unexpected = [];
    page.on("pageerror", e => unexpected.push(e.message));
    page.on("popup", () => unexpected.push("popup"));
    page.on("download", () => unexpected.push("download"));
    await page.route(/^https?:/, route => {
      unexpected.push(route.request().url());
      return route.abort();
    });
    await page.addInitScript(() => {
      window.scratch = [];
      window.blockScratch = false;
      window.pdfProbes = 0;
      const read = Blob.prototype.text;
      Blob.prototype.text = async function () {
        const data = await read.call(this);
        if (this.type !== "application/pdf") return data;
        window.pdfProbes++;
        return window.corruptSample ? data.replace("GrandTotalAmount>11.90", "GrandTotalAmount>11.99") : data;
      };
      const open = IDBFactory.prototype.open;
      IDBFactory.prototype.open = function (name, ...args) {
        if (name.startsWith("browser-check-")) {
          window.scratch.push(name);
          if (window.blockScratch) throw new DOMException("Test", "SecurityError");
        }
        return open.call(this, name, ...args);
      };
      localStorage.setItem("browser-check-sentinel", "untouched");
    });
    await page.goto(url);
    const button = name => page.getByRole("button", { name, exact: true });
    const trigger = button("Browser testen");
    const dialog = page.getByRole("dialog", { name: "Browsertest", exact: true });
    const complete = async () => {
      await dialog.waitFor();
      await page.waitForFunction(() => !document.querySelector("#browserCheck .check-repeat").disabled);
      const results = await dialog.locator("li").evaluateAll(rows => rows.map(row =>
        [row.dataset.check, row.dataset.result, row.querySelector("small").textContent]));
      assert.deepEqual(results.map(r => r[0]), expected);
      assert.ok(results.every(([, state, detail]) => /^(pass|info|warn|fail)$/.test(state) && detail.trim()));
      assert.equal(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth), true);
      const pdf = results.find(([id]) => id === "pdf");
      const corrupted = await page.evaluate(() => window.corruptSample);
      assert.equal(pdf[1], corrupted ? "fail" : "pass");
      if (!corrupted) assert.match(pdf[2], /factur-x\.xml/);
      return results[0][1];
    };

    await trigger.waitFor();
    assert.equal(await dialog.count(), 0);
    assert.deepEqual(await page.evaluate(() => window.scratch), []);
    assert.equal(await page.evaluate(() => window.pdfProbes), 0);
    await trigger.focus();
    await page.keyboard.press("Enter");
    assert.equal(await complete(), "pass");
    await page.evaluate(() => { window.corruptSample = true; });
    await button("Erneut testen").click();
    assert.equal(await complete(), "pass"); // Storage still works, only the PDF fails.
    assert.match(await dialog.getByRole("status").innerText(), /eingeschränkt/);
    await page.evaluate(() => { window.corruptSample = false; window.blockScratch = true; });
    await button("Erneut testen").click();
    assert.equal(await complete(), "fail");
    assert.match(await dialog.getByRole("status").innerText(), /eingeschränkt/);
    await page.keyboard.press("Escape");
    assert.equal(await trigger.evaluate(el => el === document.activeElement), true);
    await page.evaluate(() => { window.blockScratch = false; });
    await trigger.click();
    assert.equal(await complete(), "pass");
    await button("Schließen").click();
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await page.evaluate(() => window.pdfProbes), 4);
    assert.equal(await page.evaluate(() => new Set(window.scratch).size), 4);
    const leftovers = await page.evaluate(async () => ({
      marker: localStorage.getItem("browser-check-sentinel"),
      keys: Object.keys(localStorage).filter(k => k.startsWith("browser-check-") && k !== "browser-check-sentinel"),
      db: typeof indexedDB.databases === "function" ?
        (await indexedDB.databases()).filter(db => window.scratch.includes(db.name)) : []
    }));
    assert.deepEqual(leftovers, { marker: "untouched", keys: [], db: [] });
    assert.deepEqual(unexpected, []);
    console.log(engine.name(), "OK", expected.length, "checks, altered ZUGFeRD total, storage failure, retry and cleanup");
  } finally { await browser.close(); }
}

(async () => {
  for (const engine of [chromium, webkit]) await verify(engine);
})().catch(error => { console.error(error); process.exitCode = 1; });
