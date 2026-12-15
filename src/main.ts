/* Veritas in Caritate: navegação entre as telas, o papel de parede de cada tema e os toques. */
import "./estilos.css";
import { ligarInstalar } from "./instalar";
import { montarAssistente } from "./assistente";
import { CONFIG_VERITAS } from "./assistente-veritas";
import { TEMAS } from "./dados";
import { janelaCatecismo, textoParaCopiar } from "./telas";
import { CATEGORIAS, categoriaConhecerHTML, conhecerHTML, itemConhecerHTML } from "./conhecer";
import { hoje, janelaLiturgia } from "./liturgia/janela";
import { deISO, ehISO, mais } from "./liturgia/datas";
import { FUNDO_TEMA, blocoHTML, botaoSalvar, buscaHTML, chave, fichaHTML, inicioHTML, resultadosHTML, salvasHTML, simbolo, zerarLidas, temaHTML, temasHTML, type Lidas } from "./vistas";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const app = $("app"), titulo = $("titulo"), subtitulo = $("subtitulo"), esq = $<HTMLAnchorElement>("esq");
const fundoEscuro = $<HTMLSourceElement>("fundo-escuro"), fundoClaro = $<HTMLImageElement>("fundo-claro"), medalhao = $<HTMLImageElement>("medalhao");
const modal = $("modal"), mcaixa = $("mcaixa"), mtit = $("mtit"), mcorpo = $("mcorpo"), mfechar = $("mfechar");
const dir = $<HTMLAnchorElement>("dir");
const ICONE_CHAVES = esq.innerHTML, ICONE_BUSCA = dir.innerHTML;
const ICONE_FECHAR = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
/* tela de onde se abriu a busca: o X volta para ela */
let antesDaBusca = "#";
const ICONE_VOLTAR = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';

/* Fichas lidas: guardadas só neste aparelho */
const CHAVE_LIDAS = "veritas-lidas";
function lerLidas(): Lidas {
  try { return new Set(JSON.parse(localStorage.getItem(CHAVE_LIDAS) || "[]") as string[]); } catch { return new Set(); }
}
const lidas = lerLidas();
function gravarLidas() {
  try { localStorage.setItem(CHAVE_LIDAS, JSON.stringify([...lidas])); } catch { /* sem espaço ou modo privado */ }
}
function marcarLida(k: string) {
  if (lidas.has(k)) return;
  lidas.add(k);
  gravarLidas();
}

/* Fichas salvas: também só neste aparelho */
const CHAVE_SALVAS = "veritas-salvas";
const salvas: Set<string> = (() => { try { return new Set(JSON.parse(localStorage.getItem(CHAVE_SALVAS) || "[]") as string[]); } catch { return new Set<string>(); } })();
function gravarSalvas() { try { localStorage.setItem(CHAVE_SALVAS, JSON.stringify([...salvas])); } catch { /* sem espaço ou modo privado */ } }

let buscaAtual = "";

function fundo(nome: string, simb = nome) {
  fundoEscuro.srcset = `fundos/${nome}-escuro.svg`;
  fundoClaro.src = `fundos/${nome}-claro.svg`;
  medalhao.src = `fundos/simbolos/${simb}.svg`;
}

function topo(t: string, sub: string, volta: string | null) {
  titulo.textContent = t;
  subtitulo.textContent = sub;
  esq.innerHTML = volta === null ? ICONE_CHAVES : ICONE_VOLTAR;
  esq.href = volta === null ? "#" : volta;
  esq.setAttribute("aria-label", volta === null ? "Início" : "Voltar");
}

