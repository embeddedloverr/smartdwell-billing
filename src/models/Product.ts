import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProduct extends Document {
    _id: mongoose.Types.ObjectId;
    organization: mongoose.Types.ObjectId;
    name: string;
    sku?: string;
    type: 'product' | 'service';
    category?: string;
    description?: string;
    hsnCode?: string;
    sacCode?: string;
    unit: string;
    sellingPrice: number;
    purchasePrice?: number;
    gstRate: 0 | 5 | 12 | 18 | 28;
    cess?: number;
    stock?: number;
    lowStockAlert?: number;
    trackInventory: boolean;
    isActive: boolean;
    images?: string[];
    tags?: string[];
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
    {
        organization: {
            type: Schema.Types.ObjectId,
            ref: 'Organization',
            required: true,
            index: true,
        },
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
            maxlength: [200, 'Name cannot exceed 200 characters'],
        },
        sku: {
            type: String,
            trim: true,
        },
        type: {
            type: String,
            enum: ['product', 'service'],
            default: 'product',
        },
        category: {
            type: String,
            trim: true,
        },
        description: {
            type: String,
            maxlength: [1000, 'Description cannot exceed 1000 characters'],
        },
        hsnCode: {
            type: String,
            trim: true,
            validate: {
                validator: function (v: string) {
                    if (!v) return true;
                    return /^[0-9]{4,8}$/.test(v);
                },
                message: 'HSN Code should be 4-8 digits',
            },
        },
        sacCode: {
            type: String,
            trim: true,
            validate: {
                validator: function (v: string) {
                    if (!v) return true;
                    return /^[0-9]{4,6}$/.test(v);
                },
                message: 'SAC Code should be 4-6 digits',
            },
        },
        unit: {
            type: String,
            required: [true, 'Unit is required'],
            default: 'Nos',
        },
        sellingPrice: {
            type: Number,
            required: [true, 'Selling price is required'],
            min: [0, 'Price cannot be negative'],
        },
        purchasePrice: {
            type: Number,
            min: [0, 'Price cannot be negative'],
        },
        gstRate: {
            type: Number,
            enum: [0, 5, 12, 18, 28],
            default: 18,
        },
        cess: {
            type: Number,
            default: 0,
        },
        stock: {
            type: Number,
            default: 0,
        },
        lowStockAlert: {
            type: Number,
            default: 10,
        },
        trackInventory: {
            type: Boolean,
            default: false,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        images: [String],
        tags: [String],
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

// Compound index for organization + search
ProductSchema.index({ organization: 1, name: 'text', sku: 1 });
ProductSchema.index({ organization: 1, category: 1 });

// Common units in India
export const UNITS = [
    { code: 'NOS', name: 'Numbers' },
    { code: 'PCS', name: 'Pieces' },
    { code: 'KGS', name: 'Kilograms' },
    { code: 'GMS', name: 'Grams' },
    { code: 'LTR', name: 'Liters' },
    { code: 'MTR', name: 'Meters' },
    { code: 'SQM', name: 'Square Meters' },
    { code: 'SQF', name: 'Square Feet' },
    { code: 'BOX', name: 'Box' },
    { code: 'DOZ', name: 'Dozen' },
    { code: 'SET', name: 'Set' },
    { code: 'PAC', name: 'Pack' },
    { code: 'ROL', name: 'Roll' },
    { code: 'HRS', name: 'Hours' },
    { code: 'DAY', name: 'Days' },
    { code: 'MTH', name: 'Months' },
];

const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;
