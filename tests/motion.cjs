const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url'),
  assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 820 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (['error', 'warning'].includes(m.type())) errors.push(m.text().slice(0, 180))
    })
    p.setDefaultTimeout(5000)
    const url = process.argv[2] || pathToFileURL('preview.html').href
    await p.goto(url, { waitUntil: 'load', timeout: 14000 })
    const wait = (ms) => p.waitForTimeout(ms)
    const jump = async (sel, at, delay = 900) => {
      await p.evaluate(
        ([selector, y]) =>
          window.scrollBy({
            top: document.querySelector(selector).getBoundingClientRect().top - y * innerHeight,
            behavior: 'instant',
          }),
        [sel, at],
      )
      await wait(delay)
    }
    const value = (sel, prop) =>
      p
        .locator(sel)
        .first()
        .evaluate((el, k) => getComputedStyle(el).getPropertyValue(k), prop)
    const snap = () =>
      p.evaluate(() => ({
        stage: document.querySelectorAll('.reached').length,
        join: document.querySelector('.compare').style.getPropertyValue('--join'),
      }))
    const sheet = () => p.locator('#sheet').getAttribute('transform')
    const box = () =>
      p.evaluate(() => {
        const scene = document.querySelector('.architecture'),
          b = scene.getBoundingClientRect(),
          hero = document.querySelector('.hero').getBoundingClientRect(),
          svg = document.querySelector('.machine').getBoundingClientRect(),
          h = document.querySelector('.hero h1').getBoundingClientRect()
        return {
          width: b.width / hero.width,
          right: b.right,
          left: b.left,
          top: b.top + scrollY,
          gap: b.left - h.right,
          ratio: svg.width / svg.height,
          opacity: getComputedStyle(scene).opacity,
          transform: getComputedStyle(scene).transform,
          overflow: document.documentElement.scrollWidth - innerWidth,
        }
      })
    const first = await box()
    console.log('first', first)
    assert.equal(first.opacity, '1')
    assert.equal(first.transform, 'none')
    const rest = await sheet()
    await wait(1150)
    await p.mouse.move(200, 215)
    await wait(360)
    const left = await sheet()
    await p.mouse.move(1170, 215)
    await wait(360)
    const right = await sheet()
    await p.mouse.move(1170, 590)
    await wait(360)
    const down = await sheet()

    assert.notEqual(left, rest)
    assert.notEqual(left, right)
    assert.notEqual(right, down)
    await p.waitForFunction(
      (rest) => document.querySelector('#sheet').getAttribute('transform') === rest,
      rest,
    )
    await p.mouse.move(400, 220)
    await wait(260)
    await p.mouse.move(1, 1)
    await p.waitForFunction(
      (rest) => document.querySelector('#sheet').getAttribute('transform') === rest,
      rest,
    )
    const before = await box()
    await jump('.hero', -0.25, 520)
    assert.deepEqual(await box(), before)
    assert.equal(await sheet(), rest)
    assert.notEqual(await value('.hero > div', 'transform'), 'none')
    for (const w of [1920, 1280, 1024, 840, 820, 768, 390, 320, 1366]) {
      await p.setViewportSize({ width: w, height: 850 })
      await wait(180)
      const b = await box()
      console.log('width', w, b.gap, b.width, b.overflow)
      assert.equal(b.overflow, 0)
      assert.ok(b.right <= w && b.left >= 0 && Math.abs(b.ratio - 560 / 530) < 0.01)
      if (w >= 840) assert.ok(b.width >= 0.4 && b.width <= 0.45 && b.gap >= -0.1)
      else {
        await p.mouse.move(205, 310)
        await wait(100)
        assert.equal(await sheet(), rest)
      }
    }
    const items = [
      '.compare',
      '.service',
      '.model',
      '.timeline',
      '.solutions li',
      '.bento article',
      '.values-art',
      '#faq details',
      '.invitation h2 span',
    ]
    for (const sel of [
      ...items,
      ...items.slice().reverse(),
      ...items,
      ...items.slice().reverse(),
    ]) {
      await jump(sel, 0.42, 160)
      if (sel !== '.timeline')
        await p.waitForFunction(
          (sel) => document.querySelector(sel).dataset.reveal === 'inside',
          sel,
        )
    }
    const stages = []
    for (const y of [1.05, 0.8, 0.5, 0.8, 1.05]) {
      await jump('.timeline', y, 280)
      stages.push((await snap()).stage)
    }
    assert.ok(
      stages[0] === 0 &&
        stages[1] > 0 &&
        stages[1] < 5 &&
        stages[2] === 5 &&
        stages[3] === stages[1] &&
        stages[4] === 0,
      stages.join(','),
    )
    await jump('.venn', 0.2, 320)
    assert.equal(+(await snap()).join, 1)
    await jump('.venn', 1.1, 340)
    assert.equal(+(await snap()).join, 0)
    await jump('.hero', 0.1, 950)
    assert.equal(await sheet(), rest)
    assert.equal(await value('.architecture', 'opacity'), '1')
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await wait(350)
    await p.mouse.move(1090, 340)
    await wait(260)
    assert.equal(await sheet(), rest)
    assert.equal(await p.locator('[data-reveal]').count(), 0)
    assert.deepEqual(errors, [])
    console.log('refinement suite passed')
  } finally {
    await browser.close()
  }
})()
