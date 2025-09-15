// API Types for Wise Comparison API
export interface ComparisonRequest {
  sourceAmount: number;
  sourceCurrency: string;
  targetCurrency: string;
}

export interface Provider {
  name: string;
  logo: string;
  totalFees: number;
  exchangeRate: number;
  estimatedArrival: string;
  recipientAmount: number;
  feeBreakdown: {
    transferFee: number;
    exchangeRateMargin: number;
  };
}

export interface ComparisonResponse {
  providers: Provider[];
  sourceAmount: number;
  sourceCurrency: string;
  targetCurrency: string;
  timestamp: string;
}

export interface ApiError {
  message: string;
  code: string;
  details?: Record<string, unknown>;
}

// Application State Types
export interface AppState {
  loading: boolean;
  error: string | null;
  results: Provider[] | null;
  lastRequest: ComparisonRequest | null;
}

// Form Types
export interface TransferForm {
  sourceAmount: number;
  sourceCurrency: string;
  targetCurrency: string;
}

// Currency Types
export interface Currency {
  code: string;
  name: string;
  symbol: string;
  flag: string;
}

// Component Props Types
export interface CurrencySelectorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  currencies: Currency[];
  disabled?: boolean;
}

export interface AmountInputProps {
  value: number;
  onChange: (value: number) => void;
  currency: string;
  disabled?: boolean;
}

export interface ComparisonResultsProps {
  results: Provider[];
  sourceAmount: number;
  sourceCurrency: string;
  targetCurrency: string;
}

export interface LoadingSpinnerProps {
  message?: string;
}

export interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

// Wise API Response Types
export interface WiseProfile {
  id: number;
  type: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phoneNumber: string;
  email: string;
  occupation: string;
  primaryAddress: {
    country: string;
    city: string;
    postCode: string;
    firstLine: string;
  };
}

export interface WiseAccount {
  id: number;
  type: string;
  profile: number;
  currency: string;
  balance: {
    amount: number;
    currency: string;
  };
  reservedAmount: {
    amount: number;
    currency: string;
  };
  bankDetails: {
    bankCode: string;
    accountNumber: string;
    swift: string;
  };
}

export interface WiseQuote {
  id: string;
  sourceAmount: number;
  targetAmount: number;
  rate: number;
  fee: number;
  deliveryEstimate: string;
  sourceCurrency: string;
  targetCurrency: string;
}

export interface WiseRate {
  rate: number;
  source: string;
  target: string;
  time: string;
}
