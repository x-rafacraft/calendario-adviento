import { supabase } from '../supabase'

export function getAdventDays() {
  return supabase
    .from('advent_days')
    .select('*')
    .order('day_number', { ascending: true })
}

export function markAdventDayOpened(dayNumber) {
  return supabase
    .from('advent_days')
    .update({ is_opened: true, opened_at: new Date().toISOString() })
    .eq('day_number', dayNumber)
    .select()
    .single()
}

export function saveAdventDay(dayNumber, values) {
  return supabase
    .from('advent_days')
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq('day_number', dayNumber)
    .select()
    .single()
}

export function redeemAdventVoucher(dayNumber) {
  return supabase
    .from('advent_days')
    .update({ voucher_redeemed: true })
    .eq('day_number', dayNumber)
    .select()
    .single()
}