import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBankDetail {
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    accountHolder: string;
    branch?: string;
    isDefault?: boolean;
}

export interface IOrganization extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    phone: string;
    address: {
        line1: string;
        line2?: string;
        city: string;
        state: string;
        stateCode: string;
        pincode: string;
        country: string;
    };
    gstNumber?: string;
    pan?: string;
    logo?: string;
    bankDetails: IBankDetail[];
    invoicePrefix: string;
    estimatePrefix: string;
    proformaPrefix: string;
    invoiceCounter: number;
    estimateCounter: number;
    proformaCounter: number;
    termsAndConditions?: string;
    invoiceNotes?: string;
    website?: string;
    industry?: string;
    invoiceTemplate: 'classic' | 'modern' | 'colorful' | 'compact';
    currency: string;
    dateFormat: string;
    createdBy: mongoose.Types.ObjectId;
    isActive: boolean;
    subscription?: {
        plan: 'free' | 'basic' | 'pro' | 'enterprise';
        expiresAt?: Date;
        maxUsers?: number;
        maxInvoices?: number;
    };
    createdAt: Date;
    updatedAt: Date;
}

const BankDetailSchema = new Schema<IBankDetail>({
    bankName: { type: String, required: true },
    accountNumber: { type: String, required: true },
    ifscCode: { type: String, required: true },
    accountHolder: { type: String, required: true },
    branch: String,
    isDefault: { type: Boolean, default: false },
});

const OrganizationSchema = new Schema<IOrganization>(
    {
        name: {
            type: String,
            required: [true, 'Organization name is required'],
            trim: true,
            maxlength: [200, 'Name cannot exceed 200 characters'],
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            lowercase: true,
            trim: true,
        },
        phone: {
            type: String,
            trim: true,
        },
        address: {
            line1: { type: String, default: '' },
            line2: String,
            city: { type: String, default: '' },
            state: { type: String, default: '' },
            stateCode: { type: String, default: '27', maxlength: 2 },
            pincode: { type: String, default: '' },
            country: { type: String, default: 'India' },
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
        logo: String,
        bankDetails: [BankDetailSchema],
        invoicePrefix: { type: String, default: 'INV' },
        estimatePrefix: { type: String, default: 'EST' },
        proformaPrefix: { type: String, default: 'PI' },
        invoiceCounter: { type: Number, default: 0 },
        estimateCounter: { type: Number, default: 0 },
        proformaCounter: { type: Number, default: 0 },
        termsAndConditions: String,
        invoiceNotes: String,
        website: String,
        industry: String,
        invoiceTemplate: {
            type: String,
            enum: ['classic', 'modern', 'colorful', 'compact'],
            default: 'modern',
        },
        currency: { type: String, default: 'INR' },
        dateFormat: { type: String, default: 'DD/MM/YYYY' },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        isActive: { type: Boolean, default: true },
        subscription: {
            plan: { type: String, enum: ['free', 'basic', 'pro', 'enterprise'], default: 'free' },
            expiresAt: Date,
            maxUsers: { type: Number, default: 3 },
            maxInvoices: { type: Number, default: 50 },
        },
    },
    {
        timestamps: true,
    }
);

// Generate next invoice number
OrganizationSchema.methods.getNextInvoiceNumber = async function (): Promise<string> {
    this.invoiceCounter += 1;
    await this.save();
    const year = new Date().getFullYear().toString().slice(-2);
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    return `${this.invoicePrefix}-${year}${month}-${this.invoiceCounter.toString().padStart(4, '0')}`;
};

OrganizationSchema.methods.getNextEstimateNumber = async function (): Promise<string> {
    this.estimateCounter += 1;
    await this.save();
    const year = new Date().getFullYear().toString().slice(-2);
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    return `${this.estimatePrefix}-${year}${month}-${this.estimateCounter.toString().padStart(4, '0')}`;
};

OrganizationSchema.methods.getNextProformaNumber = async function (): Promise<string> {
    this.proformaCounter += 1;
    await this.save();
    const year = new Date().getFullYear().toString().slice(-2);
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    return `${this.proformaPrefix}-${year}${month}-${this.proformaCounter.toString().padStart(4, '0')}`;
};

const Organization: Model<IOrganization> = mongoose.models.Organization || mongoose.model<IOrganization>('Organization', OrganizationSchema);

export default Organization;
