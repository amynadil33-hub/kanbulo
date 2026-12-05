import { cache } from 'react'
import { createClient } from '@supabase/supabase-js'
import {
  locations as fallbackLocations,
  posts as fallbackPosts,
  products as fallbackProducts,
  projects as fallbackProjects,
  schools as fallbackSchools,
  type Location,
  type Post,
  type Product,
  type Project,
  type School,
} from '@/lib/data'
import { getSupabasePublicConfig } from '@/lib/supabase/config'

type DataResult<T> = { data: T; isLive: boolean }

type ProductRecord = {
  slug: string
  name: string
  description: string | null
  base_price: number | string
  image_paths: string[] | null
  categories: { name: string; division: string } | { name: string; division: string }[] | null
  product_variants: { size: string; colour: string; stock: number; price: number | string | null }[] | null
  school_products: { schools: { slug: string } | { slug: string }[] | null }[] | null
}

function publicClient() {
  const config = getSupabasePublicConfig()
  if (!config) return null
  return createClient(config.url, config.key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  })
}

function first<T>(value: T | T[] | null) {
  return Array.isArray(value) ? value[0] || null : value
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)))
}

function mapProduct(record: ProductRecord): Product {
  const category = first(record.categories)
  const variants = record.product_variants || []
  const schoolSlugs = (record.school_products || []).flatMap((link) => {
    const school = first(link.schools)
    return school?.slug ? [school.slug] : []
  })
  return {
    slug: record.slug,
    name: record.name,
    description: record.description || '',
    category: category?.name || 'Uncategorised',
    division: category?.division === 'corporate' || category?.division === 'hospitality' ? category.division : 'school',
    price: Number(record.base_price),
    sizes: unique(variants.map((variant) => variant.size)),
    colours: unique(variants.map((variant) => variant.colour)),
    stock: variants.reduce((total, variant) => total + Number(variant.stock), 0),
    image: record.image_paths?.[0] || '/placeholder.jpg',
    schools: unique(schoolSlugs),
  }
}

export const getPublicProducts = cache(async (): Promise<DataResult<Product[]>> => {
  const supabase = publicClient()
  if (!supabase) return { data: fallbackProducts, isLive: false }
  const { data, error } = await supabase
    .from('products')
    .select('slug,name,description,base_price,image_paths,categories(name,division),product_variants(size,colour,stock,price),school_products(schools(slug))')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
  if (error) {
    console.error('Public products query failed:', error.code, error.message)
    return { data: fallbackProducts, isLive: false }
  }
  return { data: ((data || []) as unknown as ProductRecord[]).map(mapProduct), isLive: true }
})

export const getPublicProduct = cache(async (slug: string) => {
  const products = await getPublicProducts()
  return { data: products.data.find((product) => product.slug === slug) || null, isLive: products.isLive }
})

export const getPublicSchools = cache(async (): Promise<DataResult<School[]>> => {
  const supabase = publicClient()
  if (!supabase) return { data: fallbackSchools, isLive: false }
  const { data, error } = await supabase.from('schools').select('slug,name,island,colours').eq('is_active', true).order('name')
  if (error) {
    console.error('Public schools query failed:', error.code, error.message)
    return { data: fallbackSchools, isLive: false }
  }
  return { data: (data || []).map((school) => ({ slug: school.slug, name: school.name, island: school.island || '', colours: school.colours || '' })), isLive: true }
})

export const getPublicProjects = cache(async (): Promise<DataResult<Project[]>> => {
  const supabase = publicClient()
  if (!supabase) return { data: fallbackProjects, isLive: false }
  const { data, error } = await supabase.from('projects').select('slug,title,category,summary,photo_paths').eq('is_published', true).order('completed_on', { ascending: false, nullsFirst: false })
  if (error) {
    console.error('Public projects query failed:', error.code, error.message)
    return { data: fallbackProjects, isLive: false }
  }
  return { data: (data || []).map((project) => ({ slug: project.slug, title: project.title, category: project.category as Project['category'], summary: project.summary || '', image: project.photo_paths?.[0] || '/placeholder.jpg' })), isLive: true }
})

export const getPublicLocations = cache(async (): Promise<DataResult<Location[]>> => {
  const supabase = publicClient()
  if (!supabase) return { data: fallbackLocations, isLive: false }
  const { data, error } = await supabase.from('locations').select('id,name,island,address,phone,lat,lng').order('sort_order')
  if (error) {
    console.error('Public locations query failed:', error.code, error.message)
    return { data: fallbackLocations, isLive: false }
  }
  return { data: (data || []).map((location) => ({ id: location.id, name: location.name, island: location.island, address: location.address || '', phone: location.phone || '', mapQuery: location.lat !== null && location.lng !== null ? `${location.lat},${location.lng}` : `${location.address || location.name}, ${location.island}, Maldives` })), isLive: true }
})

export const getPublicPosts = cache(async (): Promise<DataResult<Post[]>> => {
  const supabase = publicClient()
  if (!supabase) return { data: fallbackPosts, isLive: false }
  const { data, error } = await supabase.from('posts').select('slug,title,category,excerpt,body,cover_path').eq('locale', 'en').not('published_at', 'is', null).lte('published_at', new Date().toISOString()).order('published_at', { ascending: false })
  if (error) {
    console.error('Public posts query failed:', error.code, error.message)
    return { data: fallbackPosts, isLive: false }
  }
  return { data: (data || []).map((post) => ({ slug: post.slug, title: post.title, category: post.category as Post['category'], excerpt: post.excerpt || '', image: post.cover_path || '/placeholder.jpg', body: String(post.body || '').split(/\n\s*\n/).map((paragraph: string) => paragraph.trim()).filter(Boolean) })), isLive: true }
})

export const getPublicPost = cache(async (slug: string) => {
  const posts = await getPublicPosts()
  return { data: posts.data.find((post) => post.slug === slug) || null, isLive: posts.isLive }
})

export const getPublicSiteContent = cache(async (key: string, locale = 'en'): Promise<Record<string, unknown> | null> => {
  const supabase = publicClient()
  if (!supabase) return null
  const { data, error } = await supabase.from('site_content').select('value').eq('key', key).eq('locale', locale).eq('is_visible', true).maybeSingle()
  if (error) {
    console.error('Public site content query failed:', error.code, error.message)
    return null
  }
  return data?.value && typeof data.value === 'object' && !Array.isArray(data.value) ? data.value as Record<string, unknown> : null
})
