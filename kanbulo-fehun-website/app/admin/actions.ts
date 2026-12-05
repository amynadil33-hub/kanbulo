'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { adminResources, type AdminResource } from '@/lib/admin/resources'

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

  // Check the role with the signed-in user's session first. This respects RLS and
  // does not make every login depend on the server secret key.
  const { data: existingAdmin, error: lookupError } = await supabase
    .from('admin_users')
    .select('role')
    .eq('user_id', data.user.id)
    .maybeSingle()

  if (lookupError) {
    console.error('Authenticated admin lookup failed:', lookupError.code, lookupError.message)
    await supabase.auth.signOut()
    return { error: `Admin table check failed (${lookupError.code || 'unknown'}). Confirm the migration and RLS policies.` }
  }

  if (!existingAdmin && approvedAdminEmails().includes(email)) {
    const admin = createSupabaseAdminClient()
    const { error: createError } = await admin.from('admin_users').insert({ user_id: data.user.id, role: 'owner' })
    if (createError) {
      console.error('Admin role creation failed:', createError.code, createError.message)
      await supabase.auth.signOut()
      return { error: `Admin role creation failed (${createError.code || 'unknown'}). Check SUPABASE_SECRET_KEY and ADMIN_EMAILS.` }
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
  return { supabase, role: admin.role as 'owner' | 'manager' | 'staff' }
}

const ORDER_STATUSES = ['pending_payment', 'payment_submitted', 'verified', 'ready', 'completed', 'cancelled']
const QUOTE_STATUSES = ['new', 'in_review', 'quoted', 'won', 'closed']

export async function updateOrderStatus(id: string, form: FormData) {
  const status = value(form, 'status', 40)
  if (!ORDER_STATUSES.includes(status)) throw new Error('Invalid order status')
  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('orders').update({ status }).eq('id', id)
  if (error) throw new Error('Could not update the order')
  revalidatePath('/admin')
}

export async function updateQuoteStatus(id: string, form: FormData) {
  const status = value(form, 'status', 40)
  if (!QUOTE_STATUSES.includes(status)) throw new Error('Invalid quote status')
  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('quote_requests').update({ status }).eq('id', id)
  if (error) throw new Error('Could not update the quote')
  revalidatePath('/admin')
}

function isResource(resource: string): resource is AdminResource {
  return adminResources.includes(resource as AdminResource)
}

function optional(form: FormData, key: string, max = 5000) {
  return value(form, key, max) || null
}

function checked(form: FormData, key: string) {
  return form.get(key) === 'on'
}

function numberValue(form: FormData, key: string, fallback = 0) {
  const parsed = Number(value(form, key, 50))
  return Number.isFinite(parsed) ? parsed : fallback
}

function lines(form: FormData, key: string) {
  return value(form, key, 20_000).split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
}

function required(form: FormData, key: string, label: string, max = 500) {
  const result = value(form, key, max)
  if (!result) throw new Error(`${label} is required.`)
  return result
}

function slug(form: FormData) {
  const result = required(form, 'slug', 'Slug', 160).toLowerCase()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(result)) throw new Error('Slug must use lowercase letters, numbers and hyphens only.')
  return result
}

function parseVariants(form: FormData) {
  return lines(form, 'variants').map((line, index) => {
    const [size, colour, stockText, priceText] = line.split('|').map((part) => part.trim())
    const stock = Number(stockText)
    const price = priceText ? Number(priceText) : null
    if (!size || !colour || !Number.isInteger(stock) || stock < 0 || (price !== null && (!Number.isFinite(price) || price < 0))) {
      throw new Error(`Variant line ${index + 1} must be: Size | Colour | Stock | Optional price`)
    }
    return { size, colour, stock, price }
  })
}

function splitSiteContentId(id: string) {
  const separator = id.lastIndexOf('::')
  return separator === -1 ? null : { key: id.slice(0, separator), locale: id.slice(separator + 2) }
}

