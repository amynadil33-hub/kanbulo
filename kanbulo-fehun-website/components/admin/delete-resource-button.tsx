'use client'

import { deleteAdminResource } from '@/app/admin/actions'

export function DeleteResourceButton({ resource, id, name }: { resource: string; id: string; name: string }) {
  const action = deleteAdminResource.bind(null, resource, id)

  return (
    <form action={action} onSubmit={(event) => { if (!window.confirm(`Delete “${name}”? This cannot be undone.`)) event.preventDefault() }}>
      <button type="submit" className="rounded-full border border-destructive/40 px-4 py-2 text-sm font-semibold text-destructive hover:bg-destructive/5">Delete</button>
    </form>
  )
}
