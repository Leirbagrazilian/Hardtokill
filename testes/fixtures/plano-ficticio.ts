// PLANO FICTÍCIO — EXCLUSIVO PARA TESTES. Não representa prescrição real e nunca é publicado.
import type { PlanoFonte } from '../../src/dominio/plano/esquema';

export function fonteFicticia(over: Partial<PlanoFonte> = {}): PlanoFonte {
  return {
    ciclo: { id: 'teste-ciclo', inicio: '2026-12-11', fim: '2027-12-11', fuso: 'America/Sao_Paulo', versao: 1, publicadoEm: '2026-12-11' },
    versoes: [{ versao: 1, data: '2026-12-11', motivo: '[FICTÍCIO] plano de teste' }],
    metas: {
      anuais: [
        { id: 'm5k', pilar: 'fisico', descricao: '[FICTÍCIO] 5 km abaixo de 20 min', metrica: 'melhor_5km_min', alvo: 20, sentido: 'menor', unidade: 'min' }
      ],
      mensais: [
        { id: 'h-jan', mes: '2027-01', pilar: 'intelectual', descricao: '[FICTÍCIO] horas de estudo', metrica: 'horas_estudo', alvo: 200, sentido: 'maior', unidade: 'h' }
      ]
    },
    sessoes: {
      corrida: {
        titulo: '[FICTÍCIO] Corrida contínua',
        duracaoMin: 40,
        orientacoes: ['Aquecimento de 10 min'],
        previsto: { tipo: 'corrida', modalidade: 'continua', distanciaKm: 5 }
      },
      teste5k: {
        titulo: '[FICTÍCIO] Teste de 5 km',
        duracaoMin: 45,
        orientacoes: [],
        previsto: { tipo: 'corrida', modalidade: 'teste', distanciaKm: 5 }
      },
      peito: {
        titulo: '[FICTÍCIO] Musculação — peito',
        duracaoMin: 75,
        orientacoes: [],
        previsto: {
          tipo: 'musculacao',
          exercicios: [
            { nome: 'Supino reto', levantamento: 'supino', series: [{ repeticoes: 5, cargaKg: 80 }, { repeticoes: 5, cargaKg: 80 }] },
            { nome: 'Crucifixo', series: [{ repeticoes: 12, cargaKg: 14 }] }
          ]
        }
      },
      estudo: { titulo: 'Bloco de estudo', duracaoMin: 120, orientacoes: [], previsto: { tipo: 'estudo' } },
      descanso: { titulo: 'Descanso', duracaoMin: 1, orientacoes: ['Recuperação'], previsto: { tipo: 'descanso' } }
    },
    fases: [
      {
        id: 'unica',
        nome: '[FICTÍCIO] Fase única',
        inicio: '2026-12-11',
        fim: '2027-12-11',
        semana: {
          seg: [{ sessao: 'corrida', horario: '05:30' }, { sessao: 'estudo', horario: '08:00' }, { sessao: 'peito', horario: '14:00' }],
          ter: [{ sessao: 'estudo', horario: '08:00' }, { sessao: 'estudo', horario: '10:15' }],
          qua: [{ sessao: 'corrida', horario: '05:30' }, { sessao: 'estudo', horario: '08:00' }],
          qui: [{ sessao: 'estudo', horario: '08:00' }],
          sex: [{ sessao: 'corrida', horario: '05:30' }, { sessao: 'estudo', horario: '08:00' }, { sessao: 'peito', horario: '14:00' }],
          sab: [{ sessao: 'teste5k', horario: '06:00' }],
          dom: [{ sessao: 'descanso', horario: '00:00' }]
        }
      }
    ],
    excecoes: [{ data: '2026-12-25', motivo: '[FICTÍCIO] feriado', remover: 'todas', adicionar: [{ sessao: 'descanso', horario: '00:00' }] }],
    ...over
  };
}
