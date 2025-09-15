'use client';

import React from 'react';
import { AmountInputProps } from '@/types/api';
import { formatCurrency } from '@/lib/currencies';
import { sanitizeAmount, formatAmountForDisplay, validateAmount } from '@/lib/validation';

const AmountInput: React.FC<AmountInputProps> = ({
  value,
  onChange,
  currency,
  disabled = false,
}) => {
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    const sanitizedValue = sanitizeAmount(inputValue);
    const formattedValue = formatAmountForDisplay(sanitizedValue);
    
    // Update the input value to show formatted version
    e.target.value = formattedValue;
    
    onChange(sanitizedValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Prevent non-numeric characters except decimal point, backspace, delete, arrow keys
    const allowedKeys = [
      'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
      'Tab', 'Enter', 'Home', 'End'
    ];
    
    if (allowedKeys.includes(e.key) || e.key === '.' || /^\d$/.test(e.key)) {
      return;
    }
    
    e.preventDefault();
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        Amount to Send
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <span className="text-gray-500 dark:text-gray-400 text-sm">
            {currency}
          </span>
        </div>
        <input
          type="text"
          value={value === 0 ? '' : value.toString()}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="0.00"
          className={`
            w-full pl-12 pr-4 py-3 text-sm border border-gray-300 rounded-lg
            bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            disabled:bg-gray-50 dark:disabled:bg-gray-700 disabled:text-gray-500
            disabled:cursor-not-allowed
            transition-colors duration-200
            placeholder-gray-400 dark:placeholder-gray-500
            hover:border-gray-400 dark:hover:border-gray-600
          `}
        />
      </div>
      {value > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            You&apos;re sending {formatCurrency(value, currency)}
          </p>
          {(() => {
            const validation = validateAmount(value);
            if (!validation.isValid) {
              return (
                <p className="text-xs text-red-500 dark:text-red-400">
                  {validation.errors[0]}
                </p>
              );
            }
            return null;
          })()}
        </div>
      )}
    </div>
  );
};

export default AmountInput;
