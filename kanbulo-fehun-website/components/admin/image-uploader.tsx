'use client'

import { useMemo, useRef, useState } from 'react'
import { ImagePlus, LoaderCircle, Trash2 } from 'lucide-react'
import { createSupabaseBrowserClient } from '@/lib/supabase/client'

type PublicBucket = 'product-images' | 'project-photos' | 'site-media'
type UploadedImage = { value: string; preview: string; storagePath?: string }

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const MAX_FILE_BYTES = 10 * 1024 * 1024

function safeFilename(filename: string) {
  return filename.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100) || 'image'
}

function storagePathFromUrl(value: string, bucket: PublicBucket) {
  const marker = `/storage/v1/object/public/${bucket}/`
  const index = value.indexOf(marker)
  return index === -1 ? undefined : decodeURIComponent(value.slice(index + marker.length))
}

export function ImageUploader({ name, label, bucket, multiple = false, defaultValues = [] }: { name: string; label: string; bucket: PublicBucket; multiple?: boolean; defaultValues?: string[] }) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), [])
  const inputRef = useRef<HTMLInputElement>(null)
  const [images, setImages] = useState<UploadedImage[]>(() => defaultValues.filter(Boolean).map((value) => ({
    value,
    preview: value.startsWith('http') || value.startsWith('/') ? value : supabase.storage.from(bucket).getPublicUrl(value).data.publicUrl,
    storagePath: storagePathFromUrl(value, bucket),
  })))
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function uploadFiles(files: FileList | null) {
    if (!files?.length) return
    const selected = Array.from(files)
    if (!multiple && selected.length > 1) return setError('Choose one image only.')
    if (selected.some((file) => !ALLOWED_TYPES.includes(file.type))) return setError('Upload JPG, PNG, WEBP or AVIF images only.')
    if (selected.some((file) => file.size > MAX_FILE_BYTES)) return setError('Each image must be 10 MB or smaller.')

    setUploading(true)
    setError('')
    const uploaded: UploadedImage[] = []
    try {
      for (const file of selected) {
        const path = `admin/${crypto.randomUUID()}-${safeFilename(file.name)}`
        const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false })
        if (uploadError) throw uploadError
        const publicUrl = supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
        uploaded.push({ value: publicUrl, preview: publicUrl, storagePath: path })
      }
      if (!multiple && images.length) {
        const previousPaths = images.flatMap((image) => {
          const path = image.storagePath || storagePathFromUrl(image.value, bucket)
          return path ? [path] : []
        })
        if (previousPaths.length) await supabase.storage.from(bucket).remove(previousPaths)
      }
      setImages((current) => multiple ? [...current, ...uploaded] : uploaded)
    } catch (uploadError) {
      if (uploaded.length) await supabase.storage.from(bucket).remove(uploaded.flatMap((image) => image.storagePath ? [image.storagePath] : []))
      setError(uploadError instanceof Error ? uploadError.message : 'The image could not be uploaded.')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function removeImage(index: number) {
    const image = images[index]
    const path = image.storagePath || storagePathFromUrl(image.value, bucket)
    if (path) {
      const { error: removeError } = await supabase.storage.from(bucket).remove([path])
      if (removeError) return setError(removeError.message)
    }
    setImages((current) => current.filter((_, currentIndex) => currentIndex !== index))
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      <input type="hidden" name={name} value={multiple ? images.map((image) => image.value).join('\n') : images[0]?.value || ''} />
      {images.length > 0 && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{images.map((image, index) => <div key={`${image.value}-${index}`} className="relative aspect-square overflow-hidden rounded-xl border border-border bg-secondary"><img src={image.preview} alt="Uploaded preview" className="size-full object-cover" /><button type="button" onClick={() => void removeImage(index)} aria-label="Remove image" className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-background/90 text-destructive shadow"><Trash2 className="size-4" /></button></div>)}</div>}
      <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className="flex h-11 items-center justify-center gap-2 rounded-lg border border-dashed border-primary/50 bg-primary/5 px-4 text-sm font-semibold text-primary disabled:opacity-50">
        {uploading ? <><LoaderCircle className="size-4 animate-spin" /> Uploading…</> : <><ImagePlus className="size-4" /> {multiple ? 'Upload images' : images.length ? 'Replace image' : 'Upload image'}</>}
      </button>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} onChange={(event) => void uploadFiles(event.target.files)} className="sr-only" />
      <p className="text-xs text-muted-foreground">JPG, PNG, WEBP or AVIF. Maximum 10 MB per image.</p>
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  )
}
