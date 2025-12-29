import {
    Document,
    Page,
    Text,
    View,
    StyleSheet,
} from '@react-pdf/renderer';
import { formatCurrency } from '@/lib/gst';

// Compact Template - For thermal printing / A5
const compactStyles = StyleSheet.create({
    page: {
        padding: 20,
        fontSize: 8,
        lineHeight: 1.3,
        color: '#000000',
    },
    header: {
        textAlign: 'center',
        marginBottom: 10,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#000000',
        borderBottomStyle: 'dashed',
    },
    companyName: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    companyDetails: {
        fontSize: 7,
        color: '#333333',
    },
    invoiceTitle: {
        fontSize: 10,
        fontWeight: 'bold',
        marginTop: 6,
        textTransform: 'uppercase',
    },
    metaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 2,
    },
    customerSection: {
        marginVertical: 8,
        paddingVertical: 6,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#000000',
        borderStyle: 'dashed',
    },
    customerName: {
        fontWeight: 'bold',
        marginBottom: 2,
    },
    table: {
        marginVertical: 8,
    },
    tableHeader: {
        flexDirection: 'row',
        fontWeight: 'bold',
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: '#000000',
        marginBottom: 4,
    },
    tableRow: {
        flexDirection: 'row',
        paddingVertical: 3,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e5e5',
        borderBottomStyle: 'dotted',
    },
    col1: { width: '40%' },
    col2: { width: '15%', textAlign: 'center' },
    col3: { width: '20%', textAlign: 'right' },
    col4: { width: '25%', textAlign: 'right' },
    divider: {
        borderBottomWidth: 1,
        borderBottomColor: '#000000',
        marginVertical: 6,
    },
    totalsSection: {
        marginTop: 6,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 2,
    },
    grandTotalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 4,
        marginTop: 4,
        borderTopWidth: 1,
        borderTopColor: '#000000',
        borderTopStyle: 'dashed',
        fontWeight: 'bold',
        fontSize: 10,
    },
    footer: {
        marginTop: 15,
        textAlign: 'center',
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#000000',
        borderTopStyle: 'dashed',
    },
    footerText: {
        fontSize: 7,
        color: '#666666',
        marginBottom: 2,
    },
    qrPlaceholder: {
        width: 60,
        height: 60,
        backgroundColor: '#f0f0f0',
        alignSelf: 'center',
        marginTop: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    qrText: {
        fontSize: 6,
        color: '#999999',
    },
});

interface InvoiceItem {
    name: string;
    quantity: number;
    rate: number;
    gstRate: number;
    total: number;
    cgst: number;
    sgst: number;
    igst: number;
}

interface InvoiceData {
    invoiceNumber: string;
    invoiceDate: string;
    company: {
        name: string;
        address: string;
        gstNumber?: string;
        phone?: string;
    };
    customer: {
        name: string;
        gstNumber?: string;
    };
    items: InvoiceItem[];
    subtotal: number;
    totalCgst: number;
    totalSgst: number;
    totalIgst: number;
    grandTotal: number;
    isInterState: boolean;
}

export function CompactInvoicePDF({ data }: { data: InvoiceData }) {
    const totalTax = data.isInterState ? data.totalIgst : data.totalCgst + data.totalSgst;

    return (
        <Document>
            <Page size="A5" style={compactStyles.page}>
                {/* Header */}
                <View style={compactStyles.header}>
                    <Text style={compactStyles.companyName}>{data.company.name}</Text>
                    <Text style={compactStyles.companyDetails}>{data.company.address}</Text>
                    {data.company.gstNumber && (
                        <Text style={compactStyles.companyDetails}>GSTIN: {data.company.gstNumber}</Text>
                    )}
                    {data.company.phone && (
                        <Text style={compactStyles.companyDetails}>Ph: {data.company.phone}</Text>
                    )}
                    <Text style={compactStyles.invoiceTitle}>TAX INVOICE</Text>
                </View>

                {/* Meta */}
                <View style={compactStyles.metaRow}>
                    <Text>Invoice: {data.invoiceNumber}</Text>
                    <Text>Date: {data.invoiceDate}</Text>
                </View>

                {/* Customer */}
                <View style={compactStyles.customerSection}>
                    <Text style={compactStyles.customerName}>{data.customer.name}</Text>
                    {data.customer.gstNumber && <Text>GSTIN: {data.customer.gstNumber}</Text>}
                </View>

                {/* Items */}
                <View style={compactStyles.table}>
                    <View style={compactStyles.tableHeader}>
                        <Text style={compactStyles.col1}>Item</Text>
                        <Text style={compactStyles.col2}>Qty</Text>
                        <Text style={compactStyles.col3}>Rate</Text>
                        <Text style={compactStyles.col4}>Amount</Text>
                    </View>
                    {data.items.map((item, index) => (
                        <View key={index} style={compactStyles.tableRow}>
                            <Text style={compactStyles.col1}>{item.name}</Text>
                            <Text style={compactStyles.col2}>{item.quantity}</Text>
                            <Text style={compactStyles.col3}>{formatCurrency(item.rate)}</Text>
                            <Text style={compactStyles.col4}>{formatCurrency(item.total)}</Text>
                        </View>
                    ))}
                </View>

                {/* Totals */}
                <View style={compactStyles.divider}></View>
                <View style={compactStyles.totalsSection}>
                    <View style={compactStyles.totalRow}>
                        <Text>Subtotal</Text>
                        <Text>{formatCurrency(data.subtotal)}</Text>
                    </View>
                    {!data.isInterState ? (
                        <>
                            <View style={compactStyles.totalRow}>
                                <Text>CGST</Text>
                                <Text>{formatCurrency(data.totalCgst)}</Text>
                            </View>
                            <View style={compactStyles.totalRow}>
                                <Text>SGST</Text>
                                <Text>{formatCurrency(data.totalSgst)}</Text>
                            </View>
                        </>
                    ) : (
                        <View style={compactStyles.totalRow}>
                            <Text>IGST</Text>
                            <Text>{formatCurrency(data.totalIgst)}</Text>
                        </View>
                    )}
                    <View style={compactStyles.grandTotalRow}>
                        <Text>TOTAL</Text>
                        <Text>{formatCurrency(data.grandTotal)}</Text>
                    </View>
                </View>

                {/* Footer */}
                <View style={compactStyles.footer}>
                    <Text style={compactStyles.footerText}>Thank you for your business!</Text>
                    <Text style={compactStyles.footerText}>This is a computer generated invoice</Text>
                    <View style={compactStyles.qrPlaceholder}>
                        <Text style={compactStyles.qrText}>QR Code</Text>
                    </View>
                </View>
            </Page>
        </Document>
    );
}

export default CompactInvoicePDF;
