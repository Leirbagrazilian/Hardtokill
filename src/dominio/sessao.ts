// Cronômetro baseado em instantes (sobrevive a fechar o app): bruto e líquido (D2).
import type { Instante, SessaoAtiva } from './tipos';

export function pausada(s: SessaoAtiva): boolean {
  const ultima = s.pausas[s.pausas.length - 1];
  return !!ultima && ultima.fim === undefined;
}

export function tempos(s: SessaoAtiva, agora: Instante): { brutoSeg: number; liquidoSeg: number } {
  const fim = s.encerradaEm ?? agora;
  const bruto = Math.max(0, fim - s.inicio);
  let pausasMs = 0;
  for (const p of s.pausas) pausasMs += Math.max(0, (p.fim ?? fim) - p.inicio);
  return { brutoSeg: Math.floor(bruto / 1000), liquidoSeg: Math.floor(Math.max(0, bruto - pausasMs) / 1000) };
}

export function formatarDuracao(seg: number): string {
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = seg % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** "1 h 25 min" / "40 min" */
export function duracaoCurta(seg: number): string {
  const totalMin = Math.round(seg / 60);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** Ritmo "m:ss/km". */
export function ritmo(tempoSeg: number, distanciaKm: number): string {
  if (!(distanciaKm > 0) || !(tempoSeg > 0)) return '—';
  const s = Math.round(tempoSeg / distanciaKm);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}/km`;
}

/** "mm:ss" ou "h:mm:ss" a partir de segundos. */
export function tempoProva(seg: number): string {
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = Math.round(seg % 60);
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

/** Interpreta "mm:ss", "h:mm:ss" ou minutos decimais. Retorna segundos ou null. */
export function lerTempo(txt: string): number | null {
  const t = txt.trim().replace(',', '.');
  if (!t) return null;
  if (/^\d+(\.\d+)?$/.test(t)) return Math.round(Number(t) * 60);
  const partes = t.split(':').map((p) => Number(p));
  if (partes.some((p) => !Number.isFinite(p) || p < 0)) return null;
  if (partes.length === 2) return partes[0]! * 60 + partes[1]!;
  if (partes.length === 3) return partes[0]! * 3600 + partes[1]! * 60 + partes[2]!;
  return null;
}
