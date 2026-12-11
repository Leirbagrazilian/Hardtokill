/** D10: suplementação diária, apenas informativa. Doses definidas pelo usuário; o app não prescreve. */
export interface ItemSuplementacao {
  nome: string;
  dose: string;
  quando: string;
}

export const SUPLEMENTACAO_DIARIA: readonly ItemSuplementacao[] = [
  { nome: 'Creatina', dose: '8 g', quando: 'todos os dias (qualquer horário)' },
  { nome: 'Ashwagandha', dose: '2 comprimidos', quando: 'pela manhã' },
  { nome: 'Cafeína', dose: '1 comprimido', quando: 'pela manhã (até 12h, para não atrapalhar o sono)' },
];

export const SUPLEMENTACAO_AVISO = 'Dose definida pelo usuário. O app não prescreve suplementos.';
