'use client';

import React, { useState } from 'react';
import { TransferForm } from '@/types/api';
import { SUPPORTED_CURRENCIES } from '@/lib/currencies';
import CurrencySelector from './CurrencySelector';
import AmountInput from './AmountInput';

interface TransferFormProps {
  onSubmit: (formData: TransferForm) => void;
  loading?: boolean;
}

const TransferFormComponent: React.FC<TransferFormProps> = ({
  onSubmit,
  loading = false,
}) => {
  const [formData, setFormData] = useState<TransferForm>({
    sourceAmount: 1000,
    sourceCurrency: 'USD',
    targetCurrency: 'EUR',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.sourceAmount > 0 && formData.sourceCurrency && formData.targetCurrency) {
      onSubmit(formData);
    }
  };

  const handleAmountChange = (amount: number) => {
    setFormData(prev => ({ ...prev, sourceAmount: amount }));
  };

  const handleSourceCurrencyChange = (currency: string) => {
    setFormData(prev => ({ ...prev, sourceCurrency: currency }));
  };

  const handleTargetCurrencyChange = (currency: string) => {
    setFormData(prev => ({ ...prev, targetCurrency: currency }));
  };

  const swapCurrencies = () => {
    setFormData(prev => ({
      ...prev,
      sourceCurrency: prev.targetCurrency,
      targetCurrency: prev.sourceCurrency,
    }));
  };

  const isFormValid = formData.sourceAmount > 0 && 
                     formData.sourceCurrency && 
                     formData.targetCurrency &&
                     formData.sourceCurrency !== formData.targetCurrency;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Compare Money Transfer Rates
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Find the best rates and lowest fees for your international money transfer
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CurrencySelector
            label="From"
            value={formData.sourceCurrency}
            onChange={handleSourceCurrencyChange}
            currencies={SUPPORTED_CURRENCIES}
            disabled={loading}
          />
          
          <CurrencySelector
            label="To"
            value={formData.targetCurrency}
            onChange={handleTargetCurrencyChange}
            currencies={SUPPORTED_CURRENCIES}
            disabled={loading}
          />
        </div>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={swapCurrencies}
            disabled={loading}
            className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 
                     disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            title="Swap currencies"
          >
            <svg
              className="w-5 h-5 text-gray-600 dark:text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
              />
            </svg>
          </button>
        </div>

        <AmountInput
          value={formData.sourceAmount}
          onChange={handleAmountChange}
          currency={formData.sourceCurrency}
          disabled={loading}
        />

        <button
          type="submit"
          disabled={!isFormValid || loading}
          className={`
            w-full py-3 px-6 rounded-lg font-medium text-white
            transition-all duration-200 transform
            ${isFormValid && !loading
              ? 'bg-blue-600 hover:bg-blue-700 hover:scale-[1.02] focus:ring-4 focus:ring-blue-200'
              : 'bg-gray-400 cursor-not-allowed'
            }
            disabled:opacity-50 disabled:cursor-not-allowed
            shadow-lg hover:shadow-xl
          `}
        >
          {loading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Comparing rates...</span>
            </div>
          ) : (
            'Compare Transfer Rates'
          )}
        </button>

        {!isFormValid && formData.sourceAmount > 0 && (
          <p className="text-sm text-red-500 text-center">
            {formData.sourceCurrency === formData.targetCurrency
              ? 'Source and target currencies must be different'
              : 'Please fill in all fields to continue'
            }
          </p>
        )}
      </form>
    </div>
  );
};

export default TransferFormComponent;
