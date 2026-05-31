// app/api/webhooks/paystack/route.ts
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createServerClient } from '@supabase/ssr';

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-paystack-signature')!;
  const secret = process.env.PAYSTACK_SECRET_KEY!;

  // 1. Verify Signature (Security)
  const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');

  if (hash !== signature) {
    console.error('Invalid Paystack signature');
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: { getAll: () => req.cookies.getAll() }
    }
  );

  // 2. Idempotency Check
  const { data: existing } = await supabase
    .from('processed_events')
    .select('id')
    .eq('event_id', event.data.reference)
    .single();

  if (existing) {
    return NextResponse.json({ status: 'already_processed' });
  }

  try {
    if (event.event === 'charge.success') {
      const { reference, amount, metadata } = event.data;
      const userId = metadata?.userId;
      const creditsToAdd = parseInt(metadata?.credits || '0');

      if (userId && creditsToAdd > 0) {
        // Update user credits
        await supabase
          .from('profiles')
          .update({
            credits: supabase.raw('credits + ?', [creditsToAdd])
          })
          .eq('id', userId);

        // Log the transaction
        await supabase.from('usage_logs').insert({
          user_id: userId,
          action: 'credit_topup',
          credits_used: -creditsToAdd, // Negative because it's adding
        });

        console.log(`✅ Added ${creditsToAdd} credits to user ${userId}`);
      }

      // Handle subscription if it's a subscription payment
      if (metadata?.type === 'subscription') {
        await supabase.from('profiles').update({
          subscription_status: 'active',
          subscription_tier: metadata?.plan || 'starter'
        }).eq('id', userId);
      }
    }

    // 3. Mark event as processed (Idempotency)
    await supabase.from('processed_events').insert({
      event_id: event.data.reference,
      event_type: event.event,
      processed_at: new Date().toISOString(),
      metadata: event.data
    });

    return NextResponse.json({ status: 'success' });

  } catch (err: any) {
    console.error('Paystack webhook error:', err);
    return NextResponse.json({ error: 'Internal processing error' }, { status: 500 });
  }
}