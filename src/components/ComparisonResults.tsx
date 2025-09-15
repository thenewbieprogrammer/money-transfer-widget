'use client';

import React from 'react';
import { ComparisonResultsProps } from '@/types/api';
import { formatCurrency } from '@/lib/currencies';

const ComparisonResults: React.FC<ComparisonResultsProps> = ({
  results,
  sourceAmount,
  sourceCurrency,
  targetCurrency,
}) => {
  if (!results || results.length === 0) {
    return null;
  }

  const bestProvider = results[0]; // Results are sorted by recipient amount (best first)

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 
                      rounded-xl p-6 border border-blue-200 dark:border-blue-800">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Transfer Summary
          </h3>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Best Rate:</span>
            <span className="text-lg font-bold text-green-600 dark:text-green-400">
              {bestProvider.name}
            </span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">You Send</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">
              {formatCurrency(sourceAmount, sourceCurrency)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">Total Fees</p>
            <p className="text-xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(bestProvider.totalFees, sourceCurrency)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">Recipient Gets</p>
            <p className="text-xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(bestProvider.recipientAmount, targetCurrency)}
            </p>
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          All Providers ({results.length})
        </h3>
        
        {results.map((provider, index) => (
          <div
            key={provider.name}
            className={`
              bg-white dark:bg-gray-800 rounded-lg border-2 p-6 transition-all duration-200
              ${index === 0 
                ? 'border-green-500 shadow-lg ring-2 ring-green-200 dark:ring-green-800' 
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }
            `}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    {provider.logo ? (
                      <img 
                        src={provider.logo} 
                        alt={`${provider.name} logo`}
                        className="w-20 h-16 object-contain"
                        style={{
                          objectFit: 'contain',
                          objectPosition: 'center'
                        }}
                        onError={(e) => {
                          // Fallback to numbered circle if logo fails to load
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const fallback = target.nextElementSibling as HTMLElement;
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className={`
                      w-20 h-16 rounded-lg flex items-center justify-center text-white font-bold text-lg
                      ${index === 0 ? 'bg-green-500' : 'bg-gray-500'}
                    `} style={{ display: provider.logo ? 'none' : 'flex' }}>
                      {index + 1}
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {provider.name}
                    {index === 0 && (
                      <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        Best Rate
                      </span>
                    )}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {provider.estimatedArrival}
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatCurrency(provider.recipientAmount, targetCurrency)}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  recipient receives
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Fees</p>
                <p className="text-lg font-semibold text-red-600 dark:text-red-400">
                  {formatCurrency(provider.totalFees, sourceCurrency)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  {((provider.totalFees / sourceAmount) * 100).toFixed(2)}% of amount
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Exchange Rate</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  1 {sourceCurrency} = {provider.exchangeRate.toFixed(4)} {targetCurrency}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  {provider.feeBreakdown.exchangeRateMargin > 0 
                    ? `+${(provider.feeBreakdown.exchangeRateMargin * 100).toFixed(2)}% margin`
                    : 'No margin'
                  }
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Transfer Fee</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {formatCurrency(provider.feeBreakdown.transferFee, sourceCurrency)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  {((provider.feeBreakdown.transferFee / sourceAmount) * 100).toFixed(2)}% of amount
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button className={`
                w-full py-2 px-4 rounded-lg font-medium transition-colors duration-200
                ${index === 0
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white'
                }
              `}>
                {index === 0 ? 'Get Best Rate' : 'Choose This Provider'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Disclaimer */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
              Important Notice
            </h4>
            <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
              Rates and fees are estimates and may vary. Final amounts depend on the provider&apos;s current rates at the time of transfer. 
              Always check with the provider for the most up-to-date information before making a transfer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComparisonResults;
