/* Assistente: a procura acha as fichas certas e as perguntas de "Conhecer a Igreja". */
import { describe, expect, it } from "vitest";
import { criarProcura } from "../src/assistente";
import { CONFIG_VERITAS } from "../src/assistente-veritas";

const { procurar } = criarProcura(CONFIG_VERITAS.indice);

describe("Assistente do Veritas", () => {
  it("acha fichas pela pergunta, pela passagem e pelo número do Catecismo", () => {
    expect(procurar("Purgatório está na Bíblia?")[0].titulo).toMatch(/purgatório/i);
    expect(procurar("Mt 16")[0].titulo).toMatch(/Mateus 16/);
    expect(procurar("CIC 1030")[0].titulo).toMatch(/purgatório/i);
  });
  it("acha as perguntas de Conhecer a Igreja e abre a ficha", () => {
    const r = procurar("O que é a Opus Dei?")[0];
    expect(r.titulo).toMatch(/Opus Dei/);
    expect(r.href).toMatch(/^#igreja\/\d+\/\d+$/);
  });
  it("todas as perguntas prontas têm resposta", () => {
    for (const c of CONFIG_VERITAS.chips) expect(procurar(c).length, c).toBeGreaterThan(0);
  });
  it("manda as perguntas de quem serve no altar para o Praesto Sum", () => {
    expect(CONFIG_VERITAS.especial!("", "sou coroinha qual a cor de hoje")?.achados?.[0].href).toMatch(/praesto-summ/);
  });
});
