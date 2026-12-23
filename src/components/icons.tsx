import type { ReactNode } from 'react'

function Icon({ children, className = 'size-5' }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden="true">
      {children}
    </svg>
  )
}

type Props = { className?: string }

export const HangerIcon = (p: Props) => (
  <Icon {...p}><path d="M12 10.500c0-1.500 2.200-1.700 2.200-3.700a2.200 2.200 0 0 0-4.400-.200M12 10.500l-8.700 5.600c-.900.600-.500 1.900.500 1.900h16.400c1 0 1.400-1.300.5-1.900L12 10.500Z" /></Icon>
)
export const LookIcon = (p: Props) => (
  <Icon {...p}><rect x="3.500" y="4" width="8" height="9.500" /><rect x="14.500" y="4" width="6" height="16" /><rect x="3.500" y="16.500" width="8" height="3.500" /></Icon>
)
export const BookmarkIcon = ({ filled, ...p }: Props & { filled?: boolean }) => (
  <Icon {...p}><path d="M6.500 4h11v16L12 15.800 6.500 20V4Z" fill={filled ? 'currentColor' : 'none'} /></Icon>
)
export const PlusIcon = (p: Props) => (
  <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>
)
export const TrashIcon = (p: Props) => (
  <Icon {...p}><path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7M10.500 10.500v5.500M13.500 10.500v5.500" /></Icon>
)
export const ShuffleIcon = (p: Props) => (
  <Icon {...p}><path d="M4 7h3.500l9 10H20M4 17h3.500l2.700-3M13.800 10l2.700-3H20M17.500 4.500 20 7l-2.500 2.500M17.500 14.500 20 17l-2.500 2.500" /></Icon>
)
export const CloseIcon = (p: Props) => (
  <Icon {...p}><path d="m6 6 12 12M18 6 6 18" /></Icon>
)
export const CubeIcon = (p: Props) => (
  <Icon {...p}><path d="M12 3.5 19.5 7.8v8.4L12 20.5l-7.5-4.3V7.8L12 3.5Z" /><path d="M12 12 19.5 7.8M12 12 4.5 7.8M12 12v8.5" /></Icon>
)
export const PersonIcon = (p: Props) => (
  <Icon {...p}><circle cx="12" cy="7.5" r="3.2" /><path d="M5.5 19.5c1.4-3.2 3.8-4.8 6.5-4.8s5.1 1.6 6.5 4.8" /></Icon>
)
