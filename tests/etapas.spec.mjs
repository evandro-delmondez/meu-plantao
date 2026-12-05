import { test, expect } from "@playwright/test";
import { abrir, aba, semRolagemLateral } from "./util.mjs";

/* Atendimento enxuto (1.68.0): no celular, uma etapa aberta por vez; as outras viram uma linha com o resumo.
   No computador, tudo continua aberto. O texto que vai para o MV não muda. */

async function atendimento(page, etapas = null) {
  const erros = await abrir(page, undefined, { etapas });
  await aba(page, "prescricoes");
  await page.evaluate(() => document.querySelector('#list .item[data-id="lombalgia"]').click());
  await page.evaluate(() => document.querySelector("#atdIr").click());
  await expect(page.locator("#atCorpo .atsec[data-etapa]").first()).toBeVisible();
  return erros;
}

test("Etapas: no celular só uma fica aberta, com resumo nas outras e altura curta", async ({ page }, info) => {
  test.skip(info.project.name !== "celular", "só no celular");
  const erros = await atendimento(page);
  // começa na HDA; as outras fechadas
  await expect(page.locator('#atCorpo [data-etapa="1"]')).not.toHaveClass(/atfechada/);
  await expect(page.locator('#atCorpo [data-etapa="2"]')).toHaveClass(/atfechada/);
  await expect(page.locator('#atCorpo [data-etapa="2"] .atbody')).toBeHidden();
  await page.locator('#atCorpo [data-atd="hma"]').fill("dor lombar há 3 dias após pegar peso, nega febre");
  // abre o exame pela barra: a HDA fecha e mostra o resumo do que foi escrito
  await page.click('#atEtapas [data-atir="2"]');
  await expect(page.locator('#atCorpo [data-etapa="2"] .atbody')).toBeVisible();
  await expect(page.locator('#atCorpo [data-etapa="1"] .atresumo')).toContainText("dor lombar");
  await expect(page.locator('#atEtapas [data-atir="2"]')).toHaveAttribute("aria-current", "");
  // tocar na linha fechada também abre
  await page.click('#atCorpo [data-etapa="1"] .sec-h');
  await expect(page.locator('#atCorpo [data-etapa="1"] .atbody')).toBeVisible();
  await expect(page.locator('#atCorpo [data-etapa="2"]')).toHaveClass(/atfechada/);
  // o Atendimento cabe em poucas telas (antes: mais de 14)
  const telas = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  expect(telas).toBeLessThan(7);
  expect(await semRolagemLateral(page)).toBe(true);
  // o relógio não fica esmagado e os botões de etapa têm altura de dedo
  const alt = await page.evaluate(() => [...document.querySelectorAll("#atEtapas [data-atir]")].filter((b) => !b.hidden).map((b) => b.getBoundingClientRect().height));
  expect(Math.min(...alt)).toBeGreaterThanOrEqual(40);
  // "Ver todas" abre tudo e fica lembrado no aparelho
  await page.click("#atTodas");
  await expect(page.locator("#atCorpo .atfechada")).toHaveCount(0);
  await page.reload();
  await aba(page, "evolucao");
  await expect(page.locator("#atCorpo .atfechada")).toHaveCount(0);
  expect(erros).toEqual([]);
});

test("Etapas: a faixa Próximo fica colada na barra de baixo e copia mesmo com a etapa fechada", async ({ page, context }, info) => {
  test.skip(info.project.name !== "celular", "só no celular");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const erros = await atendimento(page);
  await page.locator('#atCorpo [data-atd="hma"]').fill("dor lombar há 3 dias");
  await page.click('#atEtapas [data-atir="2"]');
  const pos = await page.evaluate(() => { const b = document.querySelector("#atProx").getBoundingClientRect(), n = document.querySelector(".secnav").getBoundingClientRect(); return { fundo: Math.round(b.bottom), nav: Math.round(n.top), larg: Math.round(b.width), tela: innerWidth }; });
  expect(Math.abs(pos.fundo - pos.nav)).toBeLessThanOrEqual(1);
  expect(pos.larg).toBe(pos.tela);
  await page.click("#atProx");
  await expect(page.locator("#toast")).toContainText("Copiado");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("dor lombar");
  expect(erros).toEqual([]);
});

test("Etapas: no computador continua tudo aberto", async ({ page }, info) => {
  test.skip(info.project.name !== "computador", "só no computador");
  const erros = await atendimento(page);
  await expect(page.locator("#atCorpo .atfechada")).toHaveCount(0);
  await expect(page.locator("#atTodas")).toBeHidden();
  expect(erros).toEqual([]);
});

test("Listas: no celular condutas e fichas abrem por categoria, recolhidas", async ({ page }, info) => {
  test.skip(info.project.name !== "celular", "só no celular");
  const erros = await abrir(page, undefined, { etapas: null });
  await aba(page, "prescricoes");
  await expect(page.locator("#list details.catgrp").first()).toBeVisible();
  await expect(page.locator('#list .item[data-id="lombalgia"]')).toBeHidden();
  const telas = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  expect(telas).toBeLessThan(4);
  // abre a categoria e escolhe a conduta; a categoria continua aberta ao voltar
  const grp = page.locator("#list details.catgrp", { has: page.locator('[data-id="lombalgia"]') });
  await grp.locator("summary").click();
  await page.click('#list .item[data-id="lombalgia"]');
  // a busca ignora as categorias e mostra tudo o que achou
  await page.evaluate(() => document.querySelector("#tab-prescricoes").classList.remove("show-detail"));
  await page.fill("#q", "amigdalite");
  await expect(page.locator("#list details.catgrp")).toHaveCount(0);
  await expect(page.locator("#list .item").first()).toBeVisible();
  // fichas
  await aba(page, "medicacoes");
  await expect(page.locator("#mlist details.catgrp").first()).toBeVisible();
  expect(await semRolagemLateral(page)).toBe(true);
  expect(erros).toEqual([]);
});
