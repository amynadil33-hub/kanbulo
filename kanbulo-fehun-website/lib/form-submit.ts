'use client'

export type ActionResult = { ok: true; reference: string } | { ok: false; error: string }

async function submitForm(type: 'quote' | 'order', form: FormData): Promise<ActionResult> {
  form.set('formType', type)

  try {
    const response = await fetch('/api/forms', {
      method: 'POST',
      body: form,
    })
    const result = (await response.json()) as ActionResult

    if (!response.ok && result.ok) {
      return { ok: false, error: 'We could not send your request. Please try again.' }
    }
    return result
  } catch {
    return { ok: false, error: 'We could not reach the server. Please check your connection and try again.' }
  }
}

export function submitQuote(_: ActionResult | null, form: FormData) {
  return submitForm('quote', form)
}

export function submitOrder(_: ActionResult | null, form: FormData) {
  return submitForm('order', form)
}
