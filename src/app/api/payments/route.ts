import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Payment from '@/models/Payment';
import Invoice from '@/models/Invoice';

// GET - List all payments
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const skip = (page - 1) * limit;

        const query: Record<string, unknown> = {};

        if (session.user.organization) {
            query.organization = session.user.organization;
        }

        const [payments, total] = await Promise.all([
            Payment.find(query)
                .populate('customer', 'name')
                .populate('invoice', 'invoiceNumber')
                .sort({ paymentDate: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Payment.countDocuments(query),
        ]);

        return NextResponse.json({
            payments,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (error) {
        console.error('Get payments error:', error);
        return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 });
    }
}

// POST - Create payment
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();

        const body = await request.json();

        // Generate payment number
        const count = await Payment.countDocuments({ organization: session.user.organization });
        const paymentNumber = `PAY-${new Date().getFullYear().toString().slice(-2)}${(new Date().getMonth() + 1).toString().padStart(2, '0')}-${(count + 1).toString().padStart(4, '0')}`;

        const payment = new Payment({
            ...body,
            organization: session.user.organization,
            paymentNumber,
            createdBy: session.user.id,
        });

        await payment.save();

        // Update invoice paid amount if linked
        if (body.invoice) {
            const invoice = await Invoice.findById(body.invoice);
            if (invoice) {
                invoice.paidAmount += body.amount;
                invoice.payments = invoice.payments || [];
                invoice.payments.push(payment._id);
                await invoice.save();
            }
        }

        return NextResponse.json({ payment, message: 'Payment recorded' }, { status: 201 });
    } catch (error: unknown) {
        console.error('Create payment error:', error);
        if (error instanceof Error && error.name === 'ValidationError') {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: 'Failed to record payment' }, { status: 500 });
    }
}
