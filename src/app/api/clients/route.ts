import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Dynamic route configuration
export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const hasSupabase = !!(supabaseUrl && supabaseAnonKey && supabaseUrl !== 'your-supabase-project-url' && supabaseUrl !== 'your-supabase-url');

// GET: Fetch all clients
export async function GET(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Clients Fetch successful (Server-side API mock). Live reading requires Supabase config.',
        demo: true,
        clients: []
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = searchParams.get('limit');

    let query = supabase.from('clients').select('*');

    if (status) {
      query = query.eq('status', status);
    }

    if (limit) {
      query = query.limit(Number(limit));
    }

    query = query.order('name', { ascending: true });

    const { data, error } = await query;

    if (error) throw error;

    return NextResponse.json({ success: true, clients: data as any });

  } catch (error: any) {
    console.error('Clients GET API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}

// POST: Create a Client
export async function POST(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Client Creation successful (Server-side API mock). Live writing requires Supabase config.',
        demo: true
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const body = await request.json();
    const { name, email, phone, company_name, status, user_id } = body;

    if (!name || !email || !user_id) {
      return NextResponse.json({ error: 'Missing required field parameters (name, email, user_id)' }, { status: 400 });
    }

    // Insert client
    const { data: client, error } = await supabase
      .from('clients')
      .insert({
        name,
        email,
        phone,
        company_name,
        status: status || 'active',
        user_id
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, client });

  } catch (error: any) {
    console.error('Clients POST API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}

// PATCH: Update Client
export async function PATCH(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Client Update successful (Server-side API mock). Live updates require Supabase config.',
        demo: true
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const body = await request.json();
    const { id, name, email, phone, company_name, status } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing client id parameter' }, { status: 400 });
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (company_name !== undefined) updateData.company_name = company_name;
    if (status !== undefined) updateData.status = status;

    const { data: client, error } = await supabase
      .from('clients')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, client });

  } catch (error: any) {
    console.error('Clients PATCH API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}

// DELETE: Delete a Client
export async function DELETE(request: Request) {
  try {
    if (!hasSupabase) {
      return NextResponse.json({
        success: true,
        message: 'Mock Client Delete successful (Server-side API mock). Live deletion requires Supabase config.',
        demo: true
      });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing client id parameter' }, { status: 400 });
    }

    // Delete associated projects first (due to foreign key constraints)
    const { error: projErr } = await supabase
      .from('projects')
      .delete()
      .eq('client_id', id);

    if (projErr) throw projErr;

    // Delete client
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true, message: 'Client deleted successfully' });

  } catch (error: any) {
    console.error('Clients DELETE API Error:', error);
    return NextResponse.json({ error: error?.message || 'Server error' }, { status: 500 });
  }
}