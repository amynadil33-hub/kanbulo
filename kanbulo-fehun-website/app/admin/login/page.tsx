import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AdminLoginForm } from '@/components/admin/login-form'
import { getSupabasePublicConfig } from '@/lib/supabase/config'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Admin sign in', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

export default async function AdminLoginPage() {
  const configured = getSupabasePublicConfig()
  if (configured) {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) redirect('/admin')
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-secondary/50 px-4 py-12">
      <div className="flex w-full max-w-md flex-col gap-6">
        <Link href="/" className="mx-auto rounded-lg bg-background p-3">
          <Image src="/brand/kanbulo-logo.png" alt="Kan’bulo Fehun" width={190} height={60} className="h-11 w-auto" priority />
        </Link>
        <div className="text-center">
          <h1 className="text-3xl font-bold">Admin sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">Manage orders, quote requests and website records.</p>
        </div>
        {configured ? (
          <AdminLoginForm />
        ) : (
          <div className="rounded-xl border border-destructive/30 bg-card p-5 text-sm leading-relaxed">
            Supabase is not configured yet. Add the required environment variables in Vercel, then redeploy.
          </div>
        )}
      </div>
    </div>
  )
}
