/* O que o assistente do Veritas sabe: todas as fichas dos temas (com as referências da Bíblia, do Catecismo
   e da Tradição) e as perguntas de "Conhecer a Igreja". */
import type { Achado, ConfigAssistente, Resposta } from "./assistente";
import { CATEGORIAS } from "./conhecer";
import { TEMAS } from "./dados";
import { tituloFicha } from "./telas";
import { PRAESTO } from "./vistas";

function indice(): Achado[] {
  const a: Achado[] = [];
  TEMAS.forEach((tm, t) => tm.blocos.forEach((b, bi) => b.itens.forEach((d, i) => a.push({
    tipo: tm.nome + " · " + b.nome,
    titulo: tituloFicha(d),
    resumo: d.resposta,
    busca: [...d.biblia, ...d.catecismo, ...d.tradicao].map((r) => r.ref + " " + r.texto).join(" ") + " " + b.nome +
      (d.biblia.length ? " biblia" : "") + (d.catecismo.length ? " catecismo" : "") + (d.tradicao.length ? " tradicao" : ""),
    href: `#t/${t}/${bi}/${i}`,
  }))));
  CATEGORIAS.forEach((c, k) => c.itens.forEach((it, i) => a.push({
    tipo: "Conhecer a Igreja · " + c.nome,
    titulo: it.pergunta,
    resumo: it.resposta,
    busca: [it.entenda, it.origem, c.nome].join(" "),
    href: `#igreja/${k}/${i}`,
  })));
  return a;
}

/** Perguntas sobre servir na Missa e a liturgia do dia: o lugar certo é o Praesto Sum. */
function especial(_q: string, n: string): Resposta | null {
  if (!/\b(acolito|acolitos|coroinha|coroinhas|cerimoniario|turibulo|liturgia de hoje|cor de hoje|servir na missa|preparar o altar|missal)\b/.test(n)) return null;
  return {
    texto: "Isso é com o nosso app irmão, o Praesto Sum: a liturgia do dia, a preparação do altar e o Missal para quem serve na Santa Missa.",
    achados: [{ tipo: "App irmão", titulo: "Abrir o Praesto Sum", resumo: "Para acólitos, coroinhas e quem prepara a Santa Missa.", href: PRAESTO }],
  };
}

export const CONFIG_VERITAS: ConfigAssistente = {
  app: "Veritas in Caritate",
  /* Santo Agostinho: "Tolle, lege" (toma e lê) é a voz que ele ouviu na conversão (Confissões VIII, 12) */
  nome: "Tolle, lege",
  subtitulo: "Inquieto com alguma dúvida? Pergunte.",
  rosto: "agostinho-rosto.png",
  despedida: "Que bom que ajudei! Que Deus te abençoe. Como dizia Santo Agostinho: <i>“Fizestes-nos para Vós, Senhor, e inquieto está o nosso coração enquanto não repousa em Vós.”</i>",
  saudacao: "Salve Maria! <i>Tolle, lege</i>: toma e lê. Qual é a sua dúvida sobre a fé? Escreva ou toque numa das perguntas abaixo.",
  chips: ["Por que rezar a Maria?", "Purgatório está na Bíblia?", "Imagens são idolatria?", "Maria teve outros filhos?", "Por que fazemos o sinal da cruz?", "O que é a Opus Dei?"],
  temas: [...TEMAS.flatMap((t) => t.blocos.map((b) => b.nome)).slice(0, 6), "Gestos e sinais", "Comunidades"],
  indice,
  especial,
  buscaHref: (q) => "#buscar?q=" + encodeURIComponent(q),
};
