interface NewsCardProps {
  title: string
  url: string
  source: string
  summary: string | null
  publishedAt: Date | string
}

export default function NewsCard({ title, url, source, summary, publishedAt }: NewsCardProps) {
  const date = new Date(publishedAt)
  const isToday = new Date().toDateString() === date.toDateString()
  const dateStr = isToday
    ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : date.toLocaleDateString()

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block border rounded-lg p-3 hover:bg-muted/30 transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium leading-snug line-clamp-2">{title}</h3>
        <span className="text-xs text-muted-foreground shrink-0">{dateStr}</span>
      </div>
      {summary && (
        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{summary}</p>
      )}
      <div className="text-xs text-muted-foreground mt-2">{source}</div>
    </a>
  )
}
