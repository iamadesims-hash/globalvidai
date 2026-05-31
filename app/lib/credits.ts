// lib/credits.ts
import { createServerClient } from './supabase';

export async function checkAndDeductCredits(userId: string, action: string = 'video_generation') {
  const supabase = createServerClient();

  // Get current profile
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('credits, subscription_tier')
    .eq('id', userId)
    .single();

  if (error || !profile) {
    throw new Error('User profile not found');
  }

  const creditsNeeded = action === 'video_generation' ? 5 : 1;

  // Pro users have unlimited credits
  if (profile.subscription_tier === 'pro') {
    return { allowed: true, remaining: 'unlimited' };
  }

  if ((profile.credits || 0) < creditsNeeded) {
    throw new Error(`Insufficient credits. You have ${profile.credits || 0} credits left.`);
  }

  // Deduct credits
  const { error: updateError } = await supabase
    .from('profiles')
    .update({ credits: (profile.credits || 0) - creditsNeeded })
    .eq('id', userId);

  if (updateError) throw new Error('Failed to deduct credits');

  // Log usage
  await supabase.from('usage_logs').insert({
    user_id: userId,
    action,
    credits_used: creditsNeeded,
  });

  return {
    allowed: true,
    remaining: (profile.credits || 0) - creditsNeeded
  };
}