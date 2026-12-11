// Gera um plano FICTÍCIO (só para testes de ponta a ponta) em volta da data real de hoje.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { dataLocal, somarDias } from '../../src/dominio/datas';
import { fonteFicticia } from '../fixtures/plano-ficticio';

const hoje = dataLocal(Date.now());
const inicio = somarDias(hoje, -7);
const fim = somarDias(inicio, 365);
const f = fonteFicticia();
const dia = [
  { sessao: 'corrida', horario: '05:30' },
  { sessao: 'estudo', horario: '08:00' },
  { sessao: 'estudo', horario: '10:15' },
  { sessao: 'peito', horario: '14:00' }
];
f.ciclo = { ...f.ciclo, id: 'e2e', inicio, fim, publicadoEm: inicio };
f.versoes = [{ versao: 1, data: inicio, motivo: '[FICTÍCIO] e2e' }];
f.fases = [{ id: 'e2e', nome: '[FICTÍCIO]', inicio, fim, semana: { seg: dia, ter: dia, qua: dia, qui: dia, sex: dia, sab: [...dia, { sessao: 'teste5k', horario: '16:00' }], dom: dia } }];
f.excecoes = [{ data: somarDias(hoje, 2), motivo: '[FICTÍCIO] descanso', remover: 'todas', adicionar: [{ sessao: 'descanso', horario: '00:00' }] }];
f.metas = {
  anuais: [
    { id: 'a5', pilar: 'fisico', descricao: '[FICTÍCIO] 5 km', metrica: 'melhor_5km_min', alvo: 20, sentido: 'menor', unidade: 'min' },
    { id: 'ah', pilar: 'intelectual', descricao: '[FICTÍCIO] horas de estudo', metrica: 'horas_estudo', alvo: 2000, sentido: 'maior', unidade: 'h' }
  ],
  mensais: [{ id: 'mh', mes: hoje.slice(0, 7), pilar: 'intelectual', descricao: '[FICTÍCIO] horas no mês', metrica: 'horas_estudo', alvo: 160, sentido: 'maior', unidade: 'h' }]
};
const dir = resolve(import.meta.dirname, '.plano');
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
for (const [nome, v] of Object.entries({ ciclo: f.ciclo, versoes: f.versoes, metas: f.metas, sessoes: f.sessoes, fases: f.fases, excecoes: f.excecoes })) {
  writeFileSync(join(dir, `${nome}.json`), JSON.stringify(v, null, 1));
}
console.log('[e2e] plano fictício', inicio, '→', fim, 'hoje', hoje);
