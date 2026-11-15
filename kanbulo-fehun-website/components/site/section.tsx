import { cn } from '@/lib/utils'

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary', className)}>
      <span className="stitch inline-block h-0.5 w-8" aria-hidden />
      {children}
    </p>
  )
}

export function PageHero({
  eyebrow,
  title,
  body,
  children,
}: {
  eyebrow: string
  title: string
  body?: string
  children?: React.ReactNode
}) {
  return (
    <section className="border-b border-border bg-secondary/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-14 md:px-8 md:py-20">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="max-w-3xl text-balance text-4xl font-bold md:text-6xl">{title}</h1>
        {body && <p className="max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">{body}</p>}
        {children}
      </div>
    </section>
  )
}

export function DemoNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-accent bg-accent/10 px-4 py-3 text-sm leading-relaxed text-foreground">
      <span className="font-semibold">Demo data · </span>
      {children}
    </p>
  )
}
