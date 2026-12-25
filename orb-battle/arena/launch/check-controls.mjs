// Local, signed-out tests. Keep the normal keyboard and native form behavior.
import { chromium } from "playwright"
import assert from "node:assert/strict"

const origin = new URL(process.argv[2]).origin
assert.equal(new URL(origin).hostname, "127.0.0.1")
const browser = await chromium.launch()
try {
  for (const [width, height] of [
    [320, 568],
    [1366, 820],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" })
    page.setDefaultTimeout(18000)
    await page.route("**/*", (r) =>
      r
        .request()
        .url()
        .startsWith(origin + "/")
        ? r.continue()
        : r.abort(),
    )
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    const audit = async (label) => {
      await page.evaluate(() => document.fonts.ready)
      const issues = await page.evaluate(() => {
        const issues = []
        if (document.documentElement.scrollWidth > innerWidth + 1) issues.push("horizontal overflow")
        for (const el of document.querySelectorAll("button,input,select,textarea")) {
          if (!el.getClientRects().length) continue
          if (!el.dataset.slot) issues.push(el.id + " missing slot")
          if (!el.matches("select")) continue
          const style = getComputedStyle(el)
          if (
            el.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) <
            parseFloat(style.fontSize)
          )
            issues.push(el.id + " clipped text")
        }
        for (const el of document.querySelectorAll("#studioHeader>nav :is(a,button)")) {
          const tab = el.getBoundingClientRect(),
            nav = el.parentElement.getBoundingClientRect()
          if (tab.width && Math.abs(tab.y + tab.height / 2 - nav.y - nav.height / 2) > 2)
            issues.push(el.id + " alignment")
        }
        return issues
      })
      assert.deepEqual(issues, [], width + " " + label + " " + issues.join(", "))
    }
    await page.goto(origin)
    await page.waitForSelector("#destinations:not([inert])")
    await audit("home")
    const primary = page.locator("#create")
    assert.equal(await primary.getAttribute("data-variant"), "default")
    const battleColor = await primary.evaluate((b) => getComputedStyle(b).backgroundColor)
    await primary.click()
    await audit("battle")
    const control = page.locator("#battleQuick [data-control=light]")
    const state = await control.getAttribute("aria-pressed")
    await control.focus()
    await page.keyboard.press("Space")
    await page.waitForSelector(
      "#battleQuick [data-control=light] [data-state=" + (state === "true" ? "unchecked" : "checked") + "]",
    )
    assert.notEqual(await control.getAttribute("aria-pressed"), state)
    await page.keyboard.press("Space")
    assert.equal(await control.getAttribute("aria-pressed"), state)
    await page.click("#settingsButton")
    await page.click("#battlePrefs summary")
    await audit("settings")
    await page.selectOption("#battlePrefs .studioConsent", "off")
    assert.equal(await page.inputValue("#racePrefs .studioConsent"), "off")
    await page.click("#donePrefs")
    await page.click("#goHome")
    await page.click("#racer")
    await page.waitForSelector("#makeRace")
    assert.notEqual(
      await page.locator("#makeRace").evaluate((b) => getComputedStyle(b).backgroundColor),
      battleColor,
    )
    await audit("racer")
    await page.click("#musicRace")
    await page.waitForSelector("#drive")
    await audit("music")
    await page.click("#raceBuilder")
    await page.waitForSelector("#pick0 canvas")
    await audit("race builder")
    await page.click("#featured")
    await page.waitForSelector("#pairs a")
    await audit("matchups")
    await page.keyboard.press("Escape")
    assert.deepEqual(errors, [])
    await page.close()
    console.log(width, "controls, select heights, keyboard switches and consent settings passed")
  }
} finally {
  await browser.close()
}
