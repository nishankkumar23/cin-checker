import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1280, 375, 320]) {
    const p = await browser.newPage({ viewport: { width, height: 850 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const response = await p.goto(process.argv[2] || "http://127.0.0.1:8765/");
    assert.equal(response.status(), 200);
    await p.waitForSelector("#numbers div");
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: width + ".png", fullPage: true });
    const fits = () =>
      p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    assert(await fits());
    await p.click("#example");
    await p.click("#run");
    assert.equal(await p.locator(".row").count(), 5);
    await p.click("#filters button:last-child");
    assert.equal(await p.locator(".row").count(), 2);
    assert(await fits());
    const download = p.waitForEvent("download");
    await p.click("#download");
    await (await download).saveAs("sample.csv");
    assert.equal(readFileSync("sample.csv", "utf8").split("\r\n").length, 3);
    await p.locator("textarea").evaluate((el) => {
      el.select();
      const data = new DataTransfer();
      data.setData(
        "text/plain",
        "AAA-1234\n".repeat(10000) + "a".repeat(20000),
      );
      el.dispatchEvent(
        new ClipboardEvent("paste", { clipboardData: data, cancelable: true }),
      );
    });
    console.log("pasted");
    await p.click("#run");
    assert.equal(await p.locator(".row").count(), 25);
    await p.click("#next");
    assert.equal(await p.innerText("#page"), "Page 2 of 401");
    await p.click("#filters button:last-child");
    assert(await fits());
    await p.click("#clear");
    assert(await p.isDisabled("#run"));
    await p.click("#guide");
    await p.click("#close");
    assert.deepEqual(errors, []);
    await p.close();
    console.log(width, "passed");
  }
} finally {
  await browser.close();
}
