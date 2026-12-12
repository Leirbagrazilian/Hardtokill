// Frases motivacionais originais (inspiradas no espírito militar, de ultramaratona e de
// "mente calejada"; não são citações atribuídas a pessoas reais). Uma por dia, estável.
import { diasEntre } from '../dominio/datas';

export const NOME = 'Gabriel';

export const FRASES = [
  'Ninguém vem te salvar. Levanta e vai.',
  'Mais foco, menos ansiedade.',
  'Duro de matar não é quem nunca cai. É quem sempre levanta.',
  'O corpo cansa antes de a mente desistir. Treine a mente.',
  'Disciplina é cumprir o planejado sem esperar vontade.',
  'Quilômetro a quilômetro. Questão a questão.',
  'Rumo à aprovação: um bloco de cada vez.',
  'Sofra no treino para não sofrer na prova.',
  'A farda se conquista num dia comum como hoje.',
  'Cabeça fria, pernas em brasa.',
  'Cada missão cumprida é um tijolo da sua aprovação.',
  'Você está mais perto do que a ansiedade diz.',
  'Termine o que começou.',
  'Mente calejada, corpo pronto.',
  'Quando der vontade de parar, você está só em 40%.',
  'Constância vence talento que não aparece.',
  'Ultramaratona se corre um passo de cada vez. Aprovação também.',
  'Sem desculpa. Sem atalho. Sem negociar com a preguiça.',
  'O desconforto de hoje é a força de amanhã.',
  'Respira, alinha e executa.'
] as const;

/** Frase do dia (mesma o dia inteiro, muda à meia-noite). */
export function fraseDoDia(hoje: string, deslocamento = 0): string {
  const n = diasEntre('2026-01-01', hoje) + deslocamento;
  return FRASES[((n % FRASES.length) + FRASES.length) % FRASES.length]!;
}

export function saudacao(hora: number): string {
  if (hora < 5) return 'Vigília';
  if (hora < 12) return 'Avante';
  if (hora < 18) return 'Firme';
  return 'Até o fim';
}
