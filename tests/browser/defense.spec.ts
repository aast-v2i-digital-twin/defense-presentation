import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { scenes } from '../../src/engine/SceneRegistry';

const defense = 'http://127.0.0.1:4173/';
const audience = 'http://127.0.0.1:4174/';
const references = new Set(['cover', 'road-story', 'system-architecture', 'simulation-demo',
  'traffic-forecasting', 'imu-trigger', 'vehicle-unit', 'network-evaluation', 'forecast-results', 'imu-results']);

async function checkLayout(page: Page, projected: boolean) {
  const issue = await page.locator('.scene').evaluate((scene, checkHeight) => {
    const box = scene.getBoundingClientRect();
    const footer = scene.querySelector('.scene-footer')!.getBoundingClientRect();
    const detail = scene.querySelector('.scene-detail');
    const children = detail ? [...detail.children] : [];
    if (document.documentElement.scrollWidth > window.innerWidth + 1) return 'Horizontal document overflow';
    if (scene.scrollWidth > scene.clientWidth + 1) return 'Scene overflow';
    for (const item of scene.querySelectorAll('h1, p, .bar-row, .comparison, .scene-header')) {
      const rect = item.getBoundingClientRect();
      if (rect.right > box.right + 1 || rect.left < box.left - 1 || item.scrollWidth > item.clientWidth + 2) return 'Text overflow: ' + item.textContent;
    }
    if (checkHeight && children.some((el) => el.getBoundingClientRect().bottom > footer.top + 1)) return 'Scene content overlaps footer';
    return null;
  }, projected);
  expect(issue).toBeNull();
}

for (const viewport of [{ width: 1920, height: 1080 }, { width: 1366, height: 768 }]) {
  test('projector branding and scene geometry at ' + viewport.width, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const external: string[] = [];
    await page.route('**/*', (route) => {
      if (route.request().url().startsWith(defense)) return route.continue();
      external.push(route.request().url());
      return route.abort();
    });
    for (const scene of scenes) {
      await page.goto(defense + '#projector/' + scene.id + '/' + scene.steps.length);
      await expect(page.locator('.scene')).toHaveAttribute('data-scene', scene.id);
      await page.evaluate(() => document.fonts.ready);
      for (const logo of await page.locator('.university img').all()) {
        await expect(logo).toBeVisible();
        await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      }
      if (scene.visual === 'signal') await expect(page.locator('.signal-chart svg')).toBeVisible();
      if (scene.visual === 'video') await expect(page.getByText('Demo recording pending')).toBeVisible();
      await checkLayout(page, true);
      if (references.has(scene.id)) {
        await page.screenshot({ path: testInfo.outputPath(scene.id + '.png'), animations: 'disabled' });
      }
      if (scene.id === 'road-story' || scene.id === 'simulation-demo') {
        const frame = scene.id === 'road-story' ? 0 : 2;
        await page.goto(defense + '#projector/' + scene.id + '/' + frame);
        await expect(page).toHaveURL(new RegExp('/' + frame + '$'));
        await checkLayout(page, true);
        await page.screenshot({ path: testInfo.outputPath(scene.id + '-detail.png'), animations: 'disabled' });
      }
    }
    expect(external).toEqual([]);
  });
}

test('audience works on a narrow mobile viewport without external requests', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const pagesBase = audience + 'defense-presentation/';
  const external: string[] = [];
  await page.route('**/*', async (route) => {
    if (!route.request().url().startsWith(pagesBase) || route.request().url().includes('/evidence/')) {
      external.push(route.request().url());
      return route.abort();
    }
    const url = audience + route.request().url().slice(pagesBase.length);
    return route.fulfill({ response: await route.fetch({ url }) });
  });
  for (const scene of scenes) {
    await page.goto(pagesBase + '#' + scene.id + '/' + scene.steps.length);
    await expect(page.locator('.scene')).toHaveAttribute('data-scene', scene.id);
    await page.evaluate(() => document.fonts.ready);
    await checkLayout(page, false);
  }
  await page.getByRole('combobox').selectOption(String(scenes.findIndex((scene) => scene.id === 'road-story')));
  await expect.poll(() => page.locator('.road-photo').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page).toHaveURL(/road-story\/1$/);
  await page.getByRole('combobox').selectOption(String(scenes.findIndex((scene) => scene.id === 'imu-trigger')));
  await page.getByRole('button', { name: 'Ordinary movement' }).click();
  await expect(page.getByRole('img', { name: 'Illustrative ordinary movement below the threshold' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Private speaker notes' })).toHaveCount(0);
  expect(external).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('mobile-signal.png'), fullPage: true });
});

test('original V1 reproduction plays the embedded recording from the simulation cut', async ({ page, request }) => {
  test.skip(!existsSync('dist/presenter/evidence/v1-recording.mp4'), 'Local source PPTX media unavailable');
  const response = await request.get(defense + 'evidence/v1-recording.mp4', { headers: { Range: 'bytes=0-31' } });
  expect(response.status()).toBe(206);
  await page.goto(defense + '#projector/simulation-demo/2');
  await page.getByRole('button', { name: 'Invalid signature' }).click();
  await expect(page.getByRole('status')).toContainText('Report rejected');
  await page.getByRole('button', { name: 'Valid', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Report accepted');
  await page.locator('h1').click();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/simulation-demo\/3$/);
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(() => page.locator('video').evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(15.5);
  await expect.poll(() => page.locator('video').evaluate((video: HTMLVideoElement) => video.duration)).toBeCloseTo(30);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect.poll(() => page.locator('video').evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
});

test('navigation, fullscreen, timers, blackout and private notes synchronize appropriately', async ({ page, context }) => {
  const external: string[] = [];
  await context.route('**/*', (route) => {
    if (route.request().url().startsWith(defense)) return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  await page.goto(defense + '#presenter/cover');
  const popup = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open projector window' }).click();
  const projector = await popup;
  await expect(projector.locator('.scene')).toHaveAttribute('data-scene', 'cover');
  await page.getByRole('button', { name: 'Start timers' }).click();
  await page.getByRole('button', { name: 'Advance step' }).click();
  await expect(projector).toHaveURL(/road-story\/0$/);
  await projector.keyboard.press('Space');
  await expect(page).toHaveURL(/road-story\/1$/);
  await projector.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/road-story\/0$/);
  await projector.keyboard.press('PageDown');
  await expect(page).toHaveURL(/reporting-problem\/0$/);
  await projector.keyboard.press('PageUp');
  await expect(page).toHaveURL(/road-story\/0$/);
  await projector.keyboard.press('f');
  await expect.poll(() => projector.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
  await projector.keyboard.press('f');
  await expect.poll(() => projector.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);
  await projector.keyboard.press('b');
  await expect(projector.getByRole('status', { name: 'Projection blacked out' })).toBeVisible();
  await page.getByRole('button', { name: 'Restore projection' }).click();
  await expect(projector.locator('.black-screen')).toHaveCount(0);
  await page.getByRole('textbox', { name: 'Private speaker notes' }).fill('local rehearsal cue');
  await expect(projector.getByText('local rehearsal cue')).toHaveCount(0);
  await expect(page.getByText(/00:0[1-9] \/ 36:00/)).toBeVisible();
  await page.getByRole('button', { name: 'Pause timers' }).click();
  await expect(page.getByRole('button', { name: 'Start timers' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Private speaker notes' })).toHaveValue('local rehearsal cue');
  expect(external).toEqual([]);
});

test('local demo plays, pauses, replays and enters fullscreen with a temporary recording', async ({ page, request }) => {
  await page.goto(defense);
  const bytes = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 72;
    const ctx = canvas.getContext('2d')!;
    const mimeType = 'video/mp4';
    const recorder = new MediaRecorder(canvas.captureStream(20), { mimeType });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (event) => chunks.push(event.data);
    const done = new Promise<number[]>((resolve) => {
      recorder.onstop = async () => resolve([...new Uint8Array(await new Blob(chunks).arrayBuffer())]);
    });
    recorder.start();
    let i = 0;
    const frames = setInterval(() => {
      ctx.fillStyle = i++ % 2 ? 'navy' : 'gold';
      ctx.fillRect(0, 0, 128, 72);
      if (i >= 45) { clearInterval(frames); recorder.stop(); }
    }, 50);
    return done;
  });
  const file = resolve('dist/presenter/demos/browser-test.mp4');
  await mkdir(resolve(file, '..'), { recursive: true });
  await writeFile(file, Buffer.from(bytes), { flag: 'wx' });
  try {
    const range = await request.get(defense + 'demos/browser-test.mp4', { headers: { Range: 'bytes=0-31' } });
    expect(range.status()).toBe(206);
    expect((await range.body()).length).toBe(32);
    await page.route('**/demos/omar-demo.mp4', (route) => route.fulfill({ status: 302, headers: { location: '/demos/browser-test.mp4' } }));
    await page.goto(defense + '#projector/omar-demo');
    await page.getByRole('button', { name: 'Play', exact: true }).click();
    const video = page.locator('video');
    await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0.1);
    await page.getByRole('button', { name: 'Pause', exact: true }).click();
    await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
    await page.getByRole('button', { name: 'Replay', exact: true }).click();
    await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(false);
    await page.getByRole('button', { name: 'Video fullscreen' }).click();
    await expect.poll(() => page.evaluate(() => document.fullscreenElement?.tagName)).toBe('VIDEO');
  } finally {
    await unlink(file);
  }
});
