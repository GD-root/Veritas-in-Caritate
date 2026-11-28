/* Peças pequenas que o motor do calendário do Praesto Sum usa. */
import type { Cor } from "./tipos";

export const CORES: Record<Cor, string> = {
  roxo: "Roxo",
  branco: "Branco",
  verde: "Verde",
  vermelho: "Vermelho",
  varia: "Cor do dia",
};

export function p2(n: number): string {
  return (n < 10 ? "0" : "") + n;
}
