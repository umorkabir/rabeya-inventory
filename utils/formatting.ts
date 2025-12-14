import { Settings } from '../types';

export const formatCurrency = (amount: number, settings: Settings): string => {
    const { currencySymbol, currencyPosition } = settings;
    const formattedAmount = amount.toFixed(2);

    if (currencyPosition === 'before') {
        return `${currencySymbol}${formattedAmount}`;
    }
    return `${formattedAmount}${currencySymbol}`;
};
