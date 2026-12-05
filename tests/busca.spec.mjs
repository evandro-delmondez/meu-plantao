import { test, expect } from "@playwright/test";
import { abrir } from "./util.mjs";

/* Banco de frases da busca do Início (1.69.0): como se fala no plantão → o que tem de vir em 1º lugar
   (ou entre os 3 primeiros). Nasceu das 19 frases da revisão de 2026-12-05. */
const PRIMEIRO = [
  ["ardência ao urinar", /ITU/],
  ["dor no peito", /Dor torácica/],
  ["J03", /Amigdalite/],
  ["n39", /ITU/],
  ["pressão alta", /Crise hipertensiva/],
  ["dor de garganta", /Amigdalite|Faringite/],
  ["dor de cabeça", /Cefaleia/],
  ["torção tornozelo", /Entorse/],
  ["desmaio", /Síncope/],
  ["virou o pé", /Entorse/],
  ["CURB", /CURB-65/],
  ["sangue no nariz", /Epistaxe/],
  ["intestino preso", /Constipação/],
  ["azia", /Dispepsia/],
  ["corte no dedo", /Sutura|laceração|Escoriação/i],
  ["bateu a cabeça", /TCE/],
  ["chumbinho", /organofosforado/],
  ["ansiedade", /Crise de ansiedade/],
  ["dipirona", /Dipirona/],
];
const TOP3 = [
  ["falta de ar", /Asma|DPOC|Tosse e dispneia|Insuficiência cardíaca/],
  ["queda de idoso", /TCE|Fratura|Politrauma|Rebaixamento/],
  ["vômito criança", /Vômitos|Diarreia/],
  ["gestante náusea", /gestação/],
  ["picada de abelha", /Picada|Anafilaxia/],
  ["dor de ouvido", /Otite/],
];

async function resultados(page, q) {
  return page.evaluate(async (t) => {
    const i = document.getElementById("gq"); i.value = t; i.dispatchEvent(new Event("input", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 50));
    return [...document.querySelectorAll("#gres [data-gi]")].map((b) => b.textContent.replace(/\s+/g, " ").trim());
  }, q);
}
// resultados vêm agrupados; a ordem dos grupos segue o melhor de cada um, então o 1º botão é o melhor resultado
test("Busca: frases do plantão trazem a conduta certa em 1º lugar", async ({ page }) => {
  const erros = await abrir(page);
  const falhas = [];
  for (const [q, re] of PRIMEIRO) { const r = await resultados(page, q); if (!r.length || !re.test(r[0])) falhas.push(`${q} → ${r.slice(0, 3).join(" | ") || "nada"}`); }
  expect(falhas).toEqual([]);
  expect(erros).toEqual([]);
});
test("Busca: frases mais abertas trazem a certa entre as 3 primeiras", async ({ page }) => {
  const erros = await abrir(page);
  const falhas = [];
  for (const [q, re] of TOP3) { const r = await resultados(page, q); if (!r.slice(0, 3).some((x) => re.test(x))) falhas.push(`${q} → ${r.slice(0, 3).join(" | ") || "nada"}`); }
  expect(falhas).toEqual([]);
  expect(erros).toEqual([]);
});
test("Busca: palavra que não existe não traz lixo, e sigla curta não acha pedaço de palavra", async ({ page }) => {
  await abrir(page);
  expect(await resultados(page, "xyzqw")).toEqual([]);
  const sca = await resultados(page, "SCA");
  expect(sca.length).toBeGreaterThan(0);
  expect(sca.some((x) => /Escabiose/.test(x))).toBe(false);
});
