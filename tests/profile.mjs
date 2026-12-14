import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { preview } from "vite";
import { launch } from "../scripts/browser.mjs";

const dir = "test-results/profile";
await mkdir(dir, { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1" } });
const root = server.resolvedUrls.local[0];
const errors = [];

async function capture(section, name, width) {
  const layout = await section.evaluate(async (element) => {
    await document.fonts.ready;
    const { left, right } = element.getBoundingClientRect();
    return {
      page: document.documentElement.scrollWidth - innerWidth,
      section: element.scrollWidth - element.clientWidth,
      outside: Math.max(-left, right - innerWidth),
    };
  });
  const label = name + "-" + width;
  await section.screenshot({ path: dir + "/" + label + ".png" });
  for (const [area, overflow] of Object.entries(layout)) {
    assert.ok(overflow <= 0, `${label} ${area} overflows by ${overflow}px`);
  }
}

async function checkHotel(page, width) {
  await page.goto(root + "experience/gydexp");
  const demo = page.locator("#demo");
  const paper = demo.locator(".paper");
  const booking = demo.locator(".hotel-booking");
  const button = (name) => demo.getByRole("button", { name, exact: true });
  const click = (name) => button(name).click();

  assert.match(await paper.innerText(), /Draft reply/);
  await click("Missing date");
  assert.match(await paper.innerText(), /Human review/);
  assert.match(await booking.innerText(), /HH-018/);
  assert.ok(await button("Simulate payment").isEnabled());
  assert.equal(await button("Send reminder").count(), 0);

  await click("Hotel staff");
  assert.equal(await button("Simulate payment").count(), 0);
  await click("Send reminder");
  assert.ok(await button("Reminder sent").isDisabled());
  await click("Lake House");
  assert.match(await booking.innerText(), /Access restricted/);
  assert.doesNotMatch(await booking.innerText(), /LH-051|HH-018|₹|WhatsApp/);
  assert.equal(await booking.locator("button").count(), 0);

  await click("Guest");
  assert.match(await booking.innerText(), /LH-051/);
  assert.doesNotMatch(await booking.innerText(), /WhatsApp/);
  await click("Hill House");
  assert.match(await booking.innerText(), /WhatsApp reminder/);
  await click("Simulate payment");
  assert.match(await booking.innerText(), /Booking confirmed/);
  assert.match(await booking.innerText(), /receipt/);
  assert.ok(await button("Deposit paid").isDisabled());
  await capture(
    page.locator(".demo-grid").filter({ has: page.locator(".hotel-booking") }),
    "booking",
    width,
  );

  await click("Hotel staff");
  assert.match(await booking.innerText(), /Booking confirmed/);
  assert.equal(await button("Send reminder").count(), 0);
  await click("Guest");
  await click("Lake House");
  assert.match(await booking.innerText(), /Room on hold/);
  await click("Simulate payment");
  assert.match(await booking.innerText(), /Booking confirmed/);
  await click("Reset both bookings");
  for (const property of ["Lake House", "Hill House"]) {
    await click(property);
    assert.match(await booking.innerText(), /Room on hold/);
    assert.doesNotMatch(await booking.innerText(), /WhatsApp|receipt/);
    assert.ok(await button("Simulate payment").isEnabled());
  }
  assert.match(await paper.innerText(), /Human review/);
  await click("Known dates");
  assert.match(await paper.innerText(), /Draft reply/);
}

async function checkPhoto(section, file) {
  const image = section.locator(`img[src="/events/${file}.jpg"]`);
  await image.scrollIntoViewIfNeeded();
  await image.waitFor({ state: "visible" });
  const loaded = await image.evaluate(async (img) => {
    await img.decode();
    return img.naturalWidth > 0 && img.naturalHeight > 0;
  });
  assert.ok(loaded, file + " failed to load");
}

async function checkRecruiter(page, width) {
  await page.goto(root + "recruiter#summer2025");
  const summer = page.locator("#summer2025");
  for (const name of ["CodeClash", "AlgoVerse", "Hack-A-Tone"]) {
    await summer.getByRole("heading", { name }).waitFor({ state: "visible" });
  }
  await summer
    .locator(
      'a[href^="https://www.linkedin.com/"][href*="7360349860316803072"]',
    )
    .first()
    .waitFor({ state: "visible" });
  await checkPhoto(summer, "summer-team");
  await capture(summer, "summer", width);

  await page.goto(root + "recruiter#awards");
  const awards = page.locator("#awards");
  await checkPhoto(awards, "bharatveer");
  await checkPhoto(awards, "ceremony");
  await capture(awards, "awards", width);
}

let browser;
try {
  browser = await launch();
  for (const [width, height] of [
    [390, 844],
    [1366, 768],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await checkHotel(page, width);
    await checkRecruiter(page, width);
    await page.close();
    console.log("Checked booking and recruiter sections at", width, height);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.httpServer.close();
}
