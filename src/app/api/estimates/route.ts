import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Estimate from '@/models/Estimate';
import Organization from '@/models/Organization';
import { numberToWords } from '@/lib/gst';

// GET - List all estimates
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search') || '';
        const status = searchParams.get('status');
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const skip = (page - 1) * limit;

        const query: Record<string, unknown> = {};

        if (session.user.organization) {
            query.organization = session.user.organization;
        }

        if (search) {
            query.$or = [
                { estimateNumber: { $regex: search, $options: 'i' } },
                { customerName: { $regex: search, $options: 'i' } },
            ];
        }

        if (status) {
            query.status = status;
        }

        const [estimates, total] = await Promise.all([
            Estimate.find(query)
                .populate('customer', 'name email phone')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Estimate.countDocuments(query),
        ]);

        return NextResponse.json({
            estimates,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        console.error('Get estimates error:', error);
        return NextResponse.json({ error: 'Failed to fetch estimates' }, { status: 500 });
    }
}

// POST - Create estimate
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const body = await request.json();

        const org = await Organization.findById(session.user.organization);
        if (!org) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        const estimateNumber = await org.getNextEstimateNumber();
        const amountInWords = numberToWords(body.grandTotal);

        const estimate = new Estimate({
            ...body,
            organization: session.user.organization,
            estimateNumber,
            amountInWords,
            createdBy: session.user.id,
        });

        await estimate.save();

        return NextResponse.json({ estimate, message: 'Estimate created' }, { status: 201 });
    } catch (error: unknown) {
        console.error('Create estimate error:', error);
        if (error instanceof Error && error.name === 'ValidationError') {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: 'Failed to create estimate' }, { status: 500 });
    }
}
