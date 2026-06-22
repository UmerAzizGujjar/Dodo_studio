// Currency formatting utility for PKR (Pakistani Rupee)
export const PKR_SYMBOL = '₨';
export const CURRENCY_CODE = 'PKR';

export const formatCurrency = (amount: number | string): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return `${PKR_SYMBOL}0`;
  return `${PKR_SYMBOL}${num.toLocaleString('en-PK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })}`;
};

export const formatCurrencyDisplay = (amount: number | string): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(num)) return `${PKR_SYMBOL}0`;
  return num.toLocaleString('en-PK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
};
