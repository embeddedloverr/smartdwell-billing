import {
    Document,
    Page,
    Text,
    View,
    StyleSheet,
} from '@react-pdf/renderer';
import { formatCurrency, numberToWords } from '@/lib/gst';

// Classic Template - Traditional formal layout
const classicStyles = StyleSheet.create({
    page: {
        padding: 50,
        fontSize: 10,
        lineHeight: 1.4,
        color: '#000000',
    },
    header: {
        textAlign: 'center',
        marginBottom: 20,
        paddingBottom: 15,
        borderBottomWidth: 2,
        borderBottomColor: '#000000',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 2,
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 14,
        marginBottom: 10,
    },
    invoiceMeta: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    metaBox: {
        width: '30%',
    },
    metaLabel: {
        fontWeight: 'bold',
        marginBottom: 2,
    },
    metaValue: {
        fontSize: 11,
    },
    addressSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 25,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#cccccc',
    },
    addressBox: {
        width: '48%',
        padding: 10,
        backgroundColor: '#f5f5f5',
    },
    addressTitle: {
        fontWeight: 'bold',
        fontSize: 11,
        marginBottom: 8,
        textTransform: 'uppercase',
        borderBottomWidth: 1,
        borderBottomColor: '#000000',
        paddingBottom: 3,
    },
    addressText: {
        fontSize: 10,
        marginBottom: 2,
    },
    table: {
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#000000',
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#000000',
        color: '#ffffff',
        fontWeight: 'bold',
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#cccccc',
    },
    tableCell: {
        padding: 8,
        borderRightWidth: 1,
        borderRightColor: '#cccccc',
    },
    tableCellLast: {
        borderRightWidth: 0,
    },
    col1: { width: '5%', textAlign: 'center' },
    col2: { width: '35%' },
    col3: { width: '10%', textAlign: 'center' },
    col4: { width: '10%', textAlign: 'center' },
    col5: { width: '15%', textAlign: 'right' },
    col6: { width: '10%', textAlign: 'center' },
    col7: { width: '15%', textAlign: 'right' },
    summarySection: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 10,
    },
    totalsBox: {
        width: '40%',
        borderWidth: 1,
        borderColor: '#000000',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#cccccc',
    },
    totalRowLast: {
        borderBottomWidth: 0,
        backgroundColor: '#000000',
        color: '#ffffff',
    },
    amountWords: {
        marginTop: 20,
        padding: 10,
        borderWidth: 1,
        borderColor: '#cccccc',
        fontStyle: 'italic',
    },
    footer: {
        position: 'absolute',
        bottom: 50,
        left: 50,
        right: 50,
        textAlign: 'center',
        fontSize: 8,
        color: '#666666',
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#cccccc',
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

export function ClassicInvoicePDF({ data }: { data: InvoiceData }) {
    return (
        <Document>
            <Page size="A4" style={classicStyles.page}>
                {/* Header */}
                <View style={classicStyles.header}>
                    <Text style={classicStyles.title}>{data.company.name}</Text>
                    <Text style={classicStyles.subtitle}>TAX INVOICE</Text>
                    {data.company.gstNumber && <Text>GSTIN: {data.company.gstNumber}</Text>}
                </View>

                {/* Invoice Meta */}
                <View style={classicStyles.invoiceMeta}>
                    <View style={classicStyles.metaBox}>
                        <Text style={classicStyles.metaLabel}>Invoice No:</Text>
                        <Text style={classicStyles.metaValue}>{data.invoiceNumber}</Text>
                    </View>
                    <View style={classicStyles.metaBox}>
                        <Text style={classicStyles.metaLabel}>Invoice Date:</Text>
                        <Text style={classicStyles.metaValue}>{data.invoiceDate}</Text>
                    </View>
                    <View style={classicStyles.metaBox}>
                        <Text style={classicStyles.metaLabel}>Due Date:</Text>
                        <Text style={classicStyles.metaValue}>{data.dueDate}</Text>
                    </View>
                </View>

                {/* Addresses */}
                <View style={classicStyles.addressSection}>
                    <View style={classicStyles.addressBox}>
                        <Text style={classicStyles.addressTitle}>Seller Details</Text>
                        <Text style={classicStyles.addressText}>{data.company.name}</Text>
                        <Text style={classicStyles.addressText}>{data.company.address}</Text>
                        {data.company.phone && <Text style={classicStyles.addressText}>Tel: {data.company.phone}</Text>}
                    </View>
                    <View style={classicStyles.addressBox}>
                        <Text style={classicStyles.addressTitle}>Buyer Details</Text>
                        <Text style={classicStyles.addressText}>{data.customer.name}</Text>
                        <Text style={classicStyles.addressText}>{data.customer.address}</Text>
                        {data.customer.gstNumber && <Text style={classicStyles.addressText}>GSTIN: {data.customer.gstNumber}</Text>}
                    </View>
                </View>

                {/* Items Table */}
                <View style={classicStyles.table}>
                    <View style={classicStyles.tableHeader}>
                        <Text style={[classicStyles.tableCell, classicStyles.col1]}>#</Text>
                        <Text style={[classicStyles.tableCell, classicStyles.col2]}>Item Description</Text>
                        <Text style={[classicStyles.tableCell, classicStyles.col3]}>HSN</Text>
                        <Text style={[classicStyles.tableCell, classicStyles.col4]}>Qty</Text>
                        <Text style={[classicStyles.tableCell, classicStyles.col5]}>Rate</Text>
                        <Text style={[classicStyles.tableCell, classicStyles.col6]}>GST%</Text>
                        <Text style={[classicStyles.tableCell, classicStyles.col7, classicStyles.tableCellLast]}>Amount</Text>
                    </View>
                    {data.items.map((item, index) => (
                        <View key={index} style={classicStyles.tableRow}>
                            <Text style={[classicStyles.tableCell, classicStyles.col1]}>{index + 1}</Text>
                            <Text style={[classicStyles.tableCell, classicStyles.col2]}>{item.name}</Text>
                            <Text style={[classicStyles.tableCell, classicStyles.col3]}>{item.hsnSac || '-'}</Text>
                            <Text style={[classicStyles.tableCell, classicStyles.col4]}>{item.quantity}</Text>
                            <Text style={[classicStyles.tableCell, classicStyles.col5]}>{formatCurrency(item.rate)}</Text>
                            <Text style={[classicStyles.tableCell, classicStyles.col6]}>{item.gstRate}%</Text>
                            <Text style={[classicStyles.tableCell, classicStyles.col7, classicStyles.tableCellLast]}>{formatCurrency(item.total)}</Text>
                        </View>
                    ))}
                </View>

                {/* Totals */}
                <View style={classicStyles.summarySection}>
                    <View style={classicStyles.totalsBox}>
                        <View style={classicStyles.totalRow}>
                            <Text>Subtotal</Text>
                            <Text>{formatCurrency(data.subtotal)}</Text>
                        </View>
                        {!data.isInterState ? (
                            <>
                                <View style={classicStyles.totalRow}>
                                    <Text>CGST</Text>
                                    <Text>{formatCurrency(data.totalCgst)}</Text>
                                </View>
                                <View style={classicStyles.totalRow}>
                                    <Text>SGST</Text>
                                    <Text>{formatCurrency(data.totalSgst)}</Text>
                                </View>
                            </>
                        ) : (
                            <View style={classicStyles.totalRow}>
                                <Text>IGST</Text>
                                <Text>{formatCurrency(data.totalIgst)}</Text>
                            </View>
                        )}
                        <View style={[classicStyles.totalRow, classicStyles.totalRowLast]}>
                            <Text style={{ fontWeight: 'bold' }}>GRAND TOTAL</Text>
                            <Text style={{ fontWeight: 'bold' }}>{formatCurrency(data.grandTotal)}</Text>
                        </View>
                    </View>
                </View>

                <View style={classicStyles.amountWords}>
                    <Text>Amount in Words: {numberToWords(data.grandTotal)}</Text>
                </View>

                <View style={classicStyles.footer}>
                    <Text>This is a computer generated invoice. E&OE</Text>
                </View>
            </Page>
        </Document>
    );
}

export default ClassicInvoicePDF;
