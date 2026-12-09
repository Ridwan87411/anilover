export default function Brand({ compact = false, link = true }) {
  const content = (
    <>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 64 64" role="img">
          <path d="M24 29c-6-1-11 3-12 9-2 8 5 15 12 12 4-2 5-6 8-6s4 4 8 6c7 3 14-4 12-12-1-6-6-10-12-9-3 1-5 3-8 3s-5-2-8-3Z" />
          <circle cx="17" cy="21" r="7" /><circle cx="31" cy="15" r="7" />
          <circle cx="47" cy="21" r="7" />
        </svg>
      </span>
      <span>Ani<span>Lover</span></span>
    </>
  )

  const className = `brand ${compact ? 'brand--compact' : ''} ${!link ? 'market-static-brand' : ''}`.trim()
  return link ? <a className={className} href="#top" aria-label="AniLover home">{content}</a> : <div className={className} aria-label="AniLover marketplace">{content}</div>
}
