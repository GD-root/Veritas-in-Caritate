/* "Liturgia de hoje": o cartão do início e a janela com o dia, a cor e as referências das leituras.
   Funções puras (recebem a data e devolvem o HTML), para dar para testar. */
import { esc } from "../util";
import { D, ORD, dataLonga, igual, isoDe } from "./datas";
import { diaLiturgico, type DiaLiturgico } from "./dia";
import { anoLiturgico, leiturasDoDia } from "./leituras";
import type { SantoDoDia } from "./santos";

/** Cores mostradas no app: o branco aparece dourado e o vermelho, vinho (claro/escuro no CSS). */
export type CorLit = "verde" | "roxo" | "branco" | "vermelho" | "rosa";
const NOME_COR: Record<CorLit, string> = { verde: "Verde", roxo: "Roxo", branco: "Branco", vermelho: "Vermelho", rosa: "Rosa" };

/** Hoje no aparelho, como data do calendário (meia-noite UTC, como o motor do calendário usa). */
export function hoje(agora = new Date()): Date {
  return D(agora.getFullYear(), agora.getMonth() + 1, agora.getDate());
}

/** Nome do santo com o tratamento: "Santo Estêvão, protomártir", "Santos Inocentes, mártires", "São Francisco Xavier, presbítero". */
export function comTratamento(nome: string): string {
  if (/^(S[ãa]o|Santo|Santa|Santos|Santas|Nossa|Imaculad|Bem-aventurad|Jesus|Todos|Fiéis|Dedicação|Anunciação|Apresentação|Sagrad|Santíssim|Conversão|Cátedra|Natividade|Martírio|Exaltação|Transfiguração|Assunção|Visitação|Degolação|Dedicação)/.test(nome)) return nome;
  const [quem, oque = ""] = nome.split(/, (.+)/);
  if (/^(mártires|bispos|presbíteros|apóstolos|religiosos|virgens)\b/.test(oque) || / e (?![a-z])/.test(quem)) return "Santos " + nome;
  const prenome = quem.split(" ")[0];
  if (/virgem|religiosa|viúva|rainha|abadessa/.test(oque) || /a$/.test(prenome)) return "Santa " + nome;
  if (/^Tomás de Aquino/.test(quem) || /^[AEIOUÁÉÍÓÚÂÊÔH]/.test(prenome)) return "Santo " + nome;
  return "São " + nome;
}

const nomeSanto = (s: SantoDoDia) => comTratamento(s.nome);

/** Nome do dia como se fala: "1º Domingo do Advento", "Sábado da 34ª Semana do Tempo Comum". */
export function nomeDoDia(r: DiaLiturgico): string {
  if (r.modo === "s" && r.santo) return nomeSanto(r.santo);
  let n = r.tempo.nome;
  const k = ORD.indexOf(n.split(" ")[0]);
  if (k > 0 && / Domingo /.test(n)) n = k + "º" + n.slice(ORD[k].length);
  return n.replace(/ semana /, " Semana ");
}

function corDoDia(r: DiaLiturgico): CorLit {
  const t = r.tempo;
  if (!r.santo && t.domingo && t.semana === 3 && t.tempo === "adv") return "rosa";
  if (!r.santo && t.domingo && t.semana === 4 && t.tempo === "qua") return "rosa";
  const c = r.cor[0];
  return c === "varia" ? "branco" : c;
}

/** O que vem depois da cor na etiqueta: "Ano B", "Solenidade", "Festa", "Memória", "Ano II"... */
function grauDoDia(dt: Date, r: DiaLiturgico): string {
  if (r.modo === "m") return "Memória";
  if (r.grau === "Solenidade" || r.grau === "Festa") return r.grau;
  const { ciclo, par } = anoLiturgico(dt);
  if (r.tempo.domingo) return "Ano " + ciclo;
  if (r.tempo.oitava) return r.tempo.tempo === "pas" ? "Oitava da Páscoa" : "Oitava do Natal";
  if (r.tempo.tempo === "tc") return "Ano " + par;
  return "Dia de semana";
}

const TEMPOS: Record<string, string> = { adv: "Tempo do Advento", nat: "Tempo do Natal", qua: "Tempo da Quaresma", tri: "Tríduo Pascal", pas: "Tempo Pascal", tc: "Tempo Comum" };

