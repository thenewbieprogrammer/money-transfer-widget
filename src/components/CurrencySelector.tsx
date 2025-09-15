'use client';

import React from 'react';
import { CurrencySelectorProps } from '@/types/api';
import { formatCurrencyCode } from '@/lib/currencies';

const CurrencySelector: React.FC<CurrencySelectorProps> = ({
  label,
  value,
  onChange,
  currencies,
  disabled = false,
}) => {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={`
            w-full px-4 py-3 pr-10 text-sm border border-gray-300 rounded-lg
            bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            disabled:bg-gray-50 dark:disabled:bg-gray-700 disabled:text-gray-500
            disabled:cursor-not-allowed
            transition-colors duration-200
            appearance-none cursor-pointer
            hover:border-gray-400 dark:hover:border-gray-600
          `}
        >
          <option value="" disabled>
            Select a currency
          </option>
          {currencies.map((currency) => (
            <option key={currency.code} value={currency.code}>
              {formatCurrencyCode(currency.code)} - {currency.name}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
          <svg
            className="w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default CurrencySelector;
