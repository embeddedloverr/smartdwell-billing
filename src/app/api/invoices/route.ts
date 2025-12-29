import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Invoice from '@/models/Invoice';
import Organization from '@/models/Organization';
import { numberToWords } from '@/lib/gst';

// GET - List all invoices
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
                { invoiceNumber: { $regex: search, $options: 'i' } },
                { customerName: { $regex: search, $options: 'i' } },
            ];
        }

        if (status) {
            query.status = status;
        }

        const [invoices, total] = await Promise.all([
            Invoice.find(query)
                .populate('customer', 'name email phone')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Invoice.countDocuments(query),
        ]);

        return NextResponse.json({
            invoices,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error('Get invoices error:', error);
        return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 });
    }
}

// POST - Create invoice
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const body = await request.json();

        // Get organization for invoice number
        const org = await Organization.findById(session.user.organization);
        if (!org) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        // Generate invoice number
        const invoiceNumber = await org.getNextInvoiceNumber();

        // Calculate amount in words
        const amountInWords = numberToWords(body.grandTotal);

        const invoice = new Invoice({
            ...body,
            organization: session.user.organization,
            invoiceNumber,
            amountInWords,
            balanceDue: body.grandTotal,
            createdBy: session.user.id,
        });

        await invoice.save();

        return NextResponse.json({ invoice, message: 'Invoice created successfully' }, { status: 201 });
    } catch (error: unknown) {
        console.error('Create invoice error:', error);
        if (error instanceof Error && error.name === 'ValidationError') {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 });
    }
}
