/* Que leituras a Igreja propõe para um dia: procura as referências na tabela do Lecionário (dados/leituras.json).
   Só as referências: o texto fica na Bíblia de cada um. */
import tabela from "./dados/leituras.json";
import { advento1 } from "./datas";
import type { DiaLiturgico } from "./dia";

export interface Leituras {
  l1: string;
  sl: string;
  l2?: string;
  ev: string;
  nota?: string;
}
/** Um dia da tabela: as leituras, ou as leituras por ano (A, B, C, I, II; "*" para os outros anos). */
type Entrada = Leituras | Record<string, Leituras>;

interface Tabela {
  domingos: Record<string, Entrada>;
  festas: Record<string, Entrada>;
  semana: Record<string, Entrada>;
  santos: Record<string, Entrada>;
}
const T = tabela as unknown as Tabela;

const dd = (n: number) => (n < 10 ? "0" : "") + n;

/** Ano do ciclo dominical (A, B ou C) e do ciclo dos dias de semana (I ou II). O ano litúrgico começa no 1º Domingo do Advento. */
export function anoLiturgico(dt: Date): { ciclo: "A" | "B" | "C"; par: "I" | "II" } {
  const y = dt.getUTCFullYear();
  const fim = dt >= advento1(y) ? y + 1 : y;
  return { ciclo: (["A", "B", "C"] as const)[(fim + 2) % 3], par: fim % 2 ? "I" : "II" };
}

/** Solenidades que mudam de dia: a chave fica na data própria (página do Missal → mês-dia). */
const DATA_PROPRIA: Record<number, string> = { 688: "03-19", 692: "03-25", 871: "12-08", 738: "06-29", 778: "08-15", 841: "11-01" };

/** Onde procurar as leituras de um dia na tabela: [parte, chave]. */
export function chaveLeituras(dt: Date, r: DiaLiturgico): [keyof Tabela, string] {
  const m = dt.getUTCMonth() + 1, d = dt.getUTCDate(), w = dt.getUTCDay();
  if (r.modo === "s" && r.santo) return ["santos", DATA_PROPRIA[r.santo.pagina] || dd(m) + "-" + dd(d)];
  const t = r.tempo;
  if (t.chave && t.chave !== "ramos" && (t.solenidade || t.festa)) return ["festas", t.chave];
  if (t.domingo) return ["domingos", t.chave === "ramos" ? "ramos" : t.tempo + t.semana];
  if (t.chave) return ["semana", t.chave];
  if (t.tempo === "adv" && t.fimDoAdvento) return ["semana", dd(m) + "-" + dd(d)];
  if (t.tempo === "nat") return ["semana", t.depoisEpifania ? "epi-" + w : dd(m) + "-" + dd(d)];
  if (t.tempo === "qua" && !t.semana) return ["semana", "cinzas-" + w];
  if (t.tempo === "pas" && t.oitava) return ["semana", "pas1-" + w];
  return ["semana", t.tempo + t.semana + "-" + w];
}

/** As leituras do dia, ou null quando a tabela ainda não tem esse dia. */
export function leiturasDoDia(dt: Date, r: DiaLiturgico): Leituras | null {
  const [parte, chave] = chaveLeituras(dt, r);
  /* memória obrigatória com leituras próprias (ex.: São Timóteo e São Tito); as outras usam as do dia */
  const md = dd(dt.getUTCMonth() + 1) + "-" + dd(dt.getUTCDate());
  const e = (r.modo === "m" && T.santos[md]) || T[parte][chave];
  if (!e) return null;
  if ("l1" in e) return e as Leituras;
  const { ciclo, par } = anoLiturgico(dt);
  const x = e as Record<string, Leituras>;
  return x[ciclo] || x[par] || x["*"] || null;
}
