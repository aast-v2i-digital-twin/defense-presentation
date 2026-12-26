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
      if (scene.visual === 'video') await expect(existsSync('dist/presenter/' + scene.assets[0].path) ? page.locator('video') : page.getByText('Demo recording pending')).toBeVisible();
      await checkLayout(page, true);
      if (references.has(scene.id)) {
        await page.screenshot({ path: testInfo.outputPath(scene.id + '.png'), animations: 'disabled' });
      }
      if (scene.id === 'road-story') {
        const frame = 0;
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
  await page.getByRole('button', { name: 'Next scene' }).click();
  await expect(page).toHaveURL(/project-team\/0$/);
  await page.getByRole('combobox').selectOption(String(scenes.findIndex((scene) => scene.id === 'imu-trigger')));
  await page.getByRole('button', { name: 'Ordinary movement' }).click();
  await expect(page.getByRole('img', { name: 'Illustrative ordinary movement below the threshold' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Private speaker notes' })).toHaveCount(0);
  expect(external).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('mobile-signal.png'), fullPage: true });
});

test('V1 demo video plays from the simulation demo scene', async ({ page, request }) => {
  test.skip(!existsSync('dist/presenter/evidence/v1-recording.mp4'), 'Local demo video unavailable');
  const response = await request.get(defense + 'evidence/v1-recording.mp4', { headers: { Range: 'bytes=0-31' } });
  expect(response.status()).toBe(206);
  await page.goto(defense + '#projector/simulation-demo/0');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(() => page.locator('video').evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0.5);
  await expect.poll(() => page.locator('video').evaluate((video: HTMLVideoElement) => video.duration)).toBeCloseTo(30);
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await expect.poll(() => page.locator('video').evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
});

test('projector shows the 3D enclosure and arrow keys still work after a click', async ({ page }) => {
  await page.goto(defense + '#projector/vehicle-unit/0');
  await expect(page.locator('.enclosure-canvas')).toBeVisible();
  await expect(page.getByText('Loading offline 3D enclosure model')).toHaveCount(0);
  await page.getByRole('button', { name: 'Show exploded layers' }).click();
  await expect(page.getByRole('button', { name: 'Show assembled stack' })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/vehicle-unit\/1$/);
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
  await expect(page).toHaveURL(/project-team\/0$/);
  await projector.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/road-story\/0$/);
  await projector.keyboard.press('PageDown');
  await expect(page).toHaveURL(/project-team\/0$/);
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
    await page.route('**/evidence/v1-recording.mp4', (route) => route.fulfill({ status: 302, headers: { location: '/demos/browser-test.mp4' } }));
    await page.goto(defense + '#projector/simulation-demo');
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

test('presenter console allocates 55-60% to speaker notes with font size, expanded mode, and replay', async ({ page, context }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(defense + '#presenter/cover');

  const notesBox = await page.locator('.private-notes').boundingBox();
  const workspaceBox = await page.locator('.presenter-workspace').boundingBox();
  expect(notesBox).not.toBeNull();
  expect(workspaceBox).not.toBeNull();
  const ratio = notesBox!.width / workspaceBox!.width;
  expect(ratio).toBeGreaterThanOrEqual(0.54);
  expect(ratio).toBeLessThanOrEqual(0.63);

  await expect(page.getByText(/Speaker \(Morsy\)/)).toBeVisible();
  await page.getByRole('button', { name: 'Increase note font size' }).click();
  await expect(page.getByText('22px')).toBeVisible();
  await page.getByRole('button', { name: 'Expand notes' }).click();
  await expect(page.locator('.presenter-side')).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('presenter-expanded.png') });
  await page.getByRole('button', { name: 'Exit expanded notes' }).click();
  await expect(page.locator('.presenter-side')).toHaveCount(1);
  await page.screenshot({ path: testInfo.outputPath('presenter-standard.png') });

  const popup = context.waitForEvent('page');
  await page.getByRole('link', { name: 'Open projector window' }).click();
  const projector = await popup;
  await expect(projector.locator('.scene')).toHaveAttribute('data-scene', 'cover');
  await page.getByRole('button', { name: 'Replay scene' }).click();
  await expect(projector.locator('.scene')).toHaveAttribute('data-scene', 'cover');
});

test('public audience exhibition supports IMU fallback, hardware explorer, results, library, and roadmap on mobile', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const external: string[] = [];
  await page.route('**/*', (route) => {
    if (route.request().url().startsWith(audience)) return route.continue();
    external.push(route.request().url());
    return route.abort();
  });

  await page.goto(audience);
  await expect(page.getByRole('heading', { name: /Vehicle-to-Infrastructure Digital Twin/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Defense Invitation/ })).toBeVisible();

  // IMU Challenge
  await page.getByRole('button', { name: 'IMU Challenge', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'IMU Triggering Challenge' })).toBeVisible();
  await expect(page.getByText(/not physical validation of the original research model/i)).toBeVisible();
  await expect(page.getByText(/Do not hit, drop, throw, or violently shake/i)).toBeVisible();
  await page.getByRole('button', { name: /Gentle rotation only/ }).click();
  await expect(page.getByRole('img', { name: /Live gyroscope angular rate waveform/ })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('audience-imu-mobile.png'), fullPage: true });

  // Results Explorer
  await page.getByRole('button', { name: 'Results', exact: true }).click();
  await expect(page.getByText('Spatial LSTM · 3.268 m/s MAE')).toBeVisible();
  await page.getByRole('tab', { name: 'IMU Benchmark' }).click();
  await expect(page.getByText('95.52%', { exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'V2I Authentication' }).click();
  await expect(page.getByText('10,650 (150 / point)')).toBeVisible();

  // Hardware Explorer
  await page.getByRole('button', { name: 'Hardware', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Hardware Explorer' })).toBeVisible();
  await page.getByRole('button', { name: /3\. Raspberry Pi compute layer/ }).click();
  await expect(page.locator('.hardware-callout').last()).toContainText('Raspberry Pi 4B');
  await page.getByRole('button', { name: 'Show exploded layers' }).click();
  await expect(page.getByRole('button', { name: 'Show assembled stack' })).toBeVisible();

  // Research Library
  await page.getByRole('button', { name: 'Papers', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Research-Paper Library' })).toBeVisible();
  await page.getByPlaceholder(/Search by topic/).fill('Raft');
  await expect(page.locator('.paper-card')).toHaveCount(1);
  await expect(page.locator('.paper-card')).toContainText('Ongaro');

  // GP2 Roadmap
  await page.getByRole('button', { name: 'GP2 Roadmap', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Graduation Project 2 Roadmap' })).toBeVisible();
  await expect(page.locator('.roadmap-card')).toHaveCount(6);

  // Verify zero horizontal overflow and zero external runtime requests
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(overflow).toBe(false);
  expect(external).toEqual([]);
});
