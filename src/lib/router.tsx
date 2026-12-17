import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react'

const EVT = 'imtihan:navigate'

export function navigate(to: string, replace = false) {
  if (to === window.location.pathname + window.location.hash) return
  if (replace) window.history.replaceState(null, '', to)
  else window.history.pushState(null, '', to)
  window.dispatchEvent(new Event(EVT))
  const hash = to.split('#')[1]
  if (hash) {
    requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }))
  } else window.scrollTo({ top: 0 })
}

export function usePath() {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => {
    const on = () => setPath(window.location.pathname)
    window.addEventListener('popstate', on)
    window.addEventListener(EVT, on)
    return () => {
      window.removeEventListener('popstate', on)
      window.removeEventListener(EVT, on)
    }
  }, [])
  return path
}

/** Tautan internal tanpa memuat ulang halaman. */
export function Link({ to, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  if (/^(https?:|mailto:|tel:)/.test(to)) return <a href={to} onClick={onClick} {...rest} />
  return (
    <a
      href={to}
      {...rest}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e)
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        const [p, h] = to.split('#')
        if (p === '' || p === window.location.pathname) {
          if (h) {
            e.preventDefault()
            document.getElementById(h)?.scrollIntoView({ behavior: 'smooth' })
            window.history.replaceState(null, '', to)
          }
          return
        }
        e.preventDefault()
        navigate(to)
      }}
    />
  )
}
