// Validação dos resultados digitados e alertas de valores fora do comum (A5).
import type { AtividadePlanejada, Resultado } from './tipos';

export interface Avaliacao { erros: string[]; alertas: string[] }

export function avaliarResultado(r: Resultado, plan: AtividadePlanejada | null, liquidoSeg: number): Avaliacao {
  const erros: string[] = [];
  const alertas: string[] = [];
  const p = plan?.previsto;

  switch (r.tipo) {
    case 'corrida': {
      if (!(r.distanciaKm > 0)) erros.push('Informe a distância percorrida.');
      if (!(r.tempoSeg > 0)) erros.push('Informe o tempo da corrida.');
      if (r.distanciaKm > 0 && r.tempoSeg > 0) {
        const ritmoSeg = r.tempoSeg / r.distanciaKm;
        if (ritmoSeg < 150) alertas.push('Ritmo abaixo de 2:30/km. Confira distância e tempo.');
        if (ritmoSeg > 900) alertas.push('Ritmo acima de 15:00/km. Confira distância e tempo.');
      }
      if (p?.tipo === 'corrida' && p.distanciaKm && r.distanciaKm > 0) {
        if (r.distanciaKm > p.distanciaKm * 1.5) alertas.push(`Distância bem acima do planejado (${p.distanciaKm} km).`);
        if (r.distanciaKm < p.distanciaKm * 0.5) alertas.push(`Distância bem abaixo do planejado (${p.distanciaKm} km).`);
      }
      break;
    }
    case 'estudo': {
      if (!Number.isInteger(r.questoes) || r.questoes < 0) erros.push('Quantidade de questões inválida.');
      if (!Number.isInteger(r.acertos) || r.acertos < 0) erros.push('Quantidade de acertos inválida.');
      if (r.acertos > r.questoes) erros.push('Acertos não podem passar do total de questões.');
      if (r.questoes > 0 && liquidoSeg > 0 && r.questoes / (liquidoSeg / 60) > 4) alertas.push('Mais de 4 questões por minuto. Confira o total.');
      break;
    }
    case 'musculacao':
    case 'pliometria':
    case 'mobilidade': {
      const feitos = r.exercicios.flatMap((e) => e.series).filter((s) => (s.repeticoes ?? 0) > 0 || (s.segundos ?? 0) > 0);
      if (r.tipo !== 'mobilidade' && feitos.length === 0) erros.push('Registre ao menos uma série realizada.');
      if (p && (p.tipo === 'musculacao' || p.tipo === 'pliometria')) {
        r.exercicios.forEach((ex, i) => {
          const pe = p.exercicios[i];
          if (!pe) return;
          const maxPlan = Math.max(0, ...pe.series.map((s) => s.cargaKg ?? 0));
          const maxFeito = Math.max(0, ...ex.series.map((s) => s.cargaKg ?? 0));
          if (maxPlan > 0 && maxFeito > maxPlan * 1.3) alertas.push(`${ex.nome}: carga ${maxFeito} kg bem acima do planejado (${maxPlan} kg).`);
          if (ex.series.some((s) => (s.cargaKg ?? 0) > 400)) alertas.push(`${ex.nome}: carga acima de 400 kg. Confira.`);
          if (ex.series.some((s) => (s.repeticoes ?? 0) > 100)) alertas.push(`${ex.nome}: mais de 100 repetições numa série. Confira.`);
        });
      }
      break;
    }
    case 'velocidade': {
      if (!Number.isInteger(r.repeticoesFeitas) || r.repeticoesFeitas < 1) erros.push('Informe as repetições feitas.');
      if (p?.tipo === 'velocidade' && r.repeticoesFeitas > p.repeticoes * 2) alertas.push(`Repetições bem acima do planejado (${p.repeticoes}).`);
      if (r.temposSeg.some((t) => !(t > 0))) erros.push('Tempos por repetição devem ser positivos.');
      break;
    }
    case 'avaliacao': {
      if (!(r.valor > 0)) erros.push('Informe o resultado do teste.');
      break;
    }
    case 'nenhum':
      break;
  }

  if (plan && liquidoSeg > plan.duracaoMin * 60 * 3) alertas.push(`Tempo líquido mais de 3 vezes o previsto (${plan.duracaoMin} min).`);
  return { erros, alertas };
}
