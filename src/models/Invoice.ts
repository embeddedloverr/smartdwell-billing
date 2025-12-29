import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IInvoiceItem {
    product?: mongoose.Types.ObjectId;
    name: string;
    description?: string;
    hsnSac?: string;
    quantity: number;
    unit: string;
    rate: number;
    discount?: {
        type: 'percentage' | 'amount';
        value: number;
    };
    taxableAmount: number;
    gstRate: number;
    cgst: number;
    sgst: number;
    igst: number;
    cess: number;
    total: number;
}

export interface IInvoice extends Document {
    _id: mongoose.Types.ObjectId;
    organization: mongoose.Types.ObjectId;
    invoiceNumber: string;
    invoiceType: 'tax_invoice' | 'proforma' | 'credit_note' | 'debit_note';
    customer: mongoose.Types.ObjectId;
    customerName: string;
    customerGST?: string;
    customerAddress?: string;
    customerStateCode?: string;
    invoiceDate: Date;
    dueDate: Date;
    placeOfSupply: string;
    placeOfSupplyCode: string;
    reverseCharge: boolean;
    items: IInvoiceItem[];
    subtotal: number;
    totalDiscount: number;
    totalTaxableAmount: number;
    totalCgst: number;
    totalSgst: number;
    totalIgst: number;
    totalCess: number;
    totalTax: number;
    roundOff: number;
    grandTotal: number;
    amountInWords: string;
    notes?: string;
    terms?: string;
    attachments?: string[];
    status: 'draft' | 'sent' | 'viewed' | 'paid' | 'partially_paid' | 'overdue' | 'cancelled';
    paidAmount: number;
    balanceDue: number;
    payments?: mongoose.Types.ObjectId[];
    sentAt?: Date;
    viewedAt?: Date;
    paidAt?: Date;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const InvoiceItemSchema = new Schema<IInvoiceItem>({
    product: {
        type: Schema.Types.ObjectId,
        ref: 'Product',
    },
    name: { type: String, required: true },
    description: String,
    hsnSac: String,
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true },
    rate: { type: Number, required: true, min: 0 },
    discount: {
        type: { type: String, enum: ['percentage', 'amount'] },
        value: { type: Number, default: 0 },
    },
    taxableAmount: { type: Number, required: true },
    gstRate: { type: Number, required: true },
    cgst: { type: Number, default: 0 },
    sgst: { type: Number, default: 0 },
    igst: { type: Number, default: 0 },
    cess: { type: Number, default: 0 },
    total: { type: Number, required: true },
}, { _id: false });

const InvoiceSchema = new Schema<IInvoice>(
    {
        organization: {
            type: Schema.Types.ObjectId,
            ref: 'Organization',
            required: true,
            index: true,
        },
        invoiceNumber: {
            type: String,
            required: true,
        },
        invoiceType: {
            type: String,
            enum: ['tax_invoice', 'proforma', 'credit_note', 'debit_note'],
            default: 'tax_invoice',
        },
        customer: {
            type: Schema.Types.ObjectId,
            ref: 'Customer',
            required: true,
        },
        customerName: { type: String, required: true },
        customerGST: String,
        customerAddress: String,
        customerStateCode: String,
        invoiceDate: {
            type: Date,
            required: true,
            default: Date.now,
        },
        dueDate: {
            type: Date,
            required: true,
        },
        placeOfSupply: { type: String, required: true },
        placeOfSupplyCode: { type: String, required: true, maxlength: 2 },
        reverseCharge: { type: Boolean, default: false },
        items: [InvoiceItemSchema],
        subtotal: { type: Number, required: true },
        totalDiscount: { type: Number, default: 0 },
        totalTaxableAmount: { type: Number, required: true },
        totalCgst: { type: Number, default: 0 },
        totalSgst: { type: Number, default: 0 },
        totalIgst: { type: Number, default: 0 },
        totalCess: { type: Number, default: 0 },
        totalTax: { type: Number, required: true },
        roundOff: { type: Number, default: 0 },
        grandTotal: { type: Number, required: true },
        amountInWords: { type: String, required: true },
        notes: String,
        terms: String,
        attachments: [String],
        status: {
            type: String,
            enum: ['draft', 'sent', 'viewed', 'paid', 'partially_paid', 'overdue', 'cancelled'],
            default: 'draft',
        },
        paidAmount: { type: Number, default: 0 },
        balanceDue: { type: Number, required: true },
        payments: [{
            type: Schema.Types.ObjectId,
            ref: 'Payment',
        }],
        sentAt: Date,
        viewedAt: Date,
        paidAt: Date,
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
InvoiceSchema.index({ organization: 1, invoiceNumber: 1 }, { unique: true });
InvoiceSchema.index({ organization: 1, customer: 1 });
InvoiceSchema.index({ organization: 1, status: 1 });
InvoiceSchema.index({ organization: 1, invoiceDate: -1 });

// Update balance due and status
InvoiceSchema.pre('save', function (next) {
    this.balanceDue = this.grandTotal - this.paidAmount;

    if (this.paidAmount >= this.grandTotal) {
        this.status = 'paid';
        if (!this.paidAt) this.paidAt = new Date();
    } else if (this.paidAmount > 0) {
        this.status = 'partially_paid';
    } else if (this.dueDate < new Date() && this.status !== 'cancelled') {
        this.status = 'overdue';
    }

    next();
});

const Invoice: Model<IInvoice> = mongoose.models.Invoice || mongoose.model<IInvoice>('Invoice', InvoiceSchema);

export default Invoice;
