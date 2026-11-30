'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export type LoginResult = { error: string } | null

function value(form: FormData, key: string, max = 200) {
  const entry = form.get(key)
  return typeof entry === 'string' ? entry.trim().slice(0, max) : ''
}

function approvedAdminEmails() {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
}

export async function loginAdmin(_: LoginResult, form: FormData): Promise<LoginResult> {
  const email = value(form, 'email').toLowerCase()
  const password = value(form, 'password', 500)
  if (!email || !password) return { error: 'Enter your email and password.' }

  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error || !data.user) return { error: 'The email or password is incorrect.' }

  const admin = createSupabaseAdminClient()
  const { data: existingAdmin, error: lookupError } = await admin
    .from('admin_users')
    .select('role')
    .eq('user_id', data.user.id)
    .maybeSingle()

  if (lookupError) {
    await supabase.auth.signOut()
    return { error: 'Admin access could not be verified. Check the Supabase migration.' }
  }

  if (!existingAdmin && approvedAdminEmails().includes(email)) {
    const { error: createError } = await admin.from('admin_users').insert({ user_id: data.user.id, role: 'owner' })
    if (createError) {
      await supabase.auth.signOut()
      return { error: 'Your admin role could not be created.' }
    }
  } else if (!existingAdmin) {
    await supabase.auth.signOut()
    return { error: 'This account is not approved for admin access.' }
  }

  redirect('/admin')
}

export async function logoutAdmin() {
  const supabase = await createSupabaseServerClient()
  await supabase.auth.signOut()
  redirect('/admin/login')
}

async function requireAdmin() {
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')

  const { data: admin } = await supabase
    .from('admin_users')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle()
  if (!admin) redirect('/admin/login')
  return supabase
}

const ORDER_STATUSES = ['pending_payment', 'payment_submitted', 'verified', 'ready', 'completed', 'cancelled']
const QUOTE_STATUSES = ['new', 'in_review', 'quoted', 'won', 'closed']

export async function updateOrderStatus(id: string, form: FormData) {
  const status = value(form, 'status', 40)
  if (!ORDER_STATUSES.includes(status)) throw new Error('Invalid order status')
  const supabase = await requireAdmin()
  const { error } = await supabase.from('orders').update({ status }).eq('id', id)
  if (error) throw new Error('Could not update the order')
  revalidatePath('/admin')
}

export async function updateQuoteStatus(id: string, form: FormData) {
  const status = value(form, 'status', 40)
  if (!QUOTE_STATUSES.includes(status)) throw new Error('Invalid quote status')
  const supabase = await requireAdmin()
  const { error } = await supabase.from('quote_requests').update({ status }).eq('id', id)
  if (error) throw new Error('Could not update the quote')
  revalidatePath('/admin')
}
