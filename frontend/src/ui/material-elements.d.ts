import type { DetailedHTMLProps, HTMLAttributes } from 'react'

type MaterialProps<Tag extends keyof HTMLElementTagNameMap> =
  DetailedHTMLProps<HTMLAttributes<HTMLElementTagNameMap[Tag]>, HTMLElementTagNameMap[Tag]>

type ButtonProperties = {
  disabled?: boolean; type?: 'button' | 'submit' | 'reset'; href?: string
}
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'md-filled-button': MaterialProps<'md-filled-button'> & ButtonProperties
      'md-filled-tonal-button': MaterialProps<'md-filled-tonal-button'> & ButtonProperties
      'md-outlined-button': MaterialProps<'md-outlined-button'> & ButtonProperties
      'md-text-button': MaterialProps<'md-text-button'> & ButtonProperties
      'md-icon-button': MaterialProps<'md-icon-button'> & ButtonProperties
      'md-icon': MaterialProps<'md-icon'>
      'md-filter-chip': MaterialProps<'md-filter-chip'> & { label: string; selected: boolean }
      'md-linear-progress': MaterialProps<'md-linear-progress'> & { indeterminate?: boolean }
    }
  }
}

