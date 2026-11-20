export function getInitials(name, fallback = 'U') {
  if (typeof name !== 'string') return fallback

  const normalizedName = name.normalize('NFC').trim()
  if (!normalizedName) return fallback

  const words = normalizedName.split(/\s+/)
  const firstInitial = Array.from(words[0])[0]
  if (words.length === 1) return firstInitial.toUpperCase()

  const lastInitial = Array.from(words[words.length - 1])[0]
  return `${firstInitial}${lastInitial}`.toUpperCase()
}