function aba(nome: string) {
  document.querySelectorAll<HTMLAnchorElement>(".menu a").forEach((a) => {
    if (a.dataset.aba === nome) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}

/** Lê o endereço (#t/0/1/2, #temas, #buscar?q=...) e desenha a tela. */
function render() {
  const h = decodeURIComponent(location.hash.replace(/^#/, ""));
  const naBusca = h.startsWith("buscar");
  dir.innerHTML = naBusca ? ICONE_FECHAR : ICONE_BUSCA;
  dir.href = naBusca ? antesDaBusca : "#buscar";
  dir.setAttribute("aria-label", naBusca ? "Fechar a busca" : "Buscar");
  if (!naBusca) antesDaBusca = location.hash || "#";
  const m = h.match(/^t\/(\d+)(?:\/(\d+))?(?:\/(\d+))?$/);
  if (m && TEMAS[+m[1]] && (m[2] === undefined || TEMAS[+m[1]].blocos[+m[2]]) && (m[3] === undefined || TEMAS[+m[1]].blocos[+m[2]].itens[+m[3]])) {
    const t = +m[1], tm = TEMAS[t];
    fundo(FUNDO_TEMA[t] || "veritas", simbolo(t, m[2] === undefined ? undefined : +m[2]));
    aba("temas");
    if (m[3] !== undefined) {
      const b = +m[2], i = +m[3], bl = tm.blocos[b];
      marcarLida(chave(t, b, i));
      topo(bl.nome, `Ficha ${i + 1} de ${bl.itens.length}`, `#t/${t}/${b}`);
      app.innerHTML = fichaHTML(t, b, i, salvas.has(chave(t, b, i)));
    } else if (m[2] !== undefined) {
      const b = +m[2];
      topo(tm.blocos[b].nome, tm.nome, `#t/${t}`);
      app.innerHTML = blocoHTML(t, b, lidas);
    } else {
      topo(tm.nome, `${tm.blocos.length} ${tm.blocos.length === 1 ? "bloco" : "blocos"}`, "#temas");
      app.innerHTML = temaHTML(t, lidas);
    }
  } else if (/^igreja(\/\d+){0,2}$/.test(h) && igrejaValida(h)) {
    const [, k, i] = h.split("/").map(Number) as [unknown, number?, number?];
    aba("temas");
    const desenha = () => {
      if (i !== undefined && !Number.isNaN(i)) { const c = CATEGORIAS[k!]; topo(c.nome, `Pergunta ${i + 1} de ${c.itens.length}`, `#igreja/${k}`); app.innerHTML = itemConhecerHTML(k!, i); }
      else if (k !== undefined && !Number.isNaN(k)) { topo(CATEGORIAS[k].nome, "Conhecer a Igreja", "#igreja"); app.innerHTML = categoriaConhecerHTML(k); }
      else { topo("Conhecer a Igreja", "Diante do altar", "#temas"); app.innerHTML = conhecerHTML(); }
    };
    try { localStorage.setItem(CHAVE_IGREJA, "1"); } catch { /* modo privado */ }
    entrarNaIgreja(desenha);
  } else if (h === "temas") {
    fundo("veritas"); aba("temas"); topo("Os temas", "A estante do Veritas", "#");
    app.innerHTML = temasHTML(lidas, !igrejaVista());
  } else if (h === "salvas") {
    fundo("veritas"); aba("salvas"); topo("Salvas", "Suas fichas guardadas", "#");
    app.innerHTML = salvasHTML(salvas, lidas);
  } else if (h.startsWith("buscar")) {
    buscaAtual = new URLSearchParams(h.split("?")[1] || "").get("q") ?? buscaAtual;
    fundo("veritas"); aba(""); topo("Buscar", "Em todos os temas", antesDaBusca);
    app.innerHTML = buscaHTML(buscaAtual, lidas);
    if (!buscaAtual) $<HTMLInputElement>("q").focus(); /* aberta pela lupa: já pronta para digitar */
  } else {
    fundo("veritas"); aba("inicio"); topo("Veritas in Caritate", "A verdade na caridade", null);
    app.innerHTML = inicioHTML(lidas, diaDaLiturgia());
  }
}

/* "Conhecer a Igreja": a pessoa caminha pela nave até o altar (o fundo avança e dá lugar à vista do altar) */
const CHAVE_IGREJA = "veritas-igreja-visto";
const igrejaVista = () => { try { return localStorage.getItem(CHAVE_IGREJA) === "1"; } catch { return true; } };
function igrejaValida(h: string): boolean {
  const [, k, i] = h.split("/").map(Number);
  if (k === undefined || Number.isNaN(k)) return true;
  const c = CATEGORIAS[k]; if (!c) return false;
  return i === undefined || Number.isNaN(i) || !!c.itens[i];
}
const MOVIMENTO_REDUZIDO = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; } })();
let naIgreja = false;
function entrarNaIgreja(desenha: () => void) {
  const f = document.querySelector<HTMLElement>(".fundo")!;
  if (naIgreja || MOVIMENTO_REDUZIDO) { fundo("altar", "igreja"); desenha(); naIgreja = true; return; }
  naIgreja = true;
  f.classList.add("entrando"); app.classList.add("some");
  setTimeout(() => {
    fundo("altar", "igreja"); desenha();
    f.classList.remove("entrando"); f.classList.add("chegando"); app.classList.remove("some");
    setTimeout(() => f.classList.remove("chegando"), 800);
  }, 700);
}

window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#igreja")) naIgreja = false; render(); window.scrollTo(0, 0); });

/* Busca: no início leva para a tela de busca; na tela de busca a lista muda enquanto se digita */
app.addEventListener("submit", (e) => {
  const f = e.target as HTMLFormElement;
  e.preventDefault();
  const q = (f.querySelector("input") as HTMLInputElement).value;
  if (f.hasAttribute("data-ir-busca")) location.hash = "buscar?q=" + encodeURIComponent(q);
  else (f.querySelector("input") as HTMLInputElement).blur();
});
app.addEventListener("input", (e) => {
  const inp = e.target as HTMLInputElement;
  if (inp.id !== "q") return;
  buscaAtual = inp.value;
  $("resultados").innerHTML = resultadosHTML(buscaAtual, lidas);
});

/* Botão redondo de zerar as lidas (do bloco, do tema ou de tudo), com confirmação */
app.addEventListener("click", (e) => {
  const bt = (e.target as Element).closest<HTMLElement>("[data-zerar]");
  if (!bt) return;
  const alvo = bt.dataset.zerar!;
  const onde = alvo === "tudo" ? "de todos os temas" : alvo.includes("/") ? "deste bloco" : "deste tema";
  if (!confirm(`Zerar as fichas lidas ${onde}? As fichas salvas não mudam.`)) return;
  zerarLidas(lidas, alvo);
  gravarLidas();
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
});

/* Salvar ou tirar a ficha aberta das salvas */
app.addEventListener("click", (e) => {
  const bt = (e.target as Element).closest<HTMLElement>("[data-salvar]");
  const m = location.hash.match(/^#t\/(\d+)\/(\d+)\/(\d+)$/);
  if (!bt || !m) return;
  const k = chave(+m[1], +m[2], +m[3]);
  if (salvas.has(k)) salvas.delete(k); else salvas.add(k);
  gravarSalvas();
  const on = salvas.has(k);
  bt.innerHTML = botaoSalvar(on);
  bt.classList.toggle("salva", on);
  bt.setAttribute("aria-pressed", String(on));
});

/* Copiar referências da ficha aberta */
app.addEventListener("click", (e) => {
  const c = (e.target as Element).closest<HTMLElement>("[data-copiar]");
  if (!c) return;
  const m = location.hash.match(/^#t\/(\d+)\/(\d+)\/(\d+)$/);
  if (!m) return;
  const d = TEMAS[+m[1]].blocos[+m[2]].itens[+m[3]];
  const rotulo = c.innerHTML;
  const fim = (txt: string) => { c.textContent = txt; setTimeout(() => (c.innerHTML = rotulo), 1800); };
  try { navigator.clipboard.writeText(textoParaCopiar(d)).then(() => fim("Copiado"), () => fim("Não foi possível copiar")); } catch { fim("Não foi possível copiar"); }
});

/* Janela do Catecismo */
let voltar: HTMLElement | null = null;
const CORES = ["tema-mariana", "tema-liturgica", "tema-branca", "tema-roxa", "tema-vermelha"];
function fechar() { modal.hidden = true; voltar?.focus(); }
app.addEventListener("click", (e) => {
  const b = (e.target as Element).closest<HTMLElement>(".cicbtn");
  if (!b) return;
  const obj = app.querySelector(".objecao");
  const j = janelaCatecismo(b.dataset.ref!, CORES.find((t) => obj?.classList.contains(t)) || "");
  if (!j) return;
  mcaixa.className = j.cls; mtit.textContent = j.tit; mcorpo.innerHTML = j.corpo;
  voltar = b; modal.hidden = false; mfechar.focus();
});

/* Liturgia de hoje: a data do aparelho; para conferir outro dia, abra o app com ?data=AAAA-MM-DD */
function diaDaLiturgia(): Date {
  const q = new URLSearchParams(location.search).get("data") || "";
  return ehISO(q) ? deISO(q) : hoje();
}
/* a janela da liturgia, num dia qualquer (o calendário dentro dela troca o dia) */
function mostrarLiturgia(dt: Date) {
  const j = janelaLiturgia(dt, diaDaLiturgia());
  mcaixa.className = "mcaixa lit lit-" + j.cor;
  mtit.innerHTML = '<small class="ldata">' + j.data + "</small>";
  mtit.append(j.titulo);
  mcorpo.innerHTML = j.corpo;
}
let diaNaJanela = diaDaLiturgia();
app.addEventListener("click", (e) => {
  const b = (e.target as Element).closest<HTMLElement>("[data-liturgia]");
  if (!b) return;
  diaNaJanela = diaDaLiturgia();
  mostrarLiturgia(diaNaJanela);
  voltar = b; modal.hidden = false; mfechar.focus();
});
mcorpo.addEventListener("click", (e) => {
  const el = e.target as Element;
  const seta = el.closest<HTMLElement>("[data-lit-dia]");
  if (seta) { diaNaJanela = mais(diaNaJanela, Number(seta.dataset.litDia)); mostrarLiturgia(diaNaJanela); mcorpo.querySelector<HTMLElement>(`[data-lit-dia="${seta.dataset.litDia}"]`)?.focus(); return; }
  if (el.closest("[data-lit-hoje]")) { diaNaJanela = diaDaLiturgia(); mostrarLiturgia(diaNaJanela); mcorpo.querySelector<HTMLElement>("[data-lit-data]")?.focus(); }
});
mcorpo.addEventListener("change", (e) => {
  const inp = (e.target as Element).closest<HTMLInputElement>("[data-lit-data]");
  if (!inp || !ehISO(inp.value)) return;
  diaNaJanela = deISO(inp.value);
  mostrarLiturgia(diaNaJanela);
});
modal.addEventListener("click", (e) => { if (e.target === modal || (e.target as Element).closest("#mfechar")) fechar(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) fechar(); });

render();

/* Funcionamento sem internet */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    /* versão nova publicada: o service worker novo assume e a página recarrega uma vez, sozinha */
    const tinha = !!navigator.serviceWorker.controller;
    let recarregou = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (tinha && !recarregou) { recarregou = true; location.reload(); } });
    navigator.serviceWorker.register("sw.js").then((r) => r.update()).catch(() => {});
    /* apaga o cache da versão anterior (veritas-v1...), que guardava o index.html inteiro */
    if ("caches" in window) caches.keys().then((ks) => ks.filter((k) => /^veritas-v\d+$/.test(k)).forEach((k) => caches.delete(k))).catch(() => {});
  });
}

/* Balãozinho "Instalar o app" (só no navegador, nunca no app já instalado) */
/* Tolle, lege: chat guiado com Santo Agostinho, que responde com as fichas do app */
montarAssistente(CONFIG_VERITAS);

ligarInstalar("Veritas in Caritate");
