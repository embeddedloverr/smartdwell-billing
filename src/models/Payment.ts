import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPayment extends Document {
    _id: mongoose.Types.ObjectId;
    organization: mongoose.Types.ObjectId;
    paymentNumber: string;
    invoice: mongoose.Types.ObjectId;
    customer: mongoose.Types.ObjectId;
    amount: number;
    paymentDate: Date;
    paymentMode: 'cash' | 'card' | 'upi' | 'bank_transfer' | 'cheque' | 'other';
    reference?: string;
    chequeNumber?: string;
    chequeDate?: Date;
    bankName?: string;
    transactionId?: string;
    notes?: string;
    isAdvance: boolean;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
    {
        organization: {
            type: Schema.Types.ObjectId,
            ref: 'Organization',
            required: true,
            index: true,
        },
        paymentNumber: {
            type: String,
            required: true,
        },
        invoice: {
            type: Schema.Types.ObjectId,
            ref: 'Invoice',
        },
        customer: {
            type: Schema.Types.ObjectId,
            ref: 'Customer',
            required: true,
        },
        amount: {
            type: Number,
            required: [true, 'Payment amount is required'],
            min: [0.01, 'Amount must be greater than 0'],
        },
        paymentDate: {
            type: Date,
            required: true,
            default: Date.now,
        },
        paymentMode: {
            type: String,
            enum: ['cash', 'card', 'upi', 'bank_transfer', 'cheque', 'other'],
            required: true,
        },
        reference: String,
        chequeNumber: String,
        chequeDate: Date,
        bankName: String,
        transactionId: String,
        notes: String,
        isAdvance: {
            type: Boolean,
            default: false,
        },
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
PaymentSchema.index({ organization: 1, paymentNumber: 1 }, { unique: true });
PaymentSchema.index({ organization: 1, invoice: 1 });
PaymentSchema.index({ organization: 1, customer: 1 });
PaymentSchema.index({ organization: 1, paymentDate: -1 });

const Payment: Model<IPayment> = mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);

export default Payment;
