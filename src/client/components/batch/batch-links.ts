import { isWebLink, youtubeVideoId } from '@shared/links.js'
import { announceBatchLinksChanged } from '@client/events.js'

const BATCH_LINKS_KEY = 'yt-downloader.batch-links'

let currentLinks: readonly string[] | null = null

const sameVideoKey = (link: string): string => {
  const videoId = youtubeVideoId(link)

  return videoId ? `youtube:${videoId}` : link
}

export const distinctLinks = (links: readonly string[]): string[] => {
  const seenKeys = new Set<string>()

  return links.filter((link) => {
    const key = sameVideoKey(link)

    if (seenKeys.has(key)) return false

    seenKeys.add(key)

    return true
  })
}

export const linksFromSavedText = (savedText: string | null): string[] => {
  try {
    const saved: unknown = JSON.parse(savedText ?? '[]')

    if (!Array.isArray(saved)) return []

    return distinctLinks(saved.filter((link): link is string => typeof link === 'string' && isWebLink(link)))
  } catch {
    return []
  }
}

export const linksWithAdded = (links: readonly string[], addedLinks: readonly string[]): string[] =>
  distinctLinks([...links, ...addedLinks])

export const linksWithout = (links: readonly string[], removedLinks: readonly string[]): string[] =>
  links.filter((link) => !removedLinks.includes(link))

const readSavedText = (): string | null => {
  try {
    return localStorage.getItem(BATCH_LINKS_KEY)
  } catch {
    return null
  }
}

const saveLinks = (links: readonly string[]): void => {
  try {
    localStorage.setItem(BATCH_LINKS_KEY, JSON.stringify(links))
  } catch {}
}

export const batchLinks = (): readonly string[] => (currentLinks ??= linksFromSavedText(readSavedText()))

export const followBatchLinksFromOtherWindows = (): void => {
  window.addEventListener('storage', (event) => {
    if (event.key !== BATCH_LINKS_KEY && event.key !== null) return

    currentLinks = null
    announceBatchLinksChanged()
  })
}

export const setBatchLinks = (links: readonly string[]): void => {
  currentLinks = links
  saveLinks(currentLinks)
  announceBatchLinksChanged()
}
