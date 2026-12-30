// src/components/CargoForm/constants.js

import imgBoxTruck from '../../assets/box-truck.png';
import imgCargoTruck2 from '../../assets/cargo-truck (2).png';
import imgTrailer from '../../assets/trailer.png';
import imgTransport1 from '../../assets/transport (1).png';
import imgTransport from '../../assets/transport.png';
import imgTruck from '../../assets/truck.png';

export const VEHICLES = [
  { id: 'fiorino', name: 'Fiorino', icon: imgTruck, L: 1.60, W: 1.30, H: 1.10, vol: 2.3, type: 'small' },
  { id: 'van', name: 'VAN/Sprinter', icon: imgBoxTruck, L: 3.30, W: 1.70, H: 1.80, vol: 10.0, type: 'van' },
  { id: 'vuc', name: 'VUC', icon: imgBoxTruck, L: 4.50, W: 2.20, H: 2.20, vol: 21.7, type: 'truck' },
  { id: '34', name: 'Cam. 3/4', icon: imgCargoTruck2, L: 5.50, W: 2.20, H: 2.30, vol: 27.8, type: 'truck' },
  { id: 'truck7', name: 'Truck 7,5m', icon: imgCargoTruck2, L: 7.50, W: 2.45, H: 2.50, vol: 45.9, type: 'truck' },
  { id: 'truck8', name: 'Truck 8m', icon: imgCargoTruck2, L: 8.00, W: 2.45, H: 2.60, vol: 50.9, type: 'truck' },
  {
    id: 'munck',
    name: 'Munck 5t–20t',
    icon: imgCargoTruck2,
    L: 7.00,
    W: 2.55,
    H: 3.30,
    vol: 58.9,
    type: 'munck',
    openBed: true,
    platformH: 1.10,
    specs: 'Carroceria útil ~7m + guindaste/sapatas | Larg. comum 2,50–2,60m | Teto máx. 4,40m s/ licença especial'
  },
  {
    id: 'munck30',
    name: 'Munck 30t+',
    icon: imgCargoTruck2,
    L: 7.00,
    W: 2.75,
    H: 3.25,
    vol: 62.6,
    type: 'munck30',
    openBed: true,
    platformH: 1.15,
    specs: 'Bitruck ~7m útil + guindaste pesado/sapatas | Larg. 2,70–2,80m | Teto máx. 4,40m s/ licença especial'
  },
  { id: 'car10', name: 'Carreta 10m', icon: imgTrailer, L: 10.0, W: 2.45, H: 2.60, vol: 63.7, type: 'semi' },
  { id: 'car12', name: 'Carreta 12m', icon: imgTrailer, L: 12.0, W: 2.45, H: 2.70, vol: 79.3, type: 'semi' },
  { id: 'car15', name: 'Carreta 15m', icon: imgTrailer, L: 15.0, W: 2.45, H: 2.80, vol: 102.9, type: 'semi' },
  { id: 'sider', name: 'Sider', icon: imgTransport1, L: 14.5, W: 2.50, H: 2.70, vol: 97.8, type: 'sider' },
  { id: 'ddeck', name: 'Double Deck', icon: imgTransport, L: 14.5, W: 2.45, H: 4.00, vol: null, type: 'ddeck' },
  {
    id: 'prancha',
    name: 'Prancha Padrão',
    icon: imgTrailer,
    L: 13.0,
    W: 2.80,
    H: 3.20,
    vol: 116.5,
    type: 'prancha',
    openBed: true,
    platformH: 1.20,
    specs: 'Comp. 12–14m | Larg. 2,60–3,00m | Plataforma ~1,20m do solo | Teto máx. 4,40m s/ licença especial'
  },
  {
    id: 'lowboy',
    name: 'Prancha Low Boy',
    icon: imgTrailer,
    L: 7.50,
    W: 3.00,
    H: 3.50,
    vol: 78.8,
    type: 'lowboy',
    openBed: true,
    platformH: 0.90,
    totalL: 14.0,
    specs: 'Rebaixo útil ~7,5m (12–16m total c/ pescoço) | Larg. 2,60–3,20m | Plataforma baixa ~0,80–1,00m'
  }
];

export const PALETTE = ['#00d4ff', '#00e676', '#ff6b35', '#ffd600', '#ff4444', '#cc44ff', '#ff69b4', '#7fff00'];
export const GAP = 0.10;

export const getGC = (type) => {
  const map = {
    small: 0.28,
    van: 0.40,
    truck: 0.55,
    semi: 0.72,
    sider: 0.72,
    ddeck: 0.72,
    munck: 1.10,
    munck30: 1.15,
    prancha: 1.20,
    lowboy: 0.90
  };
  return map[type] || 0.55;
};

export const ICON_ATTRIBUTION = 'Transportation icons created by Roundicons Premium - Flaticon';
export const ICON_ATTRIBUTION_URL = 'https://www.flaticon.com/free-icons/transportation';
