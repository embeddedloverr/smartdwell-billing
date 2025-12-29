import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Organization from '@/models/Organization';
import User from '@/models/User';

// GET - Get organization settings
export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        let organization = null;

        if (session.user.organization) {
            organization = await Organization.findById(session.user.organization).lean();
        }

        return NextResponse.json({ organization });
    } catch (error) {
        console.error('Get organization error:', error);
        return NextResponse.json({ error: 'Failed to fetch organization' }, { status: 500 });
    }
}

// POST - Create organization (first time setup)
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const body = await request.json();

        const organization = new Organization({
            ...body,
            createdBy: session.user.id,
        });

        await organization.save();

        // Update user with organization
        await User.findByIdAndUpdate(session.user.id, {
            organization: organization._id,
            role: 'admin',
        });

        return NextResponse.json({ organization, message: 'Organization created' }, { status: 201 });
    } catch (error: unknown) {
        console.error('Create organization error:', error);
        if (error instanceof Error && error.name === 'ValidationError') {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: 'Failed to create organization' }, { status: 500 });
    }
}

// PUT - Update organization settings
export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        if (!session.user.organization) {
            return NextResponse.json({ error: 'No organization found' }, { status: 404 });
        }

        await dbConnect();

        const body = await request.json();

        const organization = await Organization.findByIdAndUpdate(
            session.user.organization,
            { $set: body },
            { new: true, runValidators: true }
        );

        if (!organization) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        return NextResponse.json({ organization, message: 'Settings updated' });
    } catch (error: unknown) {
        console.error('Update organization error:', error);
        if (error instanceof Error && error.name === 'ValidationError') {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
    }
}
