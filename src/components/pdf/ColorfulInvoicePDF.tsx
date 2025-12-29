import {
    Document,
    Page,
    Text,
    View,
    StyleSheet,
} from '@react-pdf/renderer';
import { formatCurrency, numberToWords } from '@/lib/gst';

// Colorful Template - Vibrant with brand colors
const colorfulStyles = StyleSheet.create({
    page: {
        padding: 0,
        fontSize: 10,
        lineHeight: 1.5,
        color: '#1e293b',
    },
    headerBand: {
        backgroundColor: '#7c3aed',
        padding: 30,
        paddingBottom: 40,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    logo: {
        width: 50,
        height: 50,
        backgroundColor: '#ffffff',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#7c3aed',
    },
    companyName: {
        color: '#ffffff',
        fontSize: 13,
        marginTop: 10,
    },
    invoiceLabel: {
        color: '#e9d5ff',
        fontSize: 12,
        textAlign: 'right',
        marginBottom: 5,
    },
    invoiceNumber: {
        color: '#ffffff',
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'right',
    },
    body: {
        padding: 30,
        paddingTop: 20,
    },
    infoCards: {
        flexDirection: 'row',
        marginTop: -50,
        marginBottom: 25,
        gap: 15,
    },
    infoCard: {
        flex: 1,
        backgroundColor: '#ffffff',
        padding: 15,
        borderRadius: 8,
        shadowColor: '#000000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    infoLabel: {
        color: '#7c3aed',
        fontWeight: 'bold',
        fontSize: 9,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 8,
    },
    infoText: {
        fontSize: 10,
        color: '#475569',
        marginBottom: 2,
    },
    dateRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        padding: 15,
        backgroundColor: '#f8fafc',
        borderRadius: 8,
    },
    dateItem: {
        alignItems: 'center',
    },
    dateLabel: {
        fontSize: 9,
        color: '#94a3b8',
        marginBottom: 3,
    },
    dateValue: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    table: {
        marginBottom: 20,
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#7c3aed',
        color: '#ffffff',
        fontWeight: 'bold',
        padding: 12,
        fontSize: 9,
    },
    tableRow: {
        flexDirection: 'row',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    tableRowAlt: {
        backgroundColor: '#faf5ff',
    },
    col1: { width: '5%' },
    col2: { width: '35%' },
    col3: { width: '15%', textAlign: 'center' },
    col4: { width: '15%', textAlign: 'right' },
    col5: { width: '15%', textAlign: 'center' },
    col6: { width: '15%', textAlign: 'right' },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    totals: {
        width: '45%',
        backgroundColor: '#f8fafc',
        borderRadius: 8,
        padding: 15,
    },
    totalLine: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    totalLineFinal: {
        paddingVertical: 12,
        marginTop: 5,
        backgroundColor: '#7c3aed',
        borderRadius: 6,
        paddingHorizontal: 12,
        borderBottomWidth: 0,
    },
    totalLabel: {
        color: '#64748b',
    },
    totalValue: {
        fontWeight: 'bold',
    },
    totalFinalLabel: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    totalFinalValue: {
        color: '#ffffff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    amountWords: {
        marginTop: 15,
        padding: 12,
        backgroundColor: '#fef3c7',
        borderRadius: 6,
        borderLeftWidth: 4,
        borderLeftColor: '#f59e0b',
        fontSize: 9,
        fontStyle: 'italic',
        color: '#78350f',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#7c3aed',
        padding: 15,
        flexDirection: 'row',
        justifyContent: 'center',
    },
    footerText: {
        color: '#e9d5ff',
        fontSize: 8,
        textAlign: 'center',
    },
});

interface InvoiceItem {
    name: string;
    hsnSac?: string;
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
    dueDate: string;
    company: {
        name: string;
        address: string;
        gstNumber?: string;
        phone?: string;
    };
    customer: {
        name: string;
        address: string;
        gstNumber?: string;
    };
    placeOfSupply: string;
    items: InvoiceItem[];
    subtotal: number;
    totalCgst: number;
    totalSgst: number;
    totalIgst: number;
    grandTotal: number;
    isInterState: boolean;
}

export function ColorfulInvoicePDF({ data }: { data: InvoiceData }) {
    return (
        <Document>
            <Page size="A4" style={colorfulStyles.page}>
                {/* Header Band */}
                <View style={colorfulStyles.headerBand}>
                    <View style={colorfulStyles.headerContent}>
                        <View>
                            <View style={colorfulStyles.logo}>
                                <Text style={colorfulStyles.logoText}>S</Text>
                            </View>
                            <Text style={colorfulStyles.companyName}>{data.company.name}</Text>
                        </View>
                        <View>
                            <Text style={colorfulStyles.invoiceLabel}>TAX INVOICE</Text>
                            <Text style={colorfulStyles.invoiceNumber}>{data.invoiceNumber}</Text>
                        </View>
                    </View>
                </View>

                {/* Body */}
                <View style={colorfulStyles.body}>
                    {/* Info Cards */}
                    <View style={colorfulStyles.infoCards}>
                        <View style={colorfulStyles.infoCard}>
                            <Text style={colorfulStyles.infoLabel}>From</Text>
                            <Text style={colorfulStyles.infoText}>{data.company.name}</Text>
                            <Text style={colorfulStyles.infoText}>{data.company.address}</Text>
                            {data.company.gstNumber && <Text style={colorfulStyles.infoText}>GSTIN: {data.company.gstNumber}</Text>}
                        </View>
                        <View style={colorfulStyles.infoCard}>
                            <Text style={colorfulStyles.infoLabel}>Bill To</Text>
                            <Text style={colorfulStyles.infoText}>{data.customer.name}</Text>
                            <Text style={colorfulStyles.infoText}>{data.customer.address}</Text>
                            {data.customer.gstNumber && <Text style={colorfulStyles.infoText}>GSTIN: {data.customer.gstNumber}</Text>}
                        </View>
                    </View>

                    {/* Date Row */}
                    <View style={colorfulStyles.dateRow}>
                        <View style={colorfulStyles.dateItem}>
                            <Text style={colorfulStyles.dateLabel}>Invoice Date</Text>
                            <Text style={colorfulStyles.dateValue}>{data.invoiceDate}</Text>
                        </View>
                        <View style={colorfulStyles.dateItem}>
                            <Text style={colorfulStyles.dateLabel}>Due Date</Text>
                            <Text style={colorfulStyles.dateValue}>{data.dueDate}</Text>
                        </View>
                        <View style={colorfulStyles.dateItem}>
                            <Text style={colorfulStyles.dateLabel}>Place of Supply</Text>
                            <Text style={colorfulStyles.dateValue}>{data.placeOfSupply}</Text>
                        </View>
                    </View>

                    {/* Table */}
                    <View style={colorfulStyles.table}>
                        <View style={colorfulStyles.tableHeader}>
                            <Text style={colorfulStyles.col1}>#</Text>
                            <Text style={colorfulStyles.col2}>Description</Text>
                            <Text style={colorfulStyles.col3}>Qty × Rate</Text>
                            <Text style={colorfulStyles.col4}>Taxable</Text>
                            <Text style={colorfulStyles.col5}>GST</Text>
                            <Text style={colorfulStyles.col6}>Total</Text>
                        </View>
                        {data.items.map((item, index) => (
                            <View key={index} style={[colorfulStyles.tableRow, index % 2 === 1 && colorfulStyles.tableRowAlt]}>
                                <Text style={colorfulStyles.col1}>{index + 1}</Text>
                                <Text style={colorfulStyles.col2}>{item.name}</Text>
                                <Text style={colorfulStyles.col3}>{item.quantity} × {formatCurrency(item.rate)}</Text>
                                <Text style={colorfulStyles.col4}>{formatCurrency(item.quantity * item.rate)}</Text>
                                <Text style={colorfulStyles.col5}>{item.gstRate}%</Text>
                                <Text style={colorfulStyles.col6}>{formatCurrency(item.total)}</Text>
                            </View>
                        ))}
                    </View>

                    {/* Totals */}
                    <View style={colorfulStyles.summaryRow}>
                        <View style={colorfulStyles.totals}>
                            <View style={colorfulStyles.totalLine}>
                                <Text style={colorfulStyles.totalLabel}>Subtotal</Text>
                                <Text style={colorfulStyles.totalValue}>{formatCurrency(data.subtotal)}</Text>
                            </View>
                            {!data.isInterState ? (
                                <>
                                    <View style={colorfulStyles.totalLine}>
                                        <Text style={colorfulStyles.totalLabel}>CGST</Text>
                                        <Text>{formatCurrency(data.totalCgst)}</Text>
                                    </View>
                                    <View style={colorfulStyles.totalLine}>
                                        <Text style={colorfulStyles.totalLabel}>SGST</Text>
                                        <Text>{formatCurrency(data.totalSgst)}</Text>
                                    </View>
                                </>
                            ) : (
                                <View style={colorfulStyles.totalLine}>
                                    <Text style={colorfulStyles.totalLabel}>IGST</Text>
                                    <Text>{formatCurrency(data.totalIgst)}</Text>
                                </View>
                            )}
                            <View style={colorfulStyles.totalLineFinal}>
                                <Text style={colorfulStyles.totalFinalLabel}>Grand Total</Text>
                                <Text style={colorfulStyles.totalFinalValue}>{formatCurrency(data.grandTotal)}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={colorfulStyles.amountWords}>
                        <Text>💰 {numberToWords(data.grandTotal)}</Text>
                    </View>
                </View>

                {/* Footer */}
                <View style={colorfulStyles.footer}>
                    <Text style={colorfulStyles.footerText}>Thank you for your business! | Generated by Smartdwell Billing</Text>
                </View>
            </Page>
        </Document>
    );
}

export default ColorfulInvoicePDF;
