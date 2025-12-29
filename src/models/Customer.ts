import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICustomer extends Document {
    _id: mongoose.Types.ObjectId;
    organization: mongoose.Types.ObjectId;
    name: string;
    displayName?: string;
    email?: string;
    phone?: string;
    gstNumber?: string;
    pan?: string;
    type: 'B2B' | 'B2C';
    billingAddress: {
        line1?: string;
        line2?: string;
        city?: string;
        state?: string;
        stateCode?: string;
        pincode?: string;
        country?: string;
    };
    shippingAddress?: {
        line1?: string;
        line2?: string;
        city?: string;
        state?: string;
        stateCode?: string;
        pincode?: string;
        country?: string;
    };
    openingBalance: number;
    creditLimit?: number;
    paymentTerms?: number; // Days
    notes?: string;
    tags?: string[];
    isActive: boolean;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const AddressSchema = new Schema({
    line1: String,
    line2: String,
    city: String,
    state: String,
    stateCode: { type: String, maxlength: 2 },
    pincode: String,
    country: { type: String, default: 'India' },
}, { _id: false });

const CustomerSchema = new Schema<ICustomer>(
    {
        organization: {
            type: Schema.Types.ObjectId,
            ref: 'Organization',
            required: true,
            index: true,
        },
        name: {
            type: String,
            required: [true, 'Customer name is required'],
            trim: true,
            maxlength: [200, 'Name cannot exceed 200 characters'],
        },
        displayName: {
            type: String,
            trim: true,
        },
        email: {
            type: String,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
        },
        phone: {
            type: String,
            trim: true,
        },
        gstNumber: {
            type: String,
            trim: true,
            uppercase: true,
            validate: {
                validator: function (v: string) {
                    if (!v) return true;
                    return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(v);
                },
                message: 'Invalid GST Number format',
            },
        },
        pan: {
            type: String,
            trim: true,
            uppercase: true,
            match: [/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format'],
        },
        type: {
            type: String,
            enum: ['B2B', 'B2C'],
            default: 'B2C',
        },
        billingAddress: AddressSchema,
        shippingAddress: AddressSchema,
        openingBalance: {
            type: Number,
            default: 0,
        },
        creditLimit: Number,
        paymentTerms: {
            type: Number,
            default: 30,
        },
        notes: String,
        tags: [String],
        isActive: {
            type: Boolean,
            default: true,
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

// Compound index for organization + name search
CustomerSchema.index({ organization: 1, name: 'text' });
CustomerSchema.index({ organization: 1, gstNumber: 1 });

// Auto-set type based on GST
CustomerSchema.pre('save', function (next) {
    if (this.gstNumber) {
        this.type = 'B2B';
        // Extract state code from GST
        if (!this.billingAddress?.stateCode) {
            this.billingAddress = this.billingAddress || {};
            this.billingAddress.stateCode = this.gstNumber.substring(0, 2);
        }
    }
    next();
});

const Customer: Model<ICustomer> = mongoose.models.Customer || mongoose.model<ICustomer>('Customer', CustomerSchema);

export default Customer;
