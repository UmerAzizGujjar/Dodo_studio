import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Dynamic route configuration
export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const hasSupabase = !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'your-supabase-project-url' && supabaseUrl !== 'your-supabase-url');

// GET: Fetch all projects with optional filtering
export async function GET(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Project Fetch successful (Server-side API mock). Live reading requires Supabase config.',
        demo: true,
        projects: []
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('client_id');
    const status = searchParams.get('status');
    const limit = searchParams.get('limit');

    let query = supabase.from('projects').select('*');

    if (clientId) {
      query = query.eq('client_id', clientId);
    }

    if (status) {
      query = query.eq('status', status);
    }

    if (limit) {
      query = query.limit(Number(limit));
    }

    query = query.order('due_date', { ascending: true });

    const { data, error } = await query;

    if (error) throw error;

    return NextResponse.json({ success: true, projects: data as any });

  } catch (error: any) {
    console.error('Projects GET API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}

// POST: Create a Project
export async function POST(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Project Creation successful (Server-side API mock). Live writing requires Supabase config.',
        demo: true
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const body = await request.json();
    const { title, client_id, price, due_date, status, description, user_id } = body;

    if (!title || !client_id || !price || !due_date || !user_id) {
      return NextResponse.json({ error: 'Missing required field parameters' }, { status: 400 });
    }

    // Insert project
    const { data: project, error: projErr } = await supabase
      .from('projects')
      .insert({
        title,
        client_id,
        price: Number(price),
        due_date,
        status: status || 'pending',
        description,
        user_id
      })
      .select()
      .single();

    if (projErr) throw projErr;

    // Create default unpaid payment
    const { error: payErr } = await supabase
      .from('payments')
      .insert({
        project_id: project.id,
        user_id,
        amount: Number(price),
        status: 'unpaid',
        payment_date: due_date
      });

    if (payErr) console.error('API Payment warning:', payErr);

    return NextResponse.json({ success: true, project });

  } catch (error: any) {
    console.error('Projects POST API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}

// PATCH: Update Project
export async function PATCH(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Project Update successful (Server-side API mock). Live updates require Supabase config.',
        demo: true
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const body = await request.json();
    const { id, title, client_id, price, due_date, status, description } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing project id parameter' }, { status: 400 });
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (client_id !== undefined) updateData.client_id = client_id;
    if (price !== undefined) updateData.price = Number(price);
    if (due_date !== undefined) updateData.due_date = due_date;
    if (status !== undefined) updateData.status = status;
    if (description !== undefined) updateData.description = description;

    const { data: project, error } = await supabase
      .from('projects')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    // If price was updated, update corresponding unpaid payment amount
    if (price !== undefined) {
      await supabase
        .from('payments')
        .update({ amount: Number(price) })
        .eq('project_id', id)
        .eq('status', 'unpaid');
    }

    // If status is updated to 'done', mark associated unpaid payments as paid
    if (status === 'done') {
      await supabase
        .from('payments')
        .update({ status: 'paid', payment_date: new Date().toISOString() })
        .eq('project_id', id)
        .eq('status', 'unpaid');
    }

    return NextResponse.json({ success: true, project });

  } catch (error: any) {
    console.error('Projects PATCH API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}

// DELETE: Delete a Project
export async function DELETE(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Project Delete successful (Server-side API mock). Live deletion requires Supabase config.',
        demo: true
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing project id parameter' }, { status: 400 });
    }

    // Delete associated payments first (due to foreign key constraints)
    const { error: payErr } = await supabase
      .from('payments')
      .delete()
      .eq('project_id', id);

    if (payErr) throw payErr;

    // Delete project
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true, message: 'Project deleted successfully' });

  } catch (error: any) {
    console.error('Projects DELETE API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}