// Ícones geométricos próprios (sem biblioteca externa). Traço 2px, cantos vivos.
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'square' as const, strokeLinejoin: 'miter' as const };

const ICONES = {
  painel: <><path {...P} d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" /></>,
  fisico: <><path {...P} d="M2 12h3M19 12h3M5 8v8M19 8v8M8 6v12M16 6v12M8 12h8" /></>,
  intelectual: <><path {...P} d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z" /></>,
  calendario: <><path {...P} d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" /></>,
  relatorios: <><path {...P} d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-8" /></>,
  check: <><path {...P} d="M5 12.5l4.5 4.5L19 7" /></>,
  x: <><path {...P} d="M6 6l12 12M18 6L6 18" /></>,
  relogio: <><circle {...P} cx="12" cy="13" r="7" /><path {...P} d="M12 9v4l3 2M10 3h4" /></>,
  cadeado: <><path {...P} d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></>,
  alerta: <><path {...P} d="M12 4l9 16H3zM12 10v4M12 17v.5" /></>,
  voltar: <><path {...P} d="M15 5l-7 7 7 7" /></>,
  avancar: <><path {...P} d="M9 5l7 7-7 7" /></>,
  play: <><path {...P} d="M7 5v14l11-7z" /></>,
  pausa: <><path {...P} d="M8 5v14M16 5v14" /></>,
  parar: <><path {...P} d="M6 6h12v12H6z" /></>,
  mais: <><path {...P} d="M12 5v14M5 12h14" /></>
} as const;

export type NomeIcone = keyof typeof ICONES;

export function Icone({ nome, titulo }: { nome: NomeIcone; titulo?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden={titulo ? undefined : true} role={titulo ? 'img' : undefined}>
      {titulo && <title>{titulo}</title>}
      {ICONES[nome]}
    </svg>
  );
}
