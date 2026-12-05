import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { saveAdminResource } from '@/app/admin/actions'
import { DeleteResourceButton } from '@/components/admin/delete-resource-button'
import { ImageUploader } from '@/components/admin/image-uploader'
import { inputClass } from '@/components/forms/field'
import { adminResources, type AdminResource } from '@/lib/admin/resources'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Manage content', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

type AdminRow = Record<string, unknown>

const resourceNames: Record<AdminResource, string> = {
  categories: 'Categories',
  schools: 'Schools',
  products: 'Products & stock',
  projects: 'Projects',
  locations: 'Locations',
  posts: 'Journal posts',
  'site-content': 'Site content',
}

function isResource(value: string): value is AdminResource {
  return adminResources.includes(value as AdminResource)
}

function stringValue(row: AdminRow | null, key: string) {
  const value = row?.[key]
  return value === null || value === undefined ? '' : String(value)
}

function booleanValue(row: AdminRow | null, key: string, fallback = false) {
  const value = row?.[key]
  return value === undefined ? fallback : Boolean(value)
}

function linesValue(row: AdminRow | null, key: string) {
  const value = row?.[key]
  return Array.isArray(value) ? value.join('\n') : ''
}

function TextField({ row, name, label, type = 'text', required = false, step, placeholder }: { row: AdminRow | null; name: string; label: string; type?: string; required?: boolean; step?: string; placeholder?: string }) {
  return <label className="flex flex-col gap-1.5 text-sm font-medium">{label}<input name={name} type={type} required={required} step={step} placeholder={placeholder} defaultValue={stringValue(row, name)} className={inputClass} /></label>
}

function TextAreaField({ row, name, label, rows = 4, placeholder }: { row: AdminRow | null; name: string; label: string; rows?: number; placeholder?: string }) {
  return <label className="flex flex-col gap-1.5 text-sm font-medium">{label}<textarea name={name} rows={rows} placeholder={placeholder} defaultValue={stringValue(row, name)} className={`${inputClass} h-auto py-3 font-inherit`} /></label>
}

function LinesField({ row, name, label, placeholder }: { row: AdminRow | null; name: string; label: string; placeholder?: string }) {
  return <label className="flex flex-col gap-1.5 text-sm font-medium">{label}<textarea name={name} rows={4} placeholder={placeholder} defaultValue={linesValue(row, name)} className={`${inputClass} h-auto py-3 font-mono`} /></label>
}

function CheckboxField({ row, name, label, fallback = false }: { row: AdminRow | null; name: string; label: string; fallback?: boolean }) {
  return <label className="flex items-center gap-2 text-sm font-medium"><input name={name} type="checkbox" defaultChecked={booleanValue(row, name, fallback)} className="size-4 accent-primary" />{label}</label>
}

function SelectField({ row, name, label, options }: { row: AdminRow | null; name: string; label: string; options: { value: string; label: string }[] }) {
  return <label className="flex flex-col gap-1.5 text-sm font-medium">{label}<select name={name} defaultValue={stringValue(row, name)} className={inputClass}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
}

function recordId(resource: AdminResource, row: AdminRow) {
  return resource === 'site-content' ? `${String(row.key)}::${String(row.locale)}` : String(row.id)
}

function recordName(resource: AdminResource, row: AdminRow) {
  if (resource === 'site-content') return `${String(row.key)} (${String(row.locale)})`
  return String(row.name || row.title || row.slug || row.id)
}

function ResourceFields({ resource, row, categories, schools }: { resource: AdminResource; row: AdminRow | null; categories: AdminRow[]; schools: AdminRow[] }) {
  if (resource === 'categories') return <><TextField row={row} name="name" label="Name" required /><TextField row={row} name="slug" label="Slug" required placeholder="school-shirts" /><SelectField row={row} name="division" label="Division" options={[{ value: 'school', label: 'School' }, { value: 'corporate', label: 'Corporate' }, { value: 'hospitality', label: 'Hospitality' }]} /><TextField row={row} name="sort_order" label="Sort order" type="number" /></>

  if (resource === 'schools') return <><TextField row={row} name="name" label="Name" required /><TextField row={row} name="slug" label="Slug" required /><TextField row={row} name="name_dv" label="Dhivehi name" /><TextField row={row} name="island" label="Island" /><TextField row={row} name="colours" label="School colours" /><ImageUploader name="logo_path" label="School logo" bucket="site-media" defaultValues={stringValue(row, 'logo_path') ? [stringValue(row, 'logo_path')] : []} /><CheckboxField row={row} name="is_active" label="Visible on website" fallback /></>

  if (resource === 'products') {
    const variants = Array.isArray(row?.product_variants) ? (row.product_variants as AdminRow[]).map((variant) => [variant.size, variant.colour, variant.stock, variant.price ?? ''].join(' | ')).join('\n') : ''
    const selectedSchools = Array.isArray(row?.school_products) ? (row.school_products as AdminRow[]).map((link) => String(link.school_id)) : []
    return <><TextField row={row} name="name" label="Name" required /><TextField row={row} name="slug" label="Slug" required /><TextField row={row} name="name_dv" label="Dhivehi name" /><TextAreaField row={row} name="description" label="Description" rows={5} /><label className="flex flex-col gap-1.5 text-sm font-medium">Category<select name="category_id" defaultValue={stringValue(row, 'category_id')} className={inputClass}><option value="">No category</option>{categories.map((category) => <option key={String(category.id)} value={String(category.id)}>{String(category.name)}</option>)}</select></label><label className="flex flex-col gap-1.5 text-sm font-medium">Available at schools<select name="school_ids" multiple defaultValue={selectedSchools} className={`${inputClass} h-32 py-2`}>{schools.map((school) => <option key={String(school.id)} value={String(school.id)}>{String(school.name)}</option>)}</select><span className="font-normal text-muted-foreground">Hold Ctrl or Command to select multiple schools.</span></label><TextField row={row} name="base_price" label="Base price (MVR)" type="number" step="0.01" required /><ImageUploader name="image_paths" label="Product images" bucket="product-images" multiple defaultValues={Array.isArray(row?.image_paths) ? row.image_paths.map(String) : []} /><label className="flex flex-col gap-1.5 text-sm font-medium">Variants — one per line<textarea name="variants" rows={6} defaultValue={variants} placeholder="24 | White | 20 | 185" className={`${inputClass} h-auto py-3 font-mono`} /><span className="font-normal text-muted-foreground">Format: Size | Colour | Stock | Optional price</span></label><CheckboxField row={row} name="is_active" label="Visible on website" fallback /></>
  }

  if (resource === 'projects') return <><TextField row={row} name="title" label="Title" required /><TextField row={row} name="slug" label="Slug" required /><TextField row={row} name="category" label="Category" required /><TextAreaField row={row} name="summary" label="Summary" /><TextAreaField row={row} name="body" label="Project story" rows={8} /><ImageUploader name="photo_paths" label="Project photos" bucket="project-photos" multiple defaultValues={Array.isArray(row?.photo_paths) ? row.photo_paths.map(String) : []} /><TextField row={row} name="completed_on" label="Completed date" type="date" /><CheckboxField row={row} name="is_published" label="Published on website" /></>

  if (resource === 'locations') return <><TextField row={row} name="name" label="Location name" required /><TextField row={row} name="island" label="Island" required /><TextAreaField row={row} name="address" label="Address" /><TextField row={row} name="phone" label="Phone" /><TextAreaField row={row} name="hours" label="Opening hours" /><div className="grid gap-4 sm:grid-cols-2"><TextField row={row} name="lat" label="Latitude" type="number" step="any" /><TextField row={row} name="lng" label="Longitude" type="number" step="any" /></div><TextField row={row} name="sort_order" label="Sort order" type="number" /></>

  if (resource === 'posts') {
    const publishedAt = stringValue(row, 'published_at')
    const dateRow = publishedAt ? { ...row, published_at: publishedAt.slice(0, 16) } : row
    return <><TextField row={row} name="title" label="Title" required /><TextField row={row} name="slug" label="Slug" required /><TextField row={row} name="category" label="Category" required /><TextAreaField row={row} name="excerpt" label="Excerpt" /><TextAreaField row={row} name="body" label="Article body" rows={12} /><ImageUploader name="cover_path" label="Cover image" bucket="site-media" defaultValues={stringValue(row, 'cover_path') ? [stringValue(row, 'cover_path')] : []} /><SelectField row={row} name="locale" label="Language" options={[{ value: 'en', label: 'English' }, { value: 'dv', label: 'Dhivehi' }]} /><TextField row={dateRow} name="published_at" label="Publish date and time" type="datetime-local" /><CheckboxField row={{ ...row, is_published: Boolean(row?.published_at) }} name="is_published" label="Published" /></>
  }

  const jsonRow = row ? { ...row, json_value: JSON.stringify(row.value ?? {}, null, 2) } : { json_value: '{}', locale: 'en', is_visible: true }
  return <><TextField row={jsonRow} name="key" label="Content key" required placeholder="home.hero" /><SelectField row={jsonRow} name="locale" label="Language" options={[{ value: 'en', label: 'English' }, { value: 'dv', label: 'Dhivehi' }]} /><TextAreaField row={jsonRow} name="json_value" label="JSON value" rows={12} /><CheckboxField row={jsonRow} name="is_visible" label="Visible on website" fallback /></>
}

export default async function ManageResourcePage({ params, searchParams }: { params: Promise<{ resource: string }>; searchParams: Promise<{ edit?: string; saved?: string; deleted?: string }> }) {
  const { resource: rawResource } = await params
  if (!isResource(rawResource)) notFound()
  const resource = rawResource
  const query = await searchParams

  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')
  const { data: admin } = await supabase.from('admin_users').select('role').eq('user_id', user.id).maybeSingle()
  if (!admin) redirect('/admin/login')

  const table = resource === 'site-content' ? 'site_content' : resource
  const select = resource === 'products' ? '*,product_variants(id,size,colour,price,stock),school_products(school_id)' : '*'
  const orderColumn = resource === 'site-content' ? 'key' : resource === 'locations' || resource === 'categories' ? 'sort_order' : resource === 'posts' ? 'published_at' : resource === 'projects' ? 'title' : 'name'
  const [{ data, error }, { data: categoryData }, { data: schoolData }] = await Promise.all([
    supabase.from(table).select(select).order(orderColumn, { ascending: resource !== 'posts', nullsFirst: false }),
    supabase.from('categories').select('id,name').order('sort_order'),
    supabase.from('schools').select('id,name').eq('is_active', true).order('name'),
  ])
  if (error) throw new Error(`Could not load ${resourceNames[resource]}: ${error.message}`)

  const records = (data || []) as unknown as AdminRow[]
  const categories = (categoryData || []) as unknown as AdminRow[]
  const schools = (schoolData || []) as unknown as AdminRow[]
  const editRecord = query.edit ? records.find((record) => recordId(resource, record) === query.edit) || null : null
  const action = saveAdminResource.bind(null, resource, query.edit || '')
  const canEdit = admin.role === 'owner' || admin.role === 'manager'

  return (
    <div className="min-h-svh bg-secondary/50 px-4 py-8 md:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><Link href="/admin" className="text-sm font-semibold text-primary">← Dashboard</Link><h1 className="mt-1 text-3xl font-bold">{resourceNames[resource]}</h1></div>
          <Link href={`/admin/manage/${resource}`} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">Add new</Link>
        </div>

        <nav className="flex flex-wrap gap-2">{adminResources.map((item) => <Link key={item} href={`/admin/manage/${item}`} className={`rounded-full px-3 py-1.5 text-sm ${item === resource ? 'bg-ink text-ink-foreground' : 'bg-card'}`}>{resourceNames[item]}</Link>)}</nav>
        {query.saved && <p role="status" className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm font-medium">Saved successfully.</p>}
        {query.deleted && <p role="status" className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm font-medium">Deleted successfully.</p>}
        {!canEdit && <p className="rounded-xl border border-accent bg-card p-4 text-sm">Your staff role can view this content but cannot change it. Manager access is required.</p>}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.85fr)]">
          <section className="rounded-2xl bg-card p-5 shadow-sm">
            <h2 className="text-lg font-bold">Existing records</h2>
            <div className="mt-4 divide-y divide-border">
              {records.map((record) => {
                const id = recordId(resource, record)
                const name = recordName(resource, record)
                return <div key={id} className="flex items-center justify-between gap-4 py-3"><div className="min-w-0"><p className="truncate font-medium">{name}</p><p className="truncate text-xs text-muted-foreground">{stringValue(record, 'slug') || stringValue(record, 'island') || stringValue(record, 'division') || id}</p></div><div className="flex shrink-0 items-center gap-2"><Link href={`/admin/manage/${resource}?edit=${encodeURIComponent(id)}`} className="rounded-full border border-border px-4 py-2 text-sm font-semibold">Edit</Link>{canEdit && <DeleteResourceButton resource={resource} id={id} name={name} />}</div></div>
              })}
              {records.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No records yet. Use the form to create the first one.</p>}
            </div>
          </section>

          <section className="rounded-2xl bg-card p-5 shadow-sm lg:sticky lg:top-6">
            <h2 className="text-lg font-bold">{editRecord ? `Edit ${recordName(resource, editRecord)}` : `Add ${resourceNames[resource]}`}</h2>
            {canEdit ? <form action={action} className="mt-5 flex flex-col gap-4"><ResourceFields resource={resource} row={editRecord} categories={categories} schools={schools} /><button type="submit" className="mt-2 h-12 rounded-full bg-primary px-6 font-semibold text-primary-foreground">{editRecord ? 'Save changes' : 'Create record'}</button></form> : <p className="mt-4 text-sm text-muted-foreground">Ask an owner to upgrade your admin role.</p>}
          </section>
        </div>
      </div>
    </div>
  )
}
