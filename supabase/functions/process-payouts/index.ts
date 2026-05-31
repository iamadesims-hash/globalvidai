// supabase/functions/process-payouts/index.ts
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

const PAYSTACK_SECRET = Deno.env.get('PAYSTACK_SECRET_KEY')!;

async function processWeeklyPayouts() {
  // Get all successful referrals ready for payout
  const { data: referrals } = await supabase
    .from('referrals')
    .select('*, referrer:referrer_id(*)')
    .eq('status', 'successful')
    .eq('paid', false)
    .gt('commission_earned', 5000); // Minimum payout threshold

  for (const ref of referrals || []) {
    try {
      // Call Paystack Transfer API
      const response = await fetch('https://api.paystack.co/transfer', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source: "balance",
          amount: ref.commission_earned * 100, // in kobo
          recipient: ref.referrer.bank_recipient_code, // Pre-created
          reason: `Affiliate commission for referral ${ref.id}`
        }),
      });

      const result = await response.json();

      if (result.status) {
        await supabase
          .from('referrals')
          .update({ paid: true, paid_at: new Date().toISOString() })
          .eq('id', ref.id);
      }
    } catch (error) {
      console.error(`Failed to payout referral ${ref.id}:`, error);
    }
  }
}

Deno.serve(async () => {
  await processWeeklyPayouts();
  return new Response("Payouts processed", { status: 200 });
});