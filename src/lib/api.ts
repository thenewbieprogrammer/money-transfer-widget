import { ComparisonRequest, ComparisonResponse, Provider } from '@/types/api';

// Wise API client using server-side proxy
export class WiseApiClient {

  async getComparison(request: ComparisonRequest): Promise<ComparisonResponse> {
    // Get comparison data from real API with all providers
    const comparisonData = await this.getComparisonData(request);
    
    return {
      providers: comparisonData,
      sourceAmount: request.sourceAmount,
      sourceCurrency: request.sourceCurrency,
      targetCurrency: request.targetCurrency,
      timestamp: new Date().toISOString(),
    };
  }

  private async getComparisonData(request: ComparisonRequest): Promise<Provider[]> {
    // Use internal API proxy to bypass CORS restrictions
    const params = new URLSearchParams({
      sourceCurrency: request.sourceCurrency,
      targetCurrency: request.targetCurrency,
      sendAmount: request.sourceAmount.toString(),
    });
    
    const response = await fetch(`/api/wise?${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('API Error Response:', errorData);
      throw new Error(`Failed to fetch comparison data: ${errorData.error || response.statusText}`);
    }

    const comparisonData = await response.json();
    
    if (!comparisonData.providers || comparisonData.providers.length === 0) {
      throw new Error('No providers found in comparison data');
    }
    
    // Convert all providers to our Provider format
    const providers: Provider[] = [];
    
    for (const provider of comparisonData.providers) {
      if (provider.quotes && provider.quotes.length > 0) {
        const quote = provider.quotes[0];
        
        providers.push({
          name: provider.name,
          logo: await this.getProviderLogo(provider.name),
          totalFees: quote.fee || 0,
          exchangeRate: quote.rate || 1.0,
          estimatedArrival: this.formatDeliveryTime(quote.deliveryEstimation?.duration),
          recipientAmount: quote.receivedAmount || 0,
          feeBreakdown: {
            transferFee: quote.fee || 0,
            exchangeRateMargin: quote.markup || 0.001,
          },
        });
      }
    }
    
    // Sort providers by recipient amount (best rate first)
    providers.sort((a, b) => b.recipientAmount - a.recipientAmount);
    
    return providers;
  }



  private formatDeliveryTime(duration: { min?: string; max?: string } | undefined): string {
    if (!duration) {
      return '1-2 business days';
    }

    // Parse ISO 8601 duration format (PT96H, PT1S, etc.)
    const parseDuration = (isoDuration: string): number => {
      if (!isoDuration) return 0;
      
      // Extract hours from PT96H format
      const hoursMatch = isoDuration.match(/PT(\d+)H/);
      if (hoursMatch) {
        return parseInt(hoursMatch[1]);
      }
      
      // Extract seconds from PT1S format
      const secondsMatch = isoDuration.match(/PT(\d+)S/);
      if (secondsMatch) {
        return parseInt(secondsMatch[1]) / 3600; // Convert seconds to hours
      }
      
      return 0;
    };

    const minHours = parseDuration(duration.min || '');
    const maxHours = parseDuration(duration.max || '');

    if (minHours === 0 && maxHours === 0) {
      return '1-2 business days';
    }

    // Convert hours to business days (8 hours = 1 business day)
    const minDays = Math.ceil(minHours / 8);
    const maxDays = Math.ceil(maxHours / 8);

    if (minDays === maxDays) {
      if (minDays === 1) {
        return 'Same day';
      } else if (minDays < 1) {
        return 'Within hours';
      } else {
        return `${minDays} business day${minDays > 1 ? 's' : ''}`;
      }
    } else {
      return `${minDays}-${maxDays} business days`;
    }
  }

  private async getProviderLogo(providerName: string): Promise<string> {
    // Dynamically generate domain from provider name
    const generateDomain = (name: string): string => {
      // Convert provider name to lowercase and replace spaces/special chars with nothing
      const cleanName = name.toLowerCase()
        .replace(/\s+/g, '')
        .replace(/[^a-z0-9]/g, '');
      
      // Add .com extension
      return `${cleanName}.com`;
    };

    const domain = generateDomain(providerName);
    
    try {
      // Use a CORS proxy to bypass browser restrictions
      const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(`https://logo.clearbit.com/${domain}?size=256`)}`;
      
      const response = await fetch(proxyUrl, {
        method: 'GET',
        headers: {
          'Accept': 'image/*',
        },
      });

      if (response.ok) {
        // Convert the image to base64 data URL
        const blob = await response.blob();
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
      }
    } catch (error) {
      console.warn(`Failed to fetch logo for ${providerName} (${domain}):`, error);
    }

    // Return empty string if logo fetch fails - no fallback logos
    return '';
  }

}

// Export singleton instance
export const wiseApi = new WiseApiClient();
