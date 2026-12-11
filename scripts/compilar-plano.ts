// Lê o plano-fonte em /plano, valida, compila e grava src/gerado/plano.json.
// Sem plano (plano/ciclo.json ausente): gera { carregado: false } — o app mostra
// "Plano anual não carregado" e não inventa dados.
//
// Uso:
//   npm run plano:compilar            compila e valida contra o último publicado
//   npm run plano:publicar            idem, e grava plano/publicado/ultimo.json
//
// Variáveis: HTK_PLANO_DIR (padrão: plano), HTK_HOJE (AAAA-MM-DD, só para testes).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { compilarPlano } from '../src/dominio/plano/compilador';
import { dataLocal } from '../src/dominio/datas';
import type { Plano, PlanoCompilado } from '../src/dominio/tipos';

const raiz = resolve(import.meta.dirname, '..');
const dir = resolve(raiz, process.env.HTK_PLANO_DIR ?? 'plano');
const saida = join(raiz, 'src', 'gerado', 'plano.json');
const publicado = join(dir, 'publicado', 'ultimo.json');
const publicar = process.argv.includes('--publicar');

function ler(nome: string, padrao?: unknown): unknown {
  const caminho = join(dir, nome);
  if (!existsSync(caminho)) {
    if (padrao !== undefined) return padrao;
    throw new Error(`Arquivo obrigatório ausente: ${caminho}`);
  }
  return JSON.parse(readFileSync(caminho, 'utf8'));
}

function gravar(plano: Plano) {
  mkdirSync(join(raiz, 'src', 'gerado'), { recursive: true });
  writeFileSync(saida, JSON.stringify(plano));
}

if (!existsSync(join(dir, 'ciclo.json'))) {
  gravar({ carregado: false });
  console.log('[plano] Nenhum plano anual em', dir, '— app exibirá "Plano anual não carregado".');
  process.exit(0);
}

const fonte = {
  ciclo: ler('ciclo.json'),
  versoes: ler('versoes.json'),
  metas: ler('metas.json', { anuais: [], mensais: [] }),
  sessoes: ler('sessoes.json'),
  fases: ler('fases.json'),
  excecoes: ler('excecoes.json', [])
};
const anterior = existsSync(publicado) ? (JSON.parse(readFileSync(publicado, 'utf8')) as PlanoCompilado) : null;
const hoje = process.env.HTK_HOJE ?? dataLocal(Date.now());

const { plano, erros } = compilarPlano(fonte, { hoje, anterior });
if (!plano) {
  console.error(`[plano] ${erros.length} erro(s) — build interrompido:`);
  for (const e of erros) console.error('  •', e);
  process.exit(1);
}
gravar(plano);
console.log(`[plano] OK — ciclo ${plano.ciclo.id}, versão ${plano.versao}, ${plano.atividades.length} atividades.`);
if (publicar) {
  mkdirSync(join(dir, 'publicado'), { recursive: true });
  writeFileSync(publicado, JSON.stringify(plano, null, 1));
  console.log('[plano] Gravado', publicado, '— faça commit deste arquivo junto com o plano.');
}
