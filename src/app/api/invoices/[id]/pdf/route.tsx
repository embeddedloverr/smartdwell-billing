import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Invoice from '@/models/Invoice';
import Organization from '@/models/Organization';
import { renderToBuffer } from '@react-pdf/renderer';
import {
    ModernInvoicePDF,
    ClassicInvoicePDF,
    ColorfulInvoicePDF,
    CompactInvoicePDF,
    InvoiceData
} from '@/components/pdf';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const { id } = await params;
        const { searchParams } = new URL(request.url);
        const template = (searchParams.get('template') || 'modern') as 'modern' | 'classic' | 'colorful' | 'compact';

        // Fetch invoice with customer details
        const invoice = await Invoice.findById(id).populate('customer').lean();
        if (!invoice) {
            return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
        }

        // Fetch organization
        const org = await Organization.findById(invoice.organization).lean();
        if (!org) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        // Prepare invoice data for PDF
        const invoiceData: InvoiceData = {
            invoiceNumber: invoice.invoiceNumber,
            invoiceDate: new Date(invoice.invoiceDate).toLocaleDateString('en-IN'),
            dueDate: new Date(invoice.dueDate).toLocaleDateString('en-IN'),
            company: {
                name: org.name,
                address: `${org.address?.line1 || ''}, ${org.address?.city || ''}, ${org.address?.state || ''} - ${org.address?.pincode || ''}`,
                gstNumber: org.gstNumber,
                phone: org.phone,
                email: org.email,
            },
            customer: {
                name: invoice.customerName || invoice.customer?.name || '',
                address: invoice.customerAddress || '',
                gstNumber: invoice.customerGST || invoice.customer?.gstNumber,
                phone: invoice.customer?.phone,
            },
            placeOfSupply: invoice.placeOfSupply || '',
            items: invoice.items.map((item: {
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
            }) => ({
                name: item.name,
                description: item.description,
                hsnSac: item.hsnSac,
                quantity: item.quantity,
                unit: item.unit,
                rate: item.rate,
                gstRate: item.gstRate,
                taxableAmount: item.taxableAmount,
                cgst: item.cgst,
                sgst: item.sgst,
                igst: item.igst,
                total: item.total,
            })),
            subtotal: invoice.totalTaxableAmount || invoice.subtotal,
            totalCgst: invoice.totalCgst,
            totalSgst: invoice.totalSgst,
            totalIgst: invoice.totalIgst,
            grandTotal: invoice.grandTotal,
            bankDetails: org.bankDetails?.[0] ? {
                bankName: org.bankDetails[0].bankName,
                accountNumber: org.bankDetails[0].accountNumber,
                ifscCode: org.bankDetails[0].ifscCode,
                accountHolder: org.bankDetails[0].accountHolder,
            } : undefined,
            notes: invoice.notes,
            terms: invoice.terms || org.termsAndConditions,
            isInterState: invoice.totalIgst > 0,
        };

        // Select template component
        let PDFComponent;
        switch (template) {
            case 'classic':
                PDFComponent = ClassicInvoicePDF;
                break;
            case 'colorful':
                PDFComponent = ColorfulInvoicePDF;
                break;
            case 'compact':
                PDFComponent = CompactInvoicePDF;
                break;
            default:
                PDFComponent = ModernInvoicePDF;
        }

        // Generate PDF
        const pdfBuffer = await renderToBuffer(<PDFComponent data={invoiceData} />);

        // Return PDF response
        return new NextResponse(pdfBuffer, {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="${invoice.invoiceNumber}.pdf"`,
            },
        });
    } catch (error) {
        console.error('PDF generation error:', error);
        return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
    }
}
