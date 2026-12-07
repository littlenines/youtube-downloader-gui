const LINK_PATTERN = /https?:\/\/[^\s<>"'`]+/gi
const TRAILING_PUNCTUATION = /[),.;!?]+$/

export const isWebLink = (text: string): boolean => /^https?:\/\/\S+$/i.test(text.trim())

export const isPlaylistLink = (url: string): boolean => /[?&]list=/.test(url) && !/[?&]v=/.test(url)

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'])
const YOUTUBE_VIDEO_ID_PATTERN = /(?:[?&]v=|youtu\.be\/|\/(?:shorts|live|embed)\/)([\w-]{11})(?![\w-])/

const isYoutubeLink = (url: string): boolean => {
  try {
    return YOUTUBE_HOSTS.has(new URL(url).hostname.toLowerCase())
  } catch {
    return false
  }
}

export const youtubeVideoId = (url: string): string | null =>
  isYoutubeLink(url) ? (YOUTUBE_VIDEO_ID_PATTERN.exec(url)?.[1] ?? null) : null

export const youtubeThumbnailUrl = (url: string): string | null => {
  const videoId = youtubeVideoId(url)

  return videoId ? `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg` : null
}

export const extractLinks = (text: string): string[] => {
  const links = (text.match(LINK_PATTERN) ?? []).map((link) => link.replace(TRAILING_PUNCTUATION, ''))

  return [...new Set(links)]
}
