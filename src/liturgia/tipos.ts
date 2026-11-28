/* Tipos do calendário litúrgico (os mesmos do Praesto Sum, de onde veio o motor do calendário). */
export type Cor = "roxo" | "branco" | "verde" | "vermelho" | "varia";

export interface Celebracao {
  nome: string;
  /** mês e dia; ausentes nas celebrações de data móvel */
  mes?: number;
  dia?: number;
  pagina: number;
  /** a data por extenso, como aparece na lista */
  data: string;
}

export interface TabelasCalendario {
  /** semana -> páginas de domingo a sábado */
  advento: Record<string, number[]>;
  quaresma: Record<string, number[]>;
  pascoa: Record<string, number[]>;
  /** datas "mês-dia" de cada grau */
  graus: { solenidades: string[]; festas: string[]; memorias: string[] };
  festasDoSenhor: number[];
  prefacioProprio: Record<string, string>;
  semprebranco: number[];
}
