/* Liturgia de hoje: o dia, a cor e as referências das leituras, conferidos em datas do Lecionário da CNBB. */
import { describe, expect, it } from "vitest";
import tabela from "../src/liturgia/dados/leituras.json";
import { D, mais } from "../src/liturgia/datas";
import { cartaoLiturgiaHTML, comTratamento, janelaLiturgia } from "../src/liturgia/janela";
import { anoLiturgico } from "../src/liturgia/leituras";
import { inicioHTML, PRAESTO } from "../src/vistas";

const semTags = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("datas de teste", () => {
  it("28/11/2026: sábado da 34ª semana do Tempo Comum, verde, sábado de Maria", () => {
    const j = janelaLiturgia(D(2026, 11, 28));
    expect(j.titulo).toBe("Sábado da 34ª Semana do Tempo Comum");
    expect(j.cor).toBe("verde");
    const t = semTags(j.corpo);
    expect(t).toContain("Hoje a Igreja recorda Sábado dedicado à Virgem Maria");
    for (const r of ["Ap 22,1-7", "Sl 94(95)", "Lc 21,34-36"]) expect(t).toContain(r);
    expect(t).not.toContain("2ª leitura");
  });
  it("29/11/2026: 1º Domingo do Advento, roxo, Ano B", () => {
    const j = janelaLiturgia(D(2026, 11, 29));
    expect(j.titulo).toBe("1º Domingo do Advento");
    expect(j.cor).toBe("roxo");
    const t = semTags(j.corpo);
    expect(t).toContain("Roxo · Ano B");
    for (const r of ["Is 63,16b-17.19b; 64,2b-7", "Sl 79(80)", "1Cor 1,3-9", "Mc 13,33-37"]) expect(t).toContain(r);
  });
  it("08/12/2026: Imaculada Conceição, solenidade, em dourado", () => {
    const j = janelaLiturgia(D(2026, 12, 8));
    expect(j.titulo).toBe("Imaculada Conceição de Nossa Senhora");
    expect(j.cor).toBe("branco");
    const t = semTags(j.corpo);
    expect(t).toContain("Branco · Solenidade");
    expect(t).toContain("Hoje a Igreja celebra");
    for (const r of ["Gn 3,9-15.20", "Sl 97(98)", "Ef 1,3-6.11-12", "Lc 1,26-38"]) expect(t).toContain(r);
  });
  it("26/12/2026: Santo Estêvão, festa, em vinho", () => {
    const j = janelaLiturgia(D(2026, 12, 26));
    expect(j.titulo).toBe("Santo Estêvão, protomártir");
    expect(j.cor).toBe("vermelho");
    const t = semTags(j.corpo);
    expect(t).toContain("Vermelho · Festa");
    for (const r of ["At 6,8-10; 7,54-59", "Sl 30(31)", "Mt 10,17-22"]) expect(t).toContain(r);
    expect(t).not.toContain("2ª leitura");
  });
});

describe("janela", () => {
  it("todo dia de 28/11/2026 até a véspera das Cinzas de 2027 tem as leituras e o convite", () => {
    for (let i = 0; i < 74; i++) {
      const d = mais(D(2026, 11, 28), i);
      const t = semTags(janelaLiturgia(d).corpo);
      expect(t, d.toISOString()).toContain("1ª leitura");
      expect(t, d.toISOString()).toContain("Evangelho");
      expect(t).toContain("Tome a sua Bíblia e medite as leituras que a Igreja propõe para hoje.");
    }
  });
  it("Tempo Comum de 2027: domingo do Ano B, dia de semana do Ano I e memória com leituras próprias", () => {
    const dom = semTags(janelaLiturgia(D(2027, 1, 24)).corpo);
    for (const r of ["Verde · Ano B", "Jn 3,1-5.10", "Sl 24(25)", "1Cor 7,29-31", "Mc 1,14-20"]) expect(dom).toContain(r);
    const seg = semTags(janelaLiturgia(D(2027, 1, 11)).corpo);
    for (const r of ["Verde · Ano I", "Hb 1,1-6", "Sl 96(97)", "Mc 1,14-20"]) expect(seg).toContain(r);
    const tt = semTags(janelaLiturgia(D(2027, 1, 26)).corpo);
    for (const r of ["Santos Timóteo e Tito", "2Tm 1,1-8 ou Tt 1,1-5", "Lc 10,1-9"]) expect(tt).toContain(r);
    expect(janelaLiturgia(D(2027, 1, 25)).titulo).toBe("Conversão de São Paulo");
    expect(semTags(janelaLiturgia(D(2027, 2, 2)).corpo)).toContain("Branco · Festa");
  });
  it("a janela traz o calendário com a data do dia, as setas e, fora de hoje, o botão de voltar", () => {
    const hojeTeste = D(2026, 11, 28);
    const h = janelaLiturgia(D(2026, 12, 8), hojeTeste).corpo;
    expect(h).toContain('type="date" data-lit-data value="2026-12-08"');
    expect(h).toContain('data-lit-dia="-1"');
    expect(h).toContain('data-lit-dia="1"');
    expect(h).toContain("Voltar para hoje");
    expect(janelaLiturgia(hojeTeste, hojeTeste).corpo).not.toContain("Voltar para hoje");
    expect(semTags(h)).toContain("Neste dia a Igreja celebra");
    expect(semTags(h)).toContain("propõe para este dia.");
  });
  it("um dia que a tabela ainda não tem mostra o aviso, sem inventar leituras", () => {
    const t = semTags(janelaLiturgia(D(2027, 7, 14)).corpo);
    expect(t).toContain("ainda não estão no app");
    expect(t).not.toContain("1ª leitura");
  });
  it("só domingos e solenidades trazem a 2ª leitura na tabela", () => {
    const T = tabela as unknown as Record<string, Record<string, Record<string, unknown>>>;
    for (const parte of ["semana", "santos"]) for (const [k, e] of Object.entries(T[parte])) {
      const dias = "l1" in e ? [e] : Object.values(e);
      for (const x of dias as Record<string, unknown>[]) if (x.l2) expect(k === "12-08" || /^(03-19|03-25|06-24|06-29|08-15|10-12|11-01|11-02)$/.test(k), k).toBe(true);
    }
  });
  it("ano do ciclo: B e I a partir do Advento de 2026", () => {
    expect(anoLiturgico(D(2026, 11, 28))).toEqual({ ciclo: "A", par: "II" });
    expect(anoLiturgico(D(2026, 11, 29))).toEqual({ ciclo: "B", par: "I" });
    expect(anoLiturgico(D(2027, 11, 28))).toEqual({ ciclo: "C", par: "II" });
  });
  it("nome dos santos com o tratamento", () => {
    expect(comTratamento("André, apóstolo")).toBe("Santo André, apóstolo");
    expect(comTratamento("Inocentes, mártires")).toBe("Santos Inocentes, mártires");
    expect(comTratamento("Luzia, virgem e mártir")).toBe("Santa Luzia, virgem e mártir");
    expect(comTratamento("Francisco Xavier, presbítero")).toBe("São Francisco Xavier, presbítero");
    expect(comTratamento("Nossa Senhora de Guadalupe, Padroeira da América")).toBe("Nossa Senhora de Guadalupe, Padroeira da América");
  });
});

describe("início", () => {
  it("o cartão da liturgia vem antes do painel de busca, com o nome do dia e a cor", () => {
    const h = inicioHTML(new Set(), D(2026, 11, 29));
    expect(h.indexOf("Liturgia de hoje")).toBeGreaterThan(-1);
    expect(h.indexOf("Liturgia de hoje")).toBeLessThan(h.indexOf("O que perguntaram a você hoje?"));
    expect(cartaoLiturgiaHTML(D(2026, 11, 29))).toContain("lit-roxo");
    expect(cartaoLiturgiaHTML(D(2026, 11, 29))).toContain("1º Domingo do Advento");
  });
  it("São Carlo Acutis: medalhão e a frase dele no fim do início", () => {
    const h = inicioHTML(new Set(), D(2026, 11, 29));
    expect(h).toContain('src="carlo-acutis.png" alt="São Carlo Acutis"');
    expect(h).toContain("Estar sempre unido a Jesus, este é o meu projeto de vida.");
    expect(h.indexOf("Estar sempre unido")).toBeGreaterThan(h.indexOf("Vai servir na Santa Missa hoje?"));
  });
  it("o atalho do Praesto Sum convida quem vai servir na Missa", () => {
    const h = inicioHTML(new Set(), D(2026, 11, 29));
    expect(h).toContain("Vai servir na Santa Missa hoje?");
    expect(h).toContain("Abrir o Praesto Sum");
    expect(h).toContain(`href="${PRAESTO}"`);
    expect(PRAESTO).toBe("https://gd-root.github.io/praesto-summ/");
  });
});
