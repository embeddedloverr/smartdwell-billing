// Export all PDF templates
export { ModernInvoicePDF } from './ModernInvoicePDF';
export { ClassicInvoicePDF } from './ClassicInvoicePDF';
export { ColorfulInvoicePDF } from './ColorfulInvoicePDF';
export { CompactInvoicePDF } from './CompactInvoicePDF';

// Invoice data interface for PDF generation
export interface InvoiceItem {
    name: string;
    description?: string;
    hsnSac?: string;
    quantity: number;
    unit?: string;
    rate: number;
    gstRate: number;
    taxableAmount: number;
    cgst: number;
    sgst: number;
    igst: number;
    total: number;
}

export interface InvoiceData {
    invoiceNumber: string;
    invoiceDate: string;
    dueDate: string;
    company: {
        name: string;
        address: string;
        gstNumber?: string;
        phone?: string;
        email?: string;
    };
    customer: {
        name: string;
        address: string;
        gstNumber?: string;
        phone?: string;
    };
    placeOfSupply: string;
    items: InvoiceItem[];
    subtotal: number;
    totalCgst: number;
    totalSgst: number;
    totalIgst: number;
    grandTotal: number;
    bankDetails?: {
        bankName: string;
        accountNumber: string;
        ifscCode: string;
        accountHolder: string;
    };
    notes?: string;
    terms?: string;
    isInterState: boolean;
}

export type InvoiceTemplate = 'modern' | 'classic' | 'colorful' | 'compact';
