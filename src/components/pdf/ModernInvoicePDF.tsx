import {
    Document,
    Page,
    Text,
    View,
    StyleSheet,
    Font,
} from '@react-pdf/renderer';
import { formatCurrency, numberToWords } from '@/lib/gst';

// Register fonts (optional - uses default if not available)
Font.register({
    family: 'Roboto',
    fonts: [
        { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Me5Q.ttf', fontWeight: 400 },
        { src: 'https://fonts.gstatic.com/s/roboto/v30/KFOlCnqEu92Fr1MmWUlvAw.ttf', fontWeight: 700 },
    ],
});

// Modern Template Styles
const modernStyles = StyleSheet.create({
    page: {
        padding: 40,
        fontFamily: 'Roboto',
        fontSize: 10,
        lineHeight: 1.5,
        color: '#1a1a2e',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
        paddingBottom: 20,
        borderBottomWidth: 2,
        borderBottomColor: '#6366f1',
    },
    logo: {
        fontSize: 24,
        fontWeight: 700,
        color: '#6366f1',
    },
    companyName: {
        fontSize: 12,
        marginTop: 4,
        color: '#64748b',
    },
    invoiceTitle: {
        fontSize: 28,
        fontWeight: 700,
        color: '#1a1a2e',
        textAlign: 'right',
    },
    invoiceNumber: {
        fontSize: 12,
        color: '#64748b',
        textAlign: 'right',
        marginTop: 4,
    },
    infoSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    infoBox: {
        width: '48%',
    },
    infoLabel: {
        fontSize: 10,
        fontWeight: 700,
        color: '#6366f1',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    infoText: {
        fontSize: 10,
        color: '#374151',
        marginBottom: 2,
    },
    table: {
        marginTop: 10,
        marginBottom: 20,
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#6366f1',
        color: '#ffffff',
        fontWeight: 700,
        padding: 10,
        fontSize: 9,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
        padding: 10,
    },
    tableRowAlt: {
        backgroundColor: '#f3f4f6',
    },
    col1: { width: '5%' },
    col2: { width: '30%' },
    col3: { width: '10%', textAlign: 'center' },
    col4: { width: '12%', textAlign: 'center' },
    col5: { width: '13%', textAlign: 'right' },
    col6: { width: '10%', textAlign: 'center' },
    col7: { width: '10%', textAlign: 'right' },
    col8: { width: '10%', textAlign: 'right' },
    summarySection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    bankDetails: {
        width: '50%',
        padding: 15,
        backgroundColor: '#f8fafc',
        borderRadius: 4,
    },
    totals: {
        width: '40%',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 4,
        paddingHorizontal: 10,
    },
    totalLabel: {
        color: '#64748b',
    },
    totalValue: {
        fontWeight: 700,
    },
    grandTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#6366f1',
        color: '#ffffff',
        padding: 12,
        marginTop: 8,
        borderRadius: 4,
    },
    grandTotalLabel: {
        fontWeight: 700,
        fontSize: 12,
    },
    grandTotalValue: {
        fontWeight: 700,
        fontSize: 14,
    },
    amountWords: {
        marginTop: 15,
        padding: 10,
        backgroundColor: '#f8fafc',
        borderRadius: 4,
        fontSize: 9,
        fontStyle: 'italic',
        color: '#64748b',
    },
    footer: {
        position: 'absolute',
        bottom: 40,
        left: 40,
        right: 40,
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        paddingTop: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    footerText: {
        fontSize: 8,
        color: '#94a3b8',
    },
    signatureBox: {
        width: 150,
        textAlign: 'center',
    },
    signatureLine: {
        borderTopWidth: 1,
        borderTopColor: '#94a3b8',
        marginTop: 40,
        paddingTop: 5,
        fontSize: 9,
        color: '#64748b',
    },
    terms: {
        marginTop: 30,
        padding: 15,
        backgroundColor: '#fffbeb',
        borderRadius: 4,
        borderLeftWidth: 3,
        borderLeftColor: '#f59e0b',
    },
    termsTitle: {
        fontWeight: 700,
        marginBottom: 5,
        color: '#92400e',
    },
    termsText: {
        fontSize: 8,
        color: '#78350f',
        lineHeight: 1.6,
    },
});

interface InvoiceItem {
    name: string;
    description?: string;
    hsnSac?: string;
    quantity: number;
    rate: number;
    gstRate: number;
    taxableAmount: number;
    cgst: number;
    sgst: number;
    igst: number;
    total: number;
}

interface InvoiceData {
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

export function ModernInvoicePDF({ data }: { data: InvoiceData }) {
    return (
        <Document>
            <Page size="A4" style={modernStyles.page}>
                {/* Header */}
                <View style={modernStyles.header}>
                    <View>
                        <Text style={modernStyles.logo}>S</Text>
                        <Text style={modernStyles.companyName}>{data.company.name}</Text>
                    </View>
                    <View>
                        <Text style={modernStyles.invoiceTitle}>TAX INVOICE</Text>
                        <Text style={modernStyles.invoiceNumber}>{data.invoiceNumber}</Text>
                    </View>
                </View>

                {/* Info Section */}
                <View style={modernStyles.infoSection}>
                    <View style={modernStyles.infoBox}>
                        <Text style={modernStyles.infoLabel}>Bill From</Text>
                        <Text style={modernStyles.infoText}>{data.company.name}</Text>
                        <Text style={modernStyles.infoText}>{data.company.address}</Text>
                        {data.company.gstNumber && <Text style={modernStyles.infoText}>GSTIN: {data.company.gstNumber}</Text>}
                        {data.company.phone && <Text style={modernStyles.infoText}>Phone: {data.company.phone}</Text>}
                    </View>
                    <View style={modernStyles.infoBox}>
                        <Text style={modernStyles.infoLabel}>Bill To</Text>
                        <Text style={modernStyles.infoText}>{data.customer.name}</Text>
                        <Text style={modernStyles.infoText}>{data.customer.address}</Text>
                        {data.customer.gstNumber && <Text style={modernStyles.infoText}>GSTIN: {data.customer.gstNumber}</Text>}
                    </View>
                </View>

                <View style={modernStyles.infoSection}>
                    <View style={modernStyles.infoBox}>
                        <Text style={modernStyles.infoText}>Invoice Date: {data.invoiceDate}</Text>
                        <Text style={modernStyles.infoText}>Due Date: {data.dueDate}</Text>
                    </View>
                    <View style={modernStyles.infoBox}>
                        <Text style={modernStyles.infoText}>Place of Supply: {data.placeOfSupply}</Text>
                    </View>
                </View>

                {/* Items Table */}
                <View style={modernStyles.table}>
                    <View style={modernStyles.tableHeader}>
                        <Text style={modernStyles.col1}>#</Text>
                        <Text style={modernStyles.col2}>Description</Text>
                        <Text style={modernStyles.col3}>HSN/SAC</Text>
                        <Text style={modernStyles.col4}>Qty</Text>
                        <Text style={modernStyles.col5}>Rate</Text>
                        <Text style={modernStyles.col6}>GST</Text>
                        <Text style={modernStyles.col7}>Tax</Text>
                        <Text style={modernStyles.col8}>Total</Text>
                    </View>
                    {data.items.map((item, index) => (
                        <View key={index} style={[modernStyles.tableRow, index % 2 === 1 && modernStyles.tableRowAlt]}>
                            <Text style={modernStyles.col1}>{index + 1}</Text>
                            <Text style={modernStyles.col2}>{item.name}</Text>
                            <Text style={modernStyles.col3}>{item.hsnSac || '-'}</Text>
                            <Text style={modernStyles.col4}>{item.quantity}</Text>
                            <Text style={modernStyles.col5}>{formatCurrency(item.rate)}</Text>
                            <Text style={modernStyles.col6}>{item.gstRate}%</Text>
                            <Text style={modernStyles.col7}>{formatCurrency(data.isInterState ? item.igst : item.cgst + item.sgst)}</Text>
                            <Text style={modernStyles.col8}>{formatCurrency(item.total)}</Text>
                        </View>
                    ))}
                </View>

                {/* Summary */}
                <View style={modernStyles.summarySection}>
                    {data.bankDetails && (
                        <View style={modernStyles.bankDetails}>
                            <Text style={modernStyles.infoLabel}>Bank Details</Text>
                            <Text style={modernStyles.infoText}>Bank: {data.bankDetails.bankName}</Text>
                            <Text style={modernStyles.infoText}>A/C No: {data.bankDetails.accountNumber}</Text>
                            <Text style={modernStyles.infoText}>IFSC: {data.bankDetails.ifscCode}</Text>
                            <Text style={modernStyles.infoText}>Name: {data.bankDetails.accountHolder}</Text>
                        </View>
                    )}
                    <View style={modernStyles.totals}>
                        <View style={modernStyles.totalRow}>
                            <Text style={modernStyles.totalLabel}>Subtotal</Text>
                            <Text style={modernStyles.totalValue}>{formatCurrency(data.subtotal)}</Text>
                        </View>
                        {!data.isInterState ? (
                            <>
                                <View style={modernStyles.totalRow}>
                                    <Text style={modernStyles.totalLabel}>CGST</Text>
                                    <Text>{formatCurrency(data.totalCgst)}</Text>
                                </View>
                                <View style={modernStyles.totalRow}>
                                    <Text style={modernStyles.totalLabel}>SGST</Text>
                                    <Text>{formatCurrency(data.totalSgst)}</Text>
                                </View>
                            </>
                        ) : (
                            <View style={modernStyles.totalRow}>
                                <Text style={modernStyles.totalLabel}>IGST</Text>
                                <Text>{formatCurrency(data.totalIgst)}</Text>
                            </View>
                        )}
                        <View style={modernStyles.grandTotal}>
                            <Text style={modernStyles.grandTotalLabel}>Grand Total</Text>
                            <Text style={modernStyles.grandTotalValue}>{formatCurrency(data.grandTotal)}</Text>
                        </View>
                    </View>
                </View>

                <Text style={modernStyles.amountWords}>
                    Amount in Words: {numberToWords(data.grandTotal)}
                </Text>

                {/* Terms */}
                {data.terms && (
                    <View style={modernStyles.terms}>
                        <Text style={modernStyles.termsTitle}>Terms & Conditions</Text>
                        <Text style={modernStyles.termsText}>{data.terms}</Text>
                    </View>
                )}

                {/* Footer */}
                <View style={modernStyles.footer}>
                    <Text style={modernStyles.footerText}>
                        This is a computer generated invoice and does not require a signature.
                    </Text>
                    <View style={modernStyles.signatureBox}>
                        <Text style={modernStyles.signatureLine}>Authorized Signatory</Text>
                    </View>
                </View>
            </Page>
        </Document>
    );
}

export default ModernInvoicePDF;
