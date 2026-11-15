import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { posts } from '@/lib/data'

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = posts.find((p) => p.slug === slug)
  return post ? { title: post.title, description: post.excerpt } : {}
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = posts.find((p) => p.slug === slug)
  if (!post) notFound()

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-14 md:px-8">
      <Link href="/journal" className="text-sm font-medium text-muted-foreground hover:text-foreground">← Journal</Link>
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">{post.category}</p>
      <h1 className="text-balance text-4xl font-bold md:text-5xl">{post.title}</h1>
      <p className="text-pretty text-xl leading-relaxed text-muted-foreground">{post.excerpt}</p>
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
        <Image src={post.image} alt="" fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-col gap-5 text-lg leading-relaxed">
        {post.body.map((para) => (
          <p key={para}>{para}</p>
        ))}
      </div>
    </article>
  )
}
