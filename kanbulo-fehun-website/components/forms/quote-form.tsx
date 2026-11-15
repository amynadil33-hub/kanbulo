'use client'

import { useActionState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { submitQuote, type ActionResult } from '@/app/actions'
import { Field, inputClass } from '@/components/forms/field'
import { corporateCategories, hospitalityCategories } from '@/lib/data'

const options = [...corporateCategories.map((c) => c.title), ...hospitalityCategories.map((c) => c.title), 'School (bulk)', 'Other']

export function QuoteForm({ defaultCategory }: { defaultCategory?: string }) {
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(submitQuote, null)
  const initial = defaultCategory === 'hospitality' ? 'Hotels & Resorts' : defaultCategory === 'corporate' ? 'Office & Administrative' : ''

  if (state?.ok) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-8">
        <CheckCircle2 className="size-10 text-primary" aria-hidden />
        <h2 className="text-2xl font-bold">Enquiry received</h2>
        <p className="leading-relaxed text-muted-foreground">
          Your reference is <span className="font-semibold text-foreground">{state.reference}</span>. Our corporate team will be in touch shortly.
        </p>
        {state.demo && <p className="text-sm text-muted-foreground">Demo mode: validated but not stored until Supabase is connected.</p>}
      </div>
    )
  }

  return (
    <form action={action} className="grid gap-5 rounded-2xl border border-border bg-card p-6 md:grid-cols-2 md:p-8">
      <Field label="Organisation" htmlFor="organisation"><input id="organisation" name="organisation" required autoComplete="organization" className={inputClass} /></Field>
      <Field label="Contact name" htmlFor="contact"><input id="contact" name="contact" required autoComplete="name" className={inputClass} /></Field>
      <Field label="Phone" htmlFor="phone"><input id="phone" name="phone" type="tel" required autoComplete="tel" className={inputClass} /></Field>
      <Field label="Email" htmlFor="email"><input id="email" name="email" type="email" autoComplete="email" className={inputClass} /></Field>
      <Field label="Uniform category" htmlFor="category">
        <select id="category" name="category" required defaultValue={initial} className={inputClass}>
          <option value="" disabled>Select a category</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </Field>
      <Field label="Estimated quantity" htmlFor="quantity"><input id="quantity" name="quantity" type="number" min={1} required className={inputClass} /></Field>
      <Field label="Required delivery date" htmlFor="deliveryDate"><input id="deliveryDate" name="deliveryDate" type="date" className={inputClass} /></Field>
      <Field label="Logo or reference files (up to 5, 5 MB each)" htmlFor="files">
        <input id="files" name="files" type="file" multiple accept="image/png,image/jpeg,image/webp,application/pdf" className="pt-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-secondary file:px-4 file:py-2 file:text-sm file:font-semibold" />
      </Field>
      <div className="md:col-span-2">
        <Field label="Specifications" htmlFor="specs">
          <textarea id="specs" name="specs" rows={5} placeholder="Garment types, fabrics, colours, sizes, branding placement…" className={`${inputClass} h-auto py-3 leading-relaxed`} />
        </Field>
      </div>
      {state && !state.ok && <p role="alert" className="text-sm font-medium text-destructive md:col-span-2">{state.error}</p>}
      <button type="submit" disabled={pending} className="h-12 rounded-full bg-primary px-8 font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50 md:col-span-2 md:w-fit">
        {pending ? 'Sending…' : 'Submit enquiry'}
      </button>
    </form>
  )
}
