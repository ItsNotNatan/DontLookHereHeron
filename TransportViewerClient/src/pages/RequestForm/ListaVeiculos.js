// src/pages/RequestForm/ListaVeiculos.js
export const LISTA_VEICULOS = [
  'FIORINO',
  'VAN',
  'CAMINHÃO VUC',
  'CAMINHÃO 3/4',
  'TRUCK',
  'CAMINHÃO MUNCK (GUINDAUTO)',
  'CARRETA',
  'CARRETA SIDER',
  'DOUBLE DECK',
  'CARRETA PRANCHA PADRÃO',
  'CARRETA PRANCHA REBAIXADA (LOW BOY)',
  'AÉREO'
];

export const ESPECIFICACOES_VEICULOS = {
  'CAMINHÃO MUNCK (GUINDAUTO)': [
    'Largura: em geral 2,50 m a 2,60 m nos modelos mais comuns (5 t a 20 t), podendo chegar a 2,70 m–2,80 m em capacidades maiores (30 t+).',
    'Comprimento e carroceria: varia conforme o caminhão (toco, truck, bitruck) e o espaço ocupado pelo guindaste e sapatas; carrocerias auxiliares ficam na casa de ~7 m de área útil.',
    'Altura: depende do caminhão e da lança recolhida; o conjunto total (veículo + carga) deve respeitar o teto regulamentar (4,40 m) para não exigir licença especial.'
  ],
  'CARRETA PRANCHA PADRÃO': [
    'Prancha padrão (comum): comprimento em torno de 12 m a 14 m, largura de 2,60 m a 3,00 m e altura da plataforma perto de 1,20 m.',
    'Altura: o conjunto total (plataforma + carga) deve respeitar o teto regulamentar de 4,40 m para não exigir licença especial (AET).'
  ],
  'CARRETA PRANCHA REBAIXADA (LOW BOY)': [
    'Prancha rebaixada (low boy): costuma ter 12 m a 16 m de comprimento total, largura de 2,60 m a 3,20 m (ex.: área rebaixada na faixa de ~7 m + pescoço, conforme o projeto) e plataforma mais baixa (~0,80 m a 1,00 m).'
  ]
};
