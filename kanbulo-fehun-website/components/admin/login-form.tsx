'use client'

import { useActionState } from 'react'
import { loginAdmin, type LoginResult } from '@/app/admin/actions'
import { Field, inputClass } from '@/components/forms/field'

export function AdminLoginForm() {
  const [state, action, pending] = useActionState<LoginResult, FormData>(loginAdmin, null)

  return (
    <form action={action} className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <Field label="Admin email" htmlFor="email">
        <input id="email" name="email" type="email" required autoComplete="username" className={inputClass} />
      </Field>
      <Field label="Password" htmlFor="password">
        <input id="password" name="password" type="password" required autoComplete="current-password" className={inputClass} />
      </Field>
      {state?.error && <p role="alert" className="text-sm font-medium text-destructive">{state.error}</p>}
      <button type="submit" disabled={pending} className="h-12 rounded-full bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-50">
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
