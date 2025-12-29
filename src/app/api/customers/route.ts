import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Customer from '@/models/Customer';
import Organization from '@/models/Organization';
import User from '@/models/User';

// Helper to ensure user has an organization
async function ensureOrganization(userId: string, userEmail: string, existingOrgId?: string) {
    if (existingOrgId) {
        return existingOrgId;
    }

    // Create default organization for new user
    const org = new Organization({
        name: 'My Business',
        email: userEmail,
        phone: '',
        address: {
            line1: '',
            city: '',
            state: '',
            stateCode: '27',
            pincode: '',
        },
        invoicePrefix: 'INV',
        estimatePrefix: 'EST',
        proformaPrefix: 'PI',
        createdBy: userId,
    });

    await org.save();

    // Update user with organization
    await User.findByIdAndUpdate(userId, {
        organization: org._id,
        role: 'admin',
    });

    return org._id;
}

// GET - List all customers
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search') || '';
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const skip = (page - 1) * limit;

        const query: Record<string, unknown> = {};

        if (session.user.organization) {
            query.organization = session.user.organization;
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } },
                { gstNumber: { $regex: search, $options: 'i' } },
            ];
        }

        const [customers, total] = await Promise.all([
            Customer.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Customer.countDocuments(query),
        ]);

        return NextResponse.json({
            customers,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Get customers error:', error);
        return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
    }
}

// POST - Create customer
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const body = await request.json();

        // Ensure user has an organization (auto-create if needed)
        const organizationId = await ensureOrganization(
            session.user.id,
            session.user.email || '',
            session.user.organization
        );

        const customer = new Customer({
            ...body,
            organization: organizationId,
            createdBy: session.user.id,
        });

        await customer.save();

        return NextResponse.json({ customer, message: 'Customer created successfully' }, { status: 201 });
    } catch (error: unknown) {
        console.error('Create customer error:', error);
        if (error instanceof Error && error.name === 'ValidationError') {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 });
    }
}
