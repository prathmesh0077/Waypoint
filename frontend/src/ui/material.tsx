import type { ButtonHTMLAttributes, MouseEventHandler, ReactNode } from 'react'
import { useHref, useLinkClickHandler, type To } from 'react-router-dom'
import '@material/web/button/filled-button.js'
import '@material/web/button/filled-tonal-button.js'
import '@material/web/button/outlined-button.js'
import '@material/web/button/text-button.js'
import '@material/web/icon/icon.js'
import '@material/web/chips/filter-chip.js'
import '@material/web/iconbutton/icon-button.js'
import '@material/web/progress/linear-progress.js'

type ButtonProps = Pick<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className' | 'disabled' | 'type'
  | 'aria-label' | 'aria-pressed'> & {
    onClick?: MouseEventHandler<HTMLElement>
    variant?: 'filled' | 'tonal' | 'outlined' | 'text' | 'icon'
  }

export function Button({ variant, type = 'button', onClick, ...props }: ButtonProps) {
  const style = variant ?? (type === 'submit' ? 'filled' : props.className?.includes('text-button') ? 'text' : 'tonal')
  const attributes = { ...props, type, onClick }
  switch (style) {
    case 'filled': return <md-filled-button {...attributes} />
    case 'outlined': return <md-outlined-button {...attributes} />
    case 'text': return <md-text-button {...attributes} />
    case 'icon': return <md-icon-button {...attributes} />
    default: return <md-filled-tonal-button {...attributes} />
  }
}

export function ButtonLink({ to, children, className, label, variant = 'text', current }: {
  to: To; children: ReactNode; className?: string; label?: string; current?: boolean; variant?: 'filled' | 'tonal' | 'outlined' | 'text'
}) {
  const href = useHref(to)
  const follow = useLinkClickHandler<HTMLElement>(to)
  const props = { href, className, 'aria-label': label, 'aria-current': current ? 'page' as const : undefined, children,
    onClick: follow }
  switch (variant) {
    case 'filled': return <md-filled-button {...props} />
    case 'tonal': return <md-filled-tonal-button {...props} />
    case 'outlined': return <md-outlined-button {...props} />
    default: return <md-text-button {...props} />
  }
}

export function Icon({ name, size = 20, slot }: { name: string; size?: number; slot?: string }) {
  return <md-icon aria-hidden="true" slot={slot} style={{ fontSize: size, width: size, height: size }}>{name}</md-icon>
}

