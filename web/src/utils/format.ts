const formatter = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

export function formatMoney(amount: number | string | null | undefined, currency: string) {
  const value = typeof amount === 'number' ? amount : Number(amount ?? 0);
  if (Number.isNaN(value)) {
    return `${currency} ${formatter.format(0)}`;
  }
  return `${currency} ${formatter.format(value)}`;
}
