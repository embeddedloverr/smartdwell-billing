import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IEstimateItem {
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

export interface IEstimate extends Document {
    _id: mongoose.Types.ObjectId;
    organization: mongoose.Types.ObjectId;
    estimateNumber: string;
    customer: mongoose.Types.ObjectId;
    customerName: string;
    customerGST?: string;
    customerAddress?: string;
    customerStateCode?: string;
    estimateDate: Date;
    validUntil: Date;
    placeOfSupply: string;
    placeOfSupplyCode: string;
    items: IEstimateItem[];
    subtotal: number;
    totalDiscount: number;
    totalTaxableAmount: number;
    totalCgst: number;
    totalSgst: number;
    totalIgst: number;
    totalCess: number;
    totalTax: number;
    grandTotal: number;
    amountInWords: string;
    notes?: string;
    terms?: string;
    status: 'draft' | 'sent' | 'viewed' | 'accepted' | 'rejected' | 'expired' | 'converted';
    convertedToInvoice?: mongoose.Types.ObjectId;
    convertedToProforma?: mongoose.Types.ObjectId;
    sentAt?: Date;
    viewedAt?: Date;
    acceptedAt?: Date;
    rejectedAt?: Date;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const EstimateItemSchema = new Schema<IEstimateItem>({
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

const EstimateSchema = new Schema<IEstimate>(
    {
        organization: {
            type: Schema.Types.ObjectId,
            ref: 'Organization',
            required: true,
            index: true,
        },
        estimateNumber: {
            type: String,
            required: true,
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
        estimateDate: {
            type: Date,
            required: true,
            default: Date.now,
        },
        validUntil: {
            type: Date,
            required: true,
        },
        placeOfSupply: { type: String, required: true },
        placeOfSupplyCode: { type: String, required: true, maxlength: 2 },
        items: [EstimateItemSchema],
        subtotal: { type: Number, required: true },
        totalDiscount: { type: Number, default: 0 },
        totalTaxableAmount: { type: Number, required: true },
        totalCgst: { type: Number, default: 0 },
        totalSgst: { type: Number, default: 0 },
        totalIgst: { type: Number, default: 0 },
        totalCess: { type: Number, default: 0 },
        totalTax: { type: Number, required: true },
        grandTotal: { type: Number, required: true },
        amountInWords: { type: String, required: true },
        notes: String,
        terms: String,
        status: {
            type: String,
            enum: ['draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired', 'converted'],
            default: 'draft',
        },
        convertedToInvoice: {
            type: Schema.Types.ObjectId,
            ref: 'Invoice',
        },
        convertedToProforma: {
            type: Schema.Types.ObjectId,
            ref: 'Invoice',
        },
        sentAt: Date,
        viewedAt: Date,
        acceptedAt: Date,
        rejectedAt: Date,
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
EstimateSchema.index({ organization: 1, estimateNumber: 1 }, { unique: true });
EstimateSchema.index({ organization: 1, customer: 1 });
EstimateSchema.index({ organization: 1, status: 1 });

// Check for expiry
EstimateSchema.pre('save', function (next) {
    if (this.validUntil < new Date() && !['expired', 'converted', 'accepted'].includes(this.status)) {
        this.status = 'expired';
    }
    next();
});

const Estimate: Model<IEstimate> = mongoose.models.Estimate || mongoose.model<IEstimate>('Estimate', EstimateSchema);

export default Estimate;
