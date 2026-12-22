import assert from "node:assert/strict";
import { chromium, webkit } from "playwright-core";

const origin = "http://127.0.0.1:3128";
const engine = process.env.BROWSER || "chromium";
const browser = await { chromium, webkit }[engine].launch();
try {
  const page = await browser.newPage({
    locale:"pt-BR", viewport:{width:360,height:740}, reducedMotion:"reduce"
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const button = name => page.getByRole("button",{name,exact:true});
  const click = name => button(name).click();
  await page.goto(origin);
  await button("Baixar").waitFor();
  const manifest = await page.locator('link[rel="manifest"]').getAttribute("href");
  const response = await page.request.get(new URL(manifest,origin).href);
  assert.match(response.headers()["content-type"],/manifest\+json/);
  const data = await response.json();
  assert.equal(data.display,"standalone");
  assert.equal(data.start_url,"/");
  assert.equal(data.name,"Órbita");
  for(const size of [192,512]){
    const icon = data.icons.find(i => i.sizes === size+"x"+size);
    const png = await (await page.request.get(origin+icon.src)).body();
    assert.equal(png.readUInt32BE(16),size);
    assert.equal(png.readUInt32BE(20),size);
  }
  async function inspect(name) {
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
    if (process.env.PREVIEW) await page.screenshot({path:process.env.PREVIEW+name+".png",fullPage:true});
  }
  await inspect("menu");
  await click("Baixar");
  await page.getByText(/Pronto para jogar offline/).waitFor();
  await click("iPhone / iPad");
  await page.getByText(/Safari/).waitFor();
  await inspect("ios");
  await click("Android");
  await page.getByText(/Chrome, toque/).waitFor();
  assert.equal(await button("Instalar Órbita").count(),0);
  await page.evaluate(()=>{
    const offer = new Event("beforeinstallprompt",{cancelable:true});
    offer.prompt = async () => {window.requested = true};
    offer.userChoice = Promise.resolve({outcome:"dismissed"});
    window.dispatchEvent(offer);
  });
  await inspect("android");
  await click("Instalar Órbita");
  assert(await page.evaluate(()=>window.requested));
  await page.getByText(/Instalação não concluída/).waitFor();
  await click("Voltar ao menu");
  await click("Configurações");
  await page.getByRole("combobox").selectOption("en");
  await click("Back to Menu");
  await click("Download");
  await page.getByText(/progressive web app/i).waitFor();
  await page.evaluate(()=>window.dispatchEvent(new Event("appinstalled")));
  await page.getByText(/Órbita installed/).waitFor();
  await click("Back to Menu");
  assert.equal(await button("Download").count(),0);
  console.log(engine,"manifest, icons, guide, prompt, cancel, installed OK");
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await page.context().setOffline(true);
  await page.reload({waitUntil:"domcontentloaded"});
  await click("Play");
  await click("Pause");
  await click("Resume");
  await button("Pause").waitFor();
  assert.deepEqual(errors,[]);
  console.log(engine,"offline reload, saved language, play, pause, resume OK");
} finally {
  await browser.close();
}
