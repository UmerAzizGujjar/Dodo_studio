import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Dynamic route configuration
export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const hasSupabase = !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'your-supabase-project-url' && supabaseUrl !== 'your-supabase-url');

// GET: Fetch all payments
export async function GET(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Payments Fetch successful (Server-side API mock). Live reading requires Supabase config.',
        demo: true,
        payments: []
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('project_id');
    const status = searchParams.get('status');
    const limit = searchParams.get('limit');

    let query = supabase.from('payments').select('*');

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    if (status) {
      query = query.eq('status', status);
    }

    if (limit) {
      query = query.limit(Number(limit));
    }

    query = query.order('payment_date', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    return NextResponse.json({ success: true, payments: data as any });

  } catch (error: any) {
    console.error('Payments GET API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}

// POST: Create a Payment
export async function POST(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Payment Creation successful (Server-side API mock). Live writing requires Supabase config.',
        demo: true
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const body = await request.json();
    const { project_id, user_id, amount, status, payment_date } = body;

    if (!project_id || !user_id || amount === 0) {
      return NextResponse.json({ error: 'Missing required field parameters (project_id, user_id, amount)' }, { status: 400 });
    }

    // Insert payment
    const { data: payment, error } = await supabase
      .from('payments')
      .insert({
        project_id,
        user_id,
        amount: Number(amount),
        status: status || 'unpaid',
        payment_date: payment_date || new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    // Auto-update project to 'done' if marked paid (convenience trigger)
    if (status === 'paid') {
      await supabase
        .from('projects')
        .update({ status: 'done' })
        .eq('id', project_id);
    }

    return NextResponse.json({ success: true, payment });

  } catch (error: any) {
    console.error('Payments POST API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}

// PATCH: Update Payment
export async function PATCH(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Payment Update successful (Server-side API mock). Live updates require Supabase config.',
        demo: true
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const body = await request.json();
    const { id, amount, status, payment_date } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing payment id parameter' }, { status: 400 });
    }

    const updateData: any = {};
    if (amount !== undefined) updateData.amount = Number(amount);
    if (status !== undefined) updateData.status = status;
    if (payment_date !== undefined) updateData.payment_date = payment_date;

    const { data: payment, error } = await supabase
      .from('payments')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    // Auto-update project to 'done' if marked paid (convenience trigger)
    if (status === 'paid') {
      // Get the project_id from the payment to update the project
      const { data: paymentData } = await supabase
        .from('payments')
        .select('project_id')
        .eq('id', id)
        .single();

      if (paymentData && paymentData.project_id) {
        await supabase
          .from('projects')
          .update({ status: 'done' })
          .eq('id', paymentData.project_id);
      }
    }

    return NextResponse.json({ success: true, payment });

  } catch (error: any) {
    console.error('Payments PATCH API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}

// DELETE: Delete a Payment
export async function DELETE(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Payment Delete successful (Server-side API mock). Live deletion requires Supabase config.',
        demo: true
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing payment id parameter' }, { status: 400 });
    }

    // Delete payment
    const { error } = await supabase
      .from('payments')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true, message: 'Payment deleted successfully' });

  } catch (error: any) {
    console.error('Payments DELETE API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}