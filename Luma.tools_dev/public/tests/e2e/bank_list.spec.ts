import { test, expect, Page } from '@playwright/test';

// Luma-1 Banks (luma_banklist.js, Luma-1 firmware 0.948+): the bank-list SysEx (request 0x0E, reply 0x06:
// 32-byte header + 100 entries of 32 bytes) and remote control with Bank Select (CC 0) + Program Change.
// A fake Luma-1 on midiOut answers the list requests the way the firmware does: 0.948 (header bytes
// 4–6 zero; the MIDI channel read with parameter 0x01) or 0.949 (MENU 79 and the channel in the header,
// MENU 79 also as parameter 0x0A).

async function openWithFakeLuma(page: Page, { answer = true, v949 = false, pc = 1, chan = 0 } = {}) {
  await page.goto('/luma1/');
  await page.evaluate(({ answer, v949, pc, chan }) => {
    const w = window as any;
    w.__sent = [];
    w.__lumaNoConfirm = true;
    w.eval('luma_firmware_version = "v0.948"');
    const fake = {
      send(msg: number[]) {
        const m = Array.from(msg);
        w.__sent.push(m);
        if (!answer || m[0] !== 0xf0) return;
        const d = Array.from(w.eval('unpack_sysex')(m.slice(2, -1))) as number[];
        const answerWith = (buf: number[]) => {
          const reply = [0xf0, 0x69, ...w.eval('pack_sysex')(buf, true), 0xf7];
          setTimeout(() => w.eval('onMIDIMessageReceived')({ data: Uint8Array.from(reply) }), 200);
        };
        if (d[0] === 0x04 && d[1] === 0x0a) { pc = d[2]; return; }                 // set MENU 79
        if (d[0] === 0x0c && (d[1] === 0x01 || (d[1] === 0x0a && v949))) {        // get a parameter
          answerWith([0x04, d[1], d[1] === 0x01 ? chan : pc, ...new Array(29).fill(0)]); return;
        }
        if (d[0] !== 0x0e) return;
        const type = d[1], buf = new Array(3232).fill(0);
        buf[0] = 0x06; buf[1] = type; buf[2] = 100; buf[3] = type === 0 ? 31 : 0xff;
        if (v949) { buf[4] = pc; buf[5] = chan; buf[6] = 1; }
        const names: Record<number, string> = type === 0
          ? { 0: 'FACTORY', 13: 'Elektro2', 31: 'Acid Kit', 40: '', 82: 'Crunch Breaks', 99: 'TWENTY-THREE CHARS LONG' }
          : { 0: 'FACTRY.BIN', 31: 'ACIDKT.BIN', 82: 'CRUNCH.BIN' };
        for (const [n, name] of Object.entries(names)) {
          const o = 32 + +n * 32; buf[o] = 1;
          [...name].forEach((c, i) => { buf[o + 1 + i] = c.charCodeAt(0); });
        }
        answerWith(buf);
      },
    };
    w.eval('(f) => { midiOut = f; }')(fake);
  }, { answer, v949, pc, chan });
}
const sysexSent = (page: Page) => page.evaluate(() => {
  const w = window as any;
  return w.__sent.filter((m: number[]) => m[0] === 0xf0).map((m: number[]) => Array.from(w.eval('unpack_sysex')(m.slice(2, -1))).slice(0, 2));
});
const rows = (page: Page, type: number) => page.locator(`.banklist-list-${type} .banklist-row`);

test('the window reads both bank lists, one request at a time, and shows the names', async ({ page }) => {
  await openWithFakeLuma(page);
  await page.click('#luma1_controls input[value="Luma-1 Banks…"]');
  await expect(page.locator('.banklist-dialog')).toBeVisible();
  // the pattern list is asked for only after the voice list has arrived
  expect(await sysexSent(page)).toEqual([[0x0e, 0]]);
  await expect(rows(page, 1)).toHaveCount(3);
  // firmware 0.948: the channel comes from parameter 0x01, asked once after the first list
  expect(await sysexSent(page)).toEqual([[0x0e, 0], [0x0c, 0x01], [0x0e, 1]]);
  await expect(page.locator('.banklist-remote')).toHaveText('Luma-1 on omni');

  await expect(rows(page, 0)).toHaveText([/00\s*FACTORY/, /13\s*Elektro2/, /31\s*Acid Kit\s*loaded/, /40\s*\(no name\)/, /82\s*Crunch Breaks/, /99\s*TWENTY-THREE CHARS LONG/]);
  await expect(page.locator('.banklist-list-0 .banklist-active')).toHaveAttribute('data-bank', '31');
  await expect(rows(page, 1)).toHaveText([/00\s*FACTRY\.BIN/, /31\s*ACIDKT\.BIN/, /82\s*CRUNCH\.BIN/]);
  await expect(page.locator('.banklist-status')).toHaveText('Pattern banks: 3 of 100 in use');

  // empty banks on request, dimmed and without Load / Read
  await page.check('.banklist-show-empty');
  await expect(rows(page, 0)).toHaveCount(100);
  const empty = page.locator('.banklist-list-0 .banklist-row[data-bank="1"]');
  await expect(empty).toContainText('— empty');
  await expect(empty.locator('.banklist-load')).toBeDisabled();

  // the lists are kept: opening again asks for nothing
  await page.click('.banklist-dialog input[value="Close"]');
  await page.click('#luma1_controls input[value="Luma-1 Banks…"]');
  await expect(rows(page, 0)).toHaveCount(6);
  expect((await sysexSent(page)).length).toBe(3);
});

test('Load and Select send Bank Select + Program Change on the chosen channel', async ({ page }) => {
  await openWithFakeLuma(page);
  await page.click('#pattern_editor_tab_button');
  // the Pattern Bank menu's last entry opens the window; the menu stays on its bank
  await page.selectOption('#ram_bankId', '5');
  await page.selectOption('#ram_bankId', 'banks');
  await expect(page.locator('#ram_bankId')).toHaveValue('5');
  await expect(page.locator('#ram_bank_name_field')).toBeVisible();
  await expect(rows(page, 1)).toHaveCount(3);
  await page.selectOption('.banklist-channel', '10');
  expect(await page.evaluate(() => localStorage.getItem('lumaRemoteChannel'))).toBe('10');
  const short = () => page.evaluate(() => (window as any).__sent.filter((m: number[]) => m[0] !== 0xf0));

  await page.click('.banklist-list-0 .banklist-row[data-bank="82"] .banklist-load');
  expect(await short()).toEqual([[0xb9, 0, 1], [0xc9, 82]]);             // CC0 = 1: voice bank
  await page.click('.banklist-list-1 .banklist-row[data-bank="31"] .banklist-load');
  expect((await short()).slice(2)).toEqual([[0xb9, 0, 2], [0xc9, 31]]);   // CC0 = 2: pattern bank
  await page.selectOption('.banklist-pattern', '7');
  await page.click('.banklist-dialog input[value="Select on Luma-1"]');
  expect((await short()).slice(4)).toEqual([[0xb9, 0, 0], [0xc9, 7]]);    // CC0 = 0: pattern
  await expect(page.locator('.banklist-status')).toContainText('select pattern 07');
});

test('Read copies a bank into the editor with the existing read', async ({ page }) => {
  await openWithFakeLuma(page);
  await page.click('#luma1_controls input[value="Luma-1 Banks…"]');
  await expect(rows(page, 1)).toHaveCount(3);
  await page.click('.banklist-list-1 .banklist-row[data-bank="82"] .banklist-read');
  await expect(page.locator('.banklist-dialog')).toHaveCount(0);
  await expect(page.locator('#ram_bankId')).toHaveValue('82');
  expect((await sysexSent(page)).pop()).toEqual([0x0a, 0]);                // CMD_RAM_BANK | REQUEST

  await page.click('#sample_editor_tab_button');
  await page.click('#luma1_controls input[value="Luma-1 Banks…"]');
  await page.click('.banklist-list-0 .banklist-row[data-bank="31"] .banklist-read');
  await expect(page.locator('#bankId2')).toHaveValue('31');
  await expect(page.locator('#bank_name')).toHaveValue('Acid Kit');
  const sent = await sysexSent(page);
  expect(sent.slice(-2)).toEqual([[0x0d, 0], [0x08, 0]]);                   // bank name, then the first sample
});

test('no reply: the window says what the Luma-1 needs', async ({ page }) => {
  test.setTimeout(30000);
  await openWithFakeLuma(page, { answer: false });
  await page.evaluate(() => (window as any).eval('luma_firmware_version = "v0.947"'));
  await page.click('#luma1_controls input[value="Luma-1 Banks…"]');
  // firmware known to be too old: a warning, and nothing is asked
  await expect(page.locator('.banklist-status')).toHaveText('The Luma-1 reports firmware v0.947: bank lists and remote loading need 0.948 or later.');
  await expect(page.locator('.banklist-status')).toHaveClass(/error/);
  expect(await sysexSent(page)).toEqual([]);
  // Refresh asks anyway; with no reply the window says so after a few seconds
  await page.click('.banklist-dialog input[value="Refresh"]');
  await expect(page.locator('.banklist-status')).toContainText('Reading the voice bank list');
  await expect(page.locator('.banklist-status')).toContainText('No reply from the Luma-1 for its voice bank list — it reports firmware v0.947', { timeout: 12000 });
  await expect(page.locator('.banklist-status')).toHaveClass(/error/);
  expect(await sysexSent(page)).toEqual([[0x0e, 0]]);   // the pattern list isn't asked for after no reply
  await expect(rows(page, 1)).toHaveCount(0);
  await expect(page.locator('.banklist-list-1')).toHaveText('Not read yet');
});

test('firmware 0.949: MENU 79 off shows Turn On, and the Luma-1\'s channel is used', async ({ page }) => {
  await openWithFakeLuma(page, { v949: true, pc: 0, chan: 10 });
  await page.evaluate(() => (window as any).eval('luma_firmware_version = "v0.949"'));
  await page.click('#luma1_controls input[value="Luma-1 Banks…"]');
  await expect(rows(page, 1)).toHaveCount(3);
  expect(await sysexSent(page)).toEqual([[0x0e, 0], [0x0e, 1]]);               // no parameter asked: it's in the header
  await expect(page.locator('.banklist-remote')).toContainText('Program Change receive is off (MENU 79)');
  await expect(page.locator('.banklist-remote')).toContainText('Luma-1 on channel 10');
  await expect(page.locator('.banklist-channel')).toHaveValue('10');
  expect(await page.evaluate(() => localStorage.getItem('lumaRemoteChannel'))).toBe('10');
  const short = () => page.evaluate(() => (window as any).__sent.filter((m: number[]) => m[0] !== 0xf0));

  // while it's off, Load sends nothing and says why
  await page.click('.banklist-list-0 .banklist-row[data-bank="82"] .banklist-load');
  expect(await short()).toEqual([]);
  await expect(page.locator('.banklist-status')).toContainText('press Turn On');

  // Turn On: set parameter 0x0A to 1, read it back
  await page.click('.banklist-enable');
  await expect(page.locator('.banklist-remote')).toContainText('Program Change receive on');
  const sent = await page.evaluate(() => (window as any).__sent.filter((m: number[]) => m[0] === 0xf0)
    .map((m: number[]) => Array.from((window as any).eval('unpack_sysex')(m.slice(2, -1))).slice(0, 3)));
  expect(sent.slice(2)).toEqual([[0x04, 0x0a, 1], [0x0c, 0x0a, 0]]);
  await expect(page.locator('.banklist-enable')).toHaveCount(0);

  await page.click('.banklist-list-0 .banklist-row[data-bank="82"] .banklist-load');
  expect(await short()).toEqual([[0xb9, 0, 1], [0xc9, 82]]);                 // on the Luma-1's channel 10
});
