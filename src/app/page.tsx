'use client';

import React, { useState, useCallback } from 'react';
import { TransferForm, AppState } from '@/types/api';
import { wiseApi } from '@/lib/api';
import { validateTransferRequest, getErrorMessage } from '@/lib/validation';
import { SUPPORTED_CURRENCIES } from '@/lib/currencies';
import TransferFormComponent from '@/components/TransferForm';
import ComparisonResults from '@/components/ComparisonResults';
import LoadingSpinner from '@/components/LoadingSpinner';
import ErrorMessage from '@/components/ErrorMessage';

export default function HomePage() {
  const [appState, setAppState] = useState<AppState>({
    loading: false,
    error: null,
    results: null,
    lastRequest: null,
  });

  const handleFormSubmit = useCallback(async (formData: TransferForm) => {
    // Validate form data before making API request
    const validation = validateTransferRequest(
      formData.sourceAmount,
      formData.sourceCurrency,
      formData.targetCurrency,
      SUPPORTED_CURRENCIES.map(c => c.code)
    );

    if (!validation.isValid) {
      setAppState(prev => ({
        ...prev,
        error: validation.errors.join(', '),
      }));
      return;
    }

    setAppState(prev => ({
      ...prev,
      loading: true,
      error: null,
      results: null,
    }));

    try {
      const response = await wiseApi.getComparison({
        sourceAmount: formData.sourceAmount,
        sourceCurrency: formData.sourceCurrency,
        targetCurrency: formData.targetCurrency,
      });

      setAppState(prev => ({
        ...prev,
        loading: false,
        results: response.providers,
        lastRequest: formData,
      }));
    } catch (error) {
      setAppState(prev => ({
        ...prev,
        loading: false,
        error: getErrorMessage(error),
      }));
    }
  }, []);

  const handleRetry = useCallback(() => {
    if (appState.lastRequest) {
      handleFormSubmit(appState.lastRequest);
    }
  }, [appState.lastRequest, handleFormSubmit]);

  const handleNewComparison = useCallback(() => {
    setAppState({
      loading: false,
      error: null,
      results: null,
      lastRequest: null,
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Money Transfer Comparison
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Find the best rates and lowest fees
                </p>
              </div>
            </div>
            
            {appState.results && (
              <button
                onClick={handleNewComparison}
                className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 
                         border border-blue-200 hover:border-blue-300 dark:border-blue-700 dark:hover:border-blue-600 
                         rounded-lg transition-colors duration-200"
              >
                New Comparison
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Form Section */}
          <TransferFormComponent
            onSubmit={handleFormSubmit}
            loading={appState.loading}
          />

          {/* Results Section */}
          {appState.loading && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700">
              <LoadingSpinner message="Fetching the best money transfer rates for you..." />
            </div>
          )}

          {appState.error && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <ErrorMessage
                message={appState.error}
                onRetry={handleRetry}
              />
            </div>
          )}

          {appState.results && appState.lastRequest && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <ComparisonResults
                results={appState.results}
                sourceAmount={appState.lastRequest.sourceAmount}
                sourceCurrency={appState.lastRequest.sourceCurrency}
                targetCurrency={appState.lastRequest.targetCurrency}
              />
            </div>
          )}

          {/* Info Section */}
          {!appState.loading && !appState.error && !appState.results && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Compare Money Transfer Providers
                </h3>
                <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                  Enter the amount you want to send and select your currencies to see a comparison 
                  of rates and fees from different money transfer providers.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                      <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Best Rates</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Find the lowest fees</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                      <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Fast Transfers</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Quick delivery times</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-2">
                      <svg className="w-4 h-4 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Secure</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Trusted providers</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-t border-gray-200 dark:border-gray-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            <p>
              This tool provides estimates for comparison purposes. 
              Always verify rates and fees directly with the provider before making a transfer.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}