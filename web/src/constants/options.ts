import type { Account, Category } from '../api';

export const currencyOptions = ['USD', 'CRC', 'EUR', 'MXN'];
export const accountTypeOptions: Array<Account['type']> = ['CASH', 'BANK', 'CREDIT_CARD'];
export const categoryIconOptions: Array<{ label: string; value: string; type: Category['type'] }> = [
  { label: 'Recibo', value: 'fa-solid fa-receipt', type: 'EXPENSE' },
  { label: 'Compras', value: 'fa-solid fa-cart-shopping', type: 'EXPENSE' },
  { label: 'Restaurantes', value: 'fa-solid fa-utensils', type: 'EXPENSE' },
  { label: 'Transporte', value: 'fa-solid fa-bus', type: 'EXPENSE' },
  { label: 'Auto', value: 'fa-solid fa-car', type: 'EXPENSE' },
  { label: 'Hogar', value: 'fa-solid fa-house', type: 'EXPENSE' },
  { label: 'Salud', value: 'fa-solid fa-heart-pulse', type: 'EXPENSE' },
  { label: 'Entretenimiento', value: 'fa-solid fa-film', type: 'EXPENSE' },
  { label: 'Viajes', value: 'fa-solid fa-plane', type: 'EXPENSE' },
  { label: 'Educacion', value: 'fa-solid fa-graduation-cap', type: 'EXPENSE' },
  { label: 'Servicios', value: 'fa-solid fa-bolt', type: 'EXPENSE' },
  { label: 'Telefono', value: 'fa-solid fa-mobile-screen', type: 'EXPENSE' },
  { label: 'Ropa', value: 'fa-solid fa-shirt', type: 'EXPENSE' },
  { label: 'Deporte', value: 'fa-solid fa-dumbbell', type: 'EXPENSE' },
  { label: 'Trabajo', value: 'fa-solid fa-briefcase', type: 'EXPENSE' },
  { label: 'Ahorro', value: 'fa-solid fa-piggy-bank', type: 'EXPENSE' },
  { label: 'Regalos', value: 'fa-solid fa-gift', type: 'EXPENSE' },
  { label: 'Educacion continua', value: 'fa-solid fa-book', type: 'EXPENSE' },
  { label: 'Streaming', value: 'fa-solid fa-tv', type: 'EXPENSE' },
  { label: 'Cafe', value: 'fa-solid fa-mug-hot', type: 'EXPENSE' },
  { label: 'Mascotas', value: 'fa-solid fa-paw', type: 'EXPENSE' },
  { label: 'Impuestos', value: 'fa-solid fa-file-invoice-dollar', type: 'EXPENSE' },
  { label: 'Seguros', value: 'fa-solid fa-shield-heart', type: 'EXPENSE' },
  { label: 'Donaciones', value: 'fa-solid fa-hand-holding-heart', type: 'EXPENSE' },
  { label: 'Farmacia', value: 'fa-solid fa-pills', type: 'EXPENSE' },
  { label: 'Ingresos', value: 'fa-solid fa-sack-dollar', type: 'INCOME' },
  { label: 'Inversiones', value: 'fa-solid fa-chart-line', type: 'INCOME' },
  { label: 'Reembolsos', value: 'fa-solid fa-money-bill-transfer', type: 'INCOME' }
];

export const categoryIconValues = new Set(categoryIconOptions.map((option) => option.value));

export const monthLabels = [
  { value: '01', label: 'Enero' },
  { value: '02', label: 'Febrero' },
  { value: '03', label: 'Marzo' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Mayo' },
  { value: '06', label: 'Junio' },
  { value: '07', label: 'Julio' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Septiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' }
];
