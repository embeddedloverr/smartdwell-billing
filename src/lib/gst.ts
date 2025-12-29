// GST Calculation Utilities for Indian Billing

export const GST_RATES = [0, 5, 12, 18, 28] as const;
export type GSTRate = typeof GST_RATES[number];

// Indian State Codes for GST
export const STATE_CODES: Record<string, string> = {
    '01': 'Jammu and Kashmir',
    '02': 'Himachal Pradesh',
    '03': 'Punjab',
    '04': 'Chandigarh',
    '05': 'Uttarakhand',
    '06': 'Haryana',
    '07': 'Delhi',
    '08': 'Rajasthan',
    '09': 'Uttar Pradesh',
    '10': 'Bihar',
    '11': 'Sikkim',
    '12': 'Arunachal Pradesh',
    '13': 'Nagaland',
    '14': 'Manipur',
    '15': 'Mizoram',
    '16': 'Tripura',
    '17': 'Meghalaya',
    '18': 'Assam',
    '19': 'West Bengal',
    '20': 'Jharkhand',
    '21': 'Odisha',
    '22': 'Chhattisgarh',
    '23': 'Madhya Pradesh',
    '24': 'Gujarat',
    '26': 'Dadra and Nagar Haveli and Daman and Diu',
    '27': 'Maharashtra',
    '28': 'Andhra Pradesh (Old)',
    '29': 'Karnataka',
    '30': 'Goa',
    '31': 'Lakshadweep',
    '32': 'Kerala',
    '33': 'Tamil Nadu',
    '34': 'Puducherry',
    '35': 'Andaman and Nicobar Islands',
    '36': 'Telangana',
    '37': 'Andhra Pradesh',
    '38': 'Ladakh',
};

// Validate GST Number format
export function validateGSTNumber(gst: string): boolean {
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstRegex.test(gst.toUpperCase());
}

// Extract state code from GST Number
export function getStateFromGST(gst: string): string {
    if (!gst || gst.length < 2) return '';
    return gst.substring(0, 2);
}

// Get state name from state code
export function getStateName(stateCode: string): string {
    return STATE_CODES[stateCode] || 'Unknown';
}

// Determine if transaction is inter-state or intra-state
export function isInterState(sellerStateCode: string, buyerStateCode: string): boolean {
    return sellerStateCode !== buyerStateCode;
}

interface GSTBreakdown {
    taxableAmount: number;
    cgst: number;
    sgst: number;
    igst: number;
    totalTax: number;
    totalAmount: number;
    gstRate: number;
}

// Calculate GST for an item
export function calculateGST(
    amount: number,
    gstRate: GSTRate,
    sellerStateCode: string,
    buyerStateCode: string
): GSTBreakdown {
    const taxableAmount = amount;
    const isInterStateTransaction = isInterState(sellerStateCode, buyerStateCode);

    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    const totalTaxAmount = (taxableAmount * gstRate) / 100;

    if (isInterStateTransaction) {
        // IGST for inter-state
        igst = totalTaxAmount;
    } else {
        // CGST + SGST for intra-state (split 50-50)
        cgst = totalTaxAmount / 2;
        sgst = totalTaxAmount / 2;
    }

    return {
        taxableAmount: round(taxableAmount),
        cgst: round(cgst),
        sgst: round(sgst),
        igst: round(igst),
        totalTax: round(totalTaxAmount),
        totalAmount: round(taxableAmount + totalTaxAmount),
        gstRate,
    };
}

// Round to 2 decimal places
export function round(num: number): number {
    return Math.round((num + Number.EPSILON) * 100) / 100;
}

// Format currency in Indian format
export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

// Convert number to words (Indian system)
const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function convertToWords(num: number): string {
    if (num === 0) return 'Zero';
    if (num < 20) return ones[num];
    if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + ones[num % 10] : '');
    if (num < 1000) return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 ? ' ' + convertToWords(num % 100) : '');
    if (num < 100000) return convertToWords(Math.floor(num / 1000)) + ' Thousand' + (num % 1000 ? ' ' + convertToWords(num % 1000) : '');
    if (num < 10000000) return convertToWords(Math.floor(num / 100000)) + ' Lakh' + (num % 100000 ? ' ' + convertToWords(num % 100000) : '');
    return convertToWords(Math.floor(num / 10000000)) + ' Crore' + (num % 10000000 ? ' ' + convertToWords(num % 10000000) : '');
}

export function numberToWords(amount: number): string {
    const rupees = Math.floor(amount);
    const paise = Math.round((amount - rupees) * 100);

    let result = 'Rupees ' + convertToWords(rupees);

    if (paise > 0) {
        result += ' and ' + convertToWords(paise) + ' Paise';
    }

    return result + ' Only';
}

// Calculate discount
export function calculateDiscount(
    amount: number,
    discountType: 'percentage' | 'amount',
    discountValue: number
): number {
    if (discountType === 'percentage') {
        return round((amount * discountValue) / 100);
    }
    return round(Math.min(discountValue, amount));
}

// Calculate line item total
export interface LineItemInput {
    quantity: number;
    rate: number;
    discountType?: 'percentage' | 'amount';
    discountValue?: number;
    gstRate: GSTRate;
}

export interface LineItemCalculation {
    quantity: number;
    rate: number;
    grossAmount: number;
    discountAmount: number;
    taxableAmount: number;
    cgst: number;
    sgst: number;
    igst: number;
    totalTax: number;
    total: number;
    gstRate: number;
}

export function calculateLineItem(
    item: LineItemInput,
    sellerStateCode: string,
    buyerStateCode: string
): LineItemCalculation {
    const grossAmount = round(item.quantity * item.rate);
    const discountAmount = item.discountValue
        ? calculateDiscount(grossAmount, item.discountType || 'amount', item.discountValue)
        : 0;
    const taxableAmount = round(grossAmount - discountAmount);

    const gst = calculateGST(taxableAmount, item.gstRate, sellerStateCode, buyerStateCode);

    return {
        quantity: item.quantity,
        rate: item.rate,
        grossAmount,
        discountAmount,
        taxableAmount,
        cgst: gst.cgst,
        sgst: gst.sgst,
        igst: gst.igst,
        totalTax: gst.totalTax,
        total: gst.totalAmount,
        gstRate: gst.gstRate,
    };
}
