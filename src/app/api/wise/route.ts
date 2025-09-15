import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Get query parameters for the comparisons endpoint
    const sourceCurrency = searchParams.get('sourceCurrency');
    const targetCurrency = searchParams.get('targetCurrency');
    const sendAmount = searchParams.get('sendAmount');

    if (!sourceCurrency || !targetCurrency || !sendAmount) {
      return NextResponse.json(
        { error: 'sourceCurrency, targetCurrency, and sendAmount parameters are required' },
        { status: 400 }
      );
    }

    // Build the comparisons endpoint URL with query parameters
    const url = `https://api.wise.com/v4/comparisons/?sourceCurrency=${sourceCurrency}&targetCurrency=${targetCurrency}&sendAmount=${sendAmount}`;
    console.log('Making request to Wise API:', url);
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: `Wise API error: ${response.status} ${response.statusText}`, details: errorText },
        { status: response.status }
      );
    }

    const result = await response.json();
    return NextResponse.json(result);

  } catch (error) {
    console.error('Wise API proxy error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
