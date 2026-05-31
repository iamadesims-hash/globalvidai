// Inside 'checkout.session.completed' case
case 'checkout.session.completed':
  const session = event.data.object as Stripe.Checkout.Session;
  const userId = session.metadata?.userId;
  const creditsToAdd = parseInt(session.metadata?.credits || '0');

  if (userId && creditsToAdd > 0) {
    await supabase.from('profiles').update({
      credits: supabase.raw('credits + ?', [creditsToAdd])
    }).eq('id', userId);
  }
  break;