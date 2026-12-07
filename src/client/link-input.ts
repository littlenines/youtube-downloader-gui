import { extractLinks } from '@shared/links.js'
import { addLinksToBatch, showBatch } from './components/batch/batch-panel.js'
import { loadMediaInfo } from './components/media/media-panel.js'
import { openPanel } from './components/panels.js'
import { searchVideos } from './components/search.js'
import { requestSetup, toolsAvailable } from './components/setup/setup.js'
import { clearLinkInput, linkInput } from './link-field.js'
import { findElement, isTextEntryField, pastedText } from './utils/dom.js'

const linkError = () => findElement('#linkError')

const openLink = (url: string): void => {
  if (!toolsAvailable()) return requestSetup(() => openLink(url))

  void loadMediaInfo(url)
}

export const containsLinks = (text: string): boolean => extractLinks(text).length > 0

export const handleEnteredText = (text: string): void => {
  const trimmedText = text.trim()
  const links = extractLinks(trimmedText)
  const [firstLink] = links

  linkError().hidden = true

  if (links.length > 1 || (firstLink && openPanel() === 'batch')) {
    clearLinkInput()
    addLinksToBatch(links)
    showBatch()
  } else if (firstLink) {
    linkInput().value = firstLink
    openLink(firstLink)
  } else if (trimmedText) {
    linkInput().value = trimmedText
    void searchVideos(trimmedText)
  }
}

const pasteFromClipboard = async (): Promise<void> => {
  try {
    handleEnteredText(await navigator.clipboard.readText())
  } catch {
    linkInput().focus()
    linkError().textContent = 'Clipboard access was blocked. Press Ctrl+V in the box instead.'
    linkError().hidden = false
  }
}

export const initializeLinkInput = (): void => {
  findElement<HTMLFormElement>('#linkForm').addEventListener('submit', (event) => {
    event.preventDefault()
    handleEnteredText(linkInput().value)
  })

  linkInput().addEventListener('paste', (event) => {
    const text = pastedText(event)

    if (!containsLinks(text)) return

    event.preventDefault()
    handleEnteredText(text)
  })

  window.addEventListener('paste', (event) => {
    if (isTextEntryField(event.target)) return

    const text = pastedText(event)

    if (containsLinks(text)) handleEnteredText(text)
  })

  findElement('#pasteButton').addEventListener('click', () => void pasteFromClipboard())
  linkInput().focus()
}
