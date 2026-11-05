import { useEffect, useState, type ReactNode } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

const DESKTOP_QUERY = '(min-width: 1024px)'

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(DESKTOP_QUERY).matches : true,
  )

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_QUERY)
    const update = () => setIsDesktop(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  return isDesktop
}

interface DashboardCollapsibleProps {
  title: string
  description?: string
  headerAction?: ReactNode
  children: ReactNode
}

export function DashboardCollapsible({
  title,
  description,
  headerAction,
  children,
}: DashboardCollapsibleProps) {
  const isDesktop = useIsDesktop()
  const [open, setOpen] = useState(false)
  const expanded = isDesktop || open

  return (
    <article className="h-full rounded-xl border border-neutral-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        {isDesktop ? (
          <h3 className="min-w-0 text-sm font-semibold text-neutral-900">{title}</h3>
        ) : (
          <button
            type="button"
            className="flex min-w-0 flex-1 items-start gap-2 text-left"
            aria-expanded={expanded}
            onClick={() => setOpen((value) => !value)}
          >
            {expanded ? (
              <ChevronUp className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" aria-hidden />
            ) : (
              <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-neutral-500" aria-hidden />
            )}
            <span className="text-sm font-semibold text-neutral-900">{title}</span>
          </button>
        )}
        {headerAction}
      </div>

      {expanded && (
        <div className="mt-4">
          {description && (
            <p className="mb-4 text-xs text-neutral-500">{description}</p>
          )}
          {children}
        </div>
      )}
    </article>
  )
}
