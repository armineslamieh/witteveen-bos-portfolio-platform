import { getFlagSrc } from '../../constants/flags'

type FlagProps = {
  country?: string
  iso?: string
  alt?: string
  className?: string
}

export default function Flag({ country, iso, alt, className }: FlagProps) {
  const src = getFlagSrc(iso ?? (country || ''))

  if (!src) return <span className={className} aria-hidden />

  return (
    <img
      src={src}
      alt={alt ?? country}
      className={className}
      role="img"
      aria-label={alt ?? country}
    />
  )
}
