import Link from 'next/link'

export function EmptyState({ title, text, href, cta }: { title: string; text: string; href?: string; cta?: string }) {
  return (
    <div className="frame pb-28">
      <div className="bg-raise p-8 lg:ml-[calc(var(--axis)-var(--margin))] md:p-12">
        <h2 className="text-[clamp(1.75rem,1.4rem+1.2vw,2.4rem)]">{title}</h2>
        <p className="mt-4 max-w-[48ch]">{text}</p>
        {href && cta && (
          <Link href={href} className="btn mt-8">
            {cta}
          </Link>
        )}
      </div>
    </div>
  )
}