/** A caixa em destaque: o que a Igreja celebra (solenidade, festa, memória obrigatória), o que recorda (memória facultativa, sábado de Maria) ou o tempo. */
function destaque(dt: Date, r: DiaLiturgico): [string, string] {
  const t = r.tempo;
  if ((r.modo === "s" || r.modo === "m") && r.santo) return ["Hoje a Igreja celebra", nomeSanto(r.santo)];
  if (t.solenidade || t.festa) return ["Hoje a Igreja celebra", nomeDoDia(r)];
  const recorda = r.modo === "o" ? r.outros.filter((x) => x.grau === "O").map(nomeSanto) : [];
  if (dt.getUTCDay() === 6 && t.tempo === "tc" && t.precedencia === 13) recorda.push("Sábado dedicado à Virgem Maria");
  if (recorda.length) return ["Hoje a Igreja recorda", recorda.join(" · ")];
  return ["Tempo litúrgico", TEMPOS[t.tempo]];
}

export interface JanelaLiturgia {
  cor: CorLit;
  data: string;
  titulo: string;
  corpo: string;
}

const SETA = (d: string) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const CALENDARIO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';

/** O calendário da janela: dia anterior, escolher a data, dia seguinte e (fora de hoje) voltar para hoje. */
export function escolherDataHTML(dt: Date, hojeDt: Date): string {
  return '<div class="lnav">' +
    `<button type="button" class="lseta" data-lit-dia="-1" aria-label="Dia anterior">${SETA("M15 6l-6 6 6 6")}</button>` +
    `<label class="lcal" title="Escolher outra data">${CALENDARIO}<span class="vh">Escolher a data da liturgia</span>` +
    `<input type="date" data-lit-data value="${isoDe(dt)}" min="2000-01-01" max="2099-12-31"></label>` +
    `<button type="button" class="lseta" data-lit-dia="1" aria-label="Dia seguinte">${SETA("M9 6l6 6-6 6")}</button></div>` +
    (igual(dt, hojeDt) ? "" : '<button type="button" class="lhoje" data-lit-hoje>Voltar para hoje</button>');
}

/** Tudo o que a janela "Liturgia de hoje" mostra. hojeDt: o dia de hoje no aparelho (para o botão "Voltar para hoje"). */
export function janelaLiturgia(dt: Date, hojeDt: Date = dt): JanelaLiturgia {
  const r = diaLiturgico(dt);
  const cor = corDoDia(r);
  const ehHoje = igual(dt, hojeDt);
  const [rot0, txt] = destaque(dt, r);
  /* em outro dia escolhido no calendário, "Hoje a Igreja..." vira "Neste dia a Igreja..." */
  const rot = ehHoje ? rot0 : rot0.replace(/^Hoje /, "Neste dia ");
  const lt = leiturasDoDia(dt, r);
  const linha = (n: string, ref?: string) => (ref ? `<li><span>${n}</span><b>${esc(ref)}</b></li>` : "");
  const leituras = lt
    ? '<ul class="lleituras">' + linha("1ª leitura", lt.l1) + linha(/^Sl /.test(lt.sl) ? "Salmo" : "Cântico", lt.sl) +
      ((r.tempo.domingo || r.grau === "Solenidade") ? linha("2ª leitura", lt.l2) : "") + linha("Evangelho", lt.ev) + "</ul>" +
      (lt.nota ? `<p class="lnota">${esc(lt.nota)}</p>` : "")
    : '<p class="lnota">As referências das leituras deste dia ainda não estão no app. Confira no Diretório da Liturgia ou no folheto da sua paróquia.</p>';
  return {
    cor,
    data: dataLonga(dt),
    titulo: nomeDoDia(r),
    corpo:
      escolherDataHTML(dt, hojeDt) +
      `<p class="ltag"><i aria-hidden="true"></i>${NOME_COR[cor]} · ${esc(grauDoDia(dt, r))}</p>` +
      `<div class="ldestaque"><small>${esc(rot)}</small><b>${esc(txt)}</b></div>` +
      leituras +
      `<p class="lconvite">Tome a sua Bíblia e medite as leituras que a Igreja propõe para ${ehHoje ? "hoje" : "este dia"}.</p>`,
  };
}

/** O cartão do início, no formato do atalho para o Praesto Sum. */
export function cartaoLiturgiaHTML(dt: Date): string {
  const r = diaLiturgico(dt);
  const nome = r.modo === "m" && r.santo ? nomeSanto(r.santo) : nomeDoDia(r);
  return `<button type="button" class="ponte liturgia lit-${corDoDia(r)}" data-liturgia aria-label="Liturgia de hoje: ${esc(nome)}. Ver as leituras">` +
    '<span class="lic" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z"/><path d="M12 6.5v13"/><path d="M7.5 9.5h2M7.5 12h2M14.5 9.5h2M14.5 12h2"/></svg></span>' +
    `<span class="txt"><b>Liturgia de hoje</b><small>${esc(nome)}</small></span>` +
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>';
}
