// Validation utilities for form inputs and API requests

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export const validateAmount = (amount: number): ValidationResult => {
  const errors: string[] = [];

  if (amount <= 0) {
    errors.push('Amount must be greater than 0');
  }

  if (amount > 1000000) {
    errors.push('Amount cannot exceed 1,000,000');
  }

  if (!Number.isFinite(amount)) {
    errors.push('Amount must be a valid number');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateCurrency = (currency: string, supportedCurrencies: string[]): ValidationResult => {
  const errors: string[] = [];

  if (!currency) {
    errors.push('Currency is required');
  }

  if (currency && !supportedCurrencies.includes(currency)) {
    errors.push('Currency is not supported');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateTransferRequest = (
  sourceAmount: number,
  sourceCurrency: string,
  targetCurrency: string,
  supportedCurrencies: string[]
): ValidationResult => {
  const errors: string[] = [];

  // Validate amount
  const amountValidation = validateAmount(sourceAmount);
  if (!amountValidation.isValid) {
    errors.push(...amountValidation.errors);
  }

  // Validate source currency
  const sourceCurrencyValidation = validateCurrency(sourceCurrency, supportedCurrencies);
  if (!sourceCurrencyValidation.isValid) {
    errors.push(...sourceCurrencyValidation.errors.map(error => `Source ${error.toLowerCase()}`));
  }

  // Validate target currency
  const targetCurrencyValidation = validateCurrency(targetCurrency, supportedCurrencies);
  if (!targetCurrencyValidation.isValid) {
    errors.push(...targetCurrencyValidation.errors.map(error => `Target ${error.toLowerCase()}`));
  }

  // Validate currency pair
  if (sourceCurrency && targetCurrency && sourceCurrency === targetCurrency) {
    errors.push('Source and target currencies must be different');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const sanitizeAmount = (input: string): number => {
  // Remove any non-numeric characters except decimal point
  const sanitized = input.replace(/[^0-9.]/g, '');
  
  // Ensure only one decimal point
  const parts = sanitized.split('.');
  if (parts.length > 2) {
    return parseFloat(parts[0] + '.' + parts.slice(1).join(''));
  }
  
  return parseFloat(sanitized) || 0;
};

export const formatAmountForDisplay = (amount: number): string => {
  if (amount === 0) return '';
  
  // Round to 2 decimal places and remove trailing zeros
  const rounded = Math.round(amount * 100) / 100;
  return rounded.toString();
};

export const isNetworkError = (error: unknown): boolean => {
  if (error instanceof Error) {
    return error.message.includes('network') || 
           error.message.includes('fetch') || 
           error.message.includes('connection');
  }
  return false;
};

export const isTimeoutError = (error: unknown): boolean => {
  if (error instanceof Error) {
    return error.message.includes('timeout') || 
           error.message.includes('aborted');
  }
  return false;
};

export const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    if (isNetworkError(error)) {
      return 'Network connection failed. Please check your internet connection and try again.';
    }
    
    if (isTimeoutError(error)) {
      return 'Request timed out. Please try again.';
    }
    
    return error.message;
  }
  
  return 'An unexpected error occurred. Please try again.';
};