export async function saveAdminResource(resourceName: string, id: string, form: FormData) {
  if (!isResource(resourceName)) throw new Error('Unknown admin resource.')
  const { supabase, role } = await requireAdmin()
  if (role === 'staff') throw new Error('Manager access is required to edit website content.')

  let error: { message: string } | null = null

  if (resourceName === 'categories') {
    const payload = { slug: slug(form), name: required(form, 'name', 'Name'), division: required(form, 'division', 'Division', 30), sort_order: numberValue(form, 'sort_order') }
    const result = id ? await supabase.from('categories').update(payload).eq('id', id) : await supabase.from('categories').insert(payload)
    error = result.error
  } else if (resourceName === 'schools') {
    const payload = { slug: slug(form), name: required(form, 'name', 'Name'), name_dv: optional(form, 'name_dv'), island: optional(form, 'island'), colours: optional(form, 'colours'), logo_path: optional(form, 'logo_path'), is_active: checked(form, 'is_active') }
    const result = id ? await supabase.from('schools').update(payload).eq('id', id) : await supabase.from('schools').insert(payload)
    error = result.error
  } else if (resourceName === 'products') {
    const payload = { slug: slug(form), name: required(form, 'name', 'Name'), name_dv: optional(form, 'name_dv'), description: optional(form, 'description', 10_000), category_id: optional(form, 'category_id', 100), base_price: numberValue(form, 'base_price'), image_paths: lines(form, 'image_paths'), is_active: checked(form, 'is_active') }
    if (payload.base_price < 0) throw new Error('Price cannot be negative.')
    const variants = parseVariants(form)
    const schoolIds = form.getAll('school_ids').filter((entry): entry is string => typeof entry === 'string' && entry.length > 0)
    const result = id
      ? await supabase.from('products').update(payload).eq('id', id).select('id').single()
      : await supabase.from('products').insert(payload).select('id').single()
    error = result.error
    const productId = result.data?.id
    if (!error && productId) {
      const removeResult = await supabase.from('product_variants').delete().eq('product_id', productId)
      error = removeResult.error
      if (!error && variants.length) {
        const variantResult = await supabase.from('product_variants').insert(variants.map((variant) => ({ ...variant, product_id: productId })))
        error = variantResult.error
      }
      if (!error) {
        const removeSchoolsResult = await supabase.from('school_products').delete().eq('product_id', productId)
        error = removeSchoolsResult.error
      }
      if (!error && schoolIds.length) {
        const schoolResult = await supabase.from('school_products').insert(schoolIds.map((schoolId) => ({ product_id: productId, school_id: schoolId })))
        error = schoolResult.error
      }
    }
  } else if (resourceName === 'projects') {
    const payload = { slug: slug(form), title: required(form, 'title', 'Title'), category: required(form, 'category', 'Category'), summary: optional(form, 'summary', 2000), body: optional(form, 'body', 20_000), photo_paths: lines(form, 'photo_paths'), is_published: checked(form, 'is_published'), completed_on: optional(form, 'completed_on', 20) }
    const result = id ? await supabase.from('projects').update(payload).eq('id', id) : await supabase.from('projects').insert(payload)
    error = result.error
  } else if (resourceName === 'locations') {
    const latitude = optional(form, 'lat', 30)
    const longitude = optional(form, 'lng', 30)
    const payload = { name: required(form, 'name', 'Name'), island: required(form, 'island', 'Island'), address: optional(form, 'address', 2000), phone: optional(form, 'phone'), hours: optional(form, 'hours', 1000), lat: latitude === null ? null : Number(latitude), lng: longitude === null ? null : Number(longitude), sort_order: numberValue(form, 'sort_order') }
    if ((payload.lat !== null && !Number.isFinite(payload.lat)) || (payload.lng !== null && !Number.isFinite(payload.lng))) throw new Error('Latitude and longitude must be numbers.')
    const result = id ? await supabase.from('locations').update(payload).eq('id', id) : await supabase.from('locations').insert(payload)
    error = result.error
  } else if (resourceName === 'posts') {
    const payload = { slug: slug(form), title: required(form, 'title', 'Title'), category: required(form, 'category', 'Category'), excerpt: optional(form, 'excerpt', 2000), body: optional(form, 'body', 30_000), cover_path: optional(form, 'cover_path', 1000), locale: required(form, 'locale', 'Locale', 2), published_at: checked(form, 'is_published') ? (optional(form, 'published_at', 40) || new Date().toISOString()) : null }
    const result = id ? await supabase.from('posts').update(payload).eq('id', id) : await supabase.from('posts').insert(payload)
    error = result.error
  } else if (resourceName === 'site-content') {
    const key = required(form, 'key', 'Key', 200)
    const locale = required(form, 'locale', 'Locale', 2)
    let jsonValue: unknown
    try { jsonValue = JSON.parse(required(form, 'json_value', 'JSON value', 30_000)) } catch { throw new Error('Site content value must be valid JSON.') }
    const original = id ? splitSiteContentId(id) : null
    if (original && (original.key !== key || original.locale !== locale)) {
      const removeResult = await supabase.from('site_content').delete().eq('key', original.key).eq('locale', original.locale)
      if (removeResult.error) error = removeResult.error
    }
    if (!error) {
      const result = await supabase.from('site_content').upsert({ key, locale, value: jsonValue, is_visible: checked(form, 'is_visible'), updated_at: new Date().toISOString() })
      error = result.error
    }
  }

  if (error) throw new Error(`Supabase could not save this record: ${error.message}`)
  revalidatePath('/admin')
  revalidatePath(`/admin/manage/${resourceName}`)
  redirect(`/admin/manage/${resourceName}?saved=1`)
}

export async function deleteAdminResource(resourceName: string, id: string) {
  if (!isResource(resourceName)) throw new Error('Unknown admin resource.')
  const { supabase, role } = await requireAdmin()
  if (role === 'staff') throw new Error('Manager access is required to delete website content.')

  const table = resourceName === 'site-content' ? 'site_content' : resourceName
  const siteContentId = resourceName === 'site-content' ? splitSiteContentId(id) : null
  const result = siteContentId
    ? await supabase.from('site_content').delete().eq('key', siteContentId.key).eq('locale', siteContentId.locale)
    : await supabase.from(table).delete().eq('id', id)
  if (result.error) throw new Error(`Supabase could not delete this record: ${result.error.message}`)

  revalidatePath('/admin')
  revalidatePath(`/admin/manage/${resourceName}`)
  redirect(`/admin/manage/${resourceName}?deleted=1`)
}
