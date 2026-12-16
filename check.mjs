
import { chromium } from "/workspace/sim/node_modules/playwright/index.mjs";
const url = process.argv[2];
const prefix = process.argv[3] || "local";
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
const log = [];
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
const homeText = await page.innerText("body");
log.push("home has Lulú: " + homeText.includes("Soy Lulú") + ", start btn: " + homeText.includes("¡EMPEZAR LECCIÓN!"));
log.push("title: " + (await page.title()) + " | lang: " + (await page.getAttribute("html", "lang")));
const font = await page.evaluate(() => getComputedStyle(document.querySelector("#root > div")).fontFamily);
log.push("font: " + font);
if (prefix === "live") await page.screenshot({ path: "/workspace/sim-shots/espanol-live-home.png" });
else await page.screenshot({ path: "/workspace/sim-shots/espanol-local-home.png" });
await page.getByText("¡EMPEZAR LECCIÓN!").click();
await page.waitForTimeout(400);

const optButtons = () => page.locator("button.esp-btn").filter({ hasNotText: /CONTINUAR/ });
const readQ = async () => {
  const label = await page.locator("span").filter({ hasText: /Fácil|Verdadero|Elige|Otra vez/ }).first().innerText();
  const hasHint = (await page.getByText("Pista:", { exact: false }).count()) > 0;
  const retry = label.includes("Otra vez");
  const q = await page.locator("div").filter({ hasText: /./ }).nth(0);
  return { label, hasHint, retry };
};
let didRight = false, didWrong = false, n = 0, easyRetrySeen = false, anyRetrySeen = false;
const trace = [];
while (n < 80) {
  if ((await page.getByText("¡Lección completada!").count()) > 0) break;
  const st = await readQ();
  const qtext = await page.evaluate(() => {
    const m = document.querySelectorAll("#root svg");
    return "";
  });
  if (st.retry) anyRetrySeen = true;
  if (st.retry && st.hasHint) easyRetrySeen = true;
  if (prefix === "live" && n === 0) await page.screenshot({ path: "/workspace/sim-shots/espanol-live-question.png" });
  // decide: first question right, second wrong, then always right
  const wantRight = n === 0 ? true : n === 1 ? false : true;
  const btns = optButtons();
  const cnt = await btns.count();
  let idxPick = wantRight ? 0 : 0;
  await btns.nth(idxPick).click();
  await page.waitForTimeout(250);
  let ok = (await page.getByText("Respuesta correcta:").count()) === 0;
  if (ok !== wantRight) {
    // reload strategy not possible; just record; if wanted right but wrong, the option was wrong, we can't undo.
  }
  if (n <= 1 && ok !== wantRight) {
    // try to find a correct option? can't after pick. record.
  }
  if (ok) didRight = didRight || true;
  const feedback = await page.getByText("CONTINUAR").count();
  trace.push(`#${n} [${st.label}${st.retry ? ' retry' : ''}${st.hasHint ? ' hint' : ''}] -> ${ok ? 'OK' : 'WRONG'} feedback=${feedback}`);
  if (!ok) didWrong = true;
  await page.getByText("CONTINUAR").click();
  await page.waitForTimeout(200);
  n++;
}
const end = (await page.getByText("¡Lección completada!").count()) > 0;
const endText = end ? (await page.innerText("body")).split(String.fromCharCode(10)).join(" | ").slice(0, 300) : "";
if (prefix === "live") await page.screenshot({ path: "/workspace/sim-shots/espanol-live-end.png" });
const stored = await page.evaluate(() => localStorage.getItem("esp5-progreso-v1"));
console.log(JSON.stringify({ log, trace, questions: n, end, endText, didWrong, easyRetrySeen, anyRetrySeen, stored, errors }, null, 1));
await browser.close();
