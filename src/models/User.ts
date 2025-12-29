import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    phone?: string;
    password?: string;
    role: 'super_admin' | 'admin' | 'manager' | 'user';
    organization?: mongoose.Types.ObjectId;
    isVerified: boolean;
    otp?: {
        code: string;
        expiresAt: Date;
        attempts: number;
    };
    avatar?: string;
    lastLogin?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            maxlength: [100, 'Name cannot exceed 100 characters'],
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
        },
        phone: {
            type: String,
            trim: true,
            match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number'],
        },
        password: {
            type: String,
            select: false,
        },
        role: {
            type: String,
            enum: ['super_admin', 'admin', 'manager', 'user'],
            default: 'user',
        },
        organization: {
            type: Schema.Types.ObjectId,
            ref: 'Organization',
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
        otp: {
            code: String,
            expiresAt: Date,
            attempts: { type: Number, default: 0 },
        },
        avatar: String,
        lastLogin: Date,
    },
    {
        timestamps: true,
    }
);

// Index for faster queries
UserSchema.index({ email: 1 });
UserSchema.index({ organization: 1 });

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
