import { countText } from '@shared/count-text.js'
import { extractLinks, isPlaylistLink, youtubeThumbnailUrl } from '@shared/links.js'
import type { Job } from '@shared/types/downloads.js'
import { api } from '@client/api.js'
import { announceDownloadsChanged, onBatchLinksChanged } from '@client/events.js'
import { formatStartTime } from '@client/locale.js'
import { state } from '@client/state.js'
import { errorMessage, findElement, LONG_TOAST_MILLISECONDS, pastedText, showToast } from '@client/utils/dom.js'
import { applyChoiceButton, applyChoiceCheckbox, applySubtitleChoice } from '@client/components/choices/apply-choice.js'
import { chosenFormat } from '@client/components/choices/chosen-format.js'
import { rememberedSubtitles } from '@client/components/choices/subtitle-choice.js'
import { openPanel, showPanel } from '@client/components/panels.js'
import { isLaterTimeChosen } from '@client/components/settings/settings.js'
import { requestSetup, toolsAvailable } from '@client/components/setup/setup.js'
import {
  batchLinks,
  followBatchLinksFromOtherWindows,
  linksWithAdded,
  linksWithout,
  setBatchLinks,
} from './batch-links.js'
import { batchBodyHtml, batchHeadingText, batchPanelShellHtml } from './batch-panel-html.js'

const SUCCESS_TOAST_MILLISECONDS = 3500
const FAILURE_TOAST_MILLISECONDS = 8000

let isDownloadingAll = false

const batchPanel = () => findElement('#batchPanel')
const batchBody = () => findElement('.batch-body', batchPanel())
const batchLinkInput = () => findElement<HTMLInputElement>('.batch-link-input', batchPanel())

const renderBatchPanel = (): void => {
  const links = batchLinks()

  findElement('.batch-heading', batchPanel()).textContent = batchHeadingText(links)
  batchBody().innerHTML = batchBodyHtml(links, isDownloadingAll)
}

const renderVisibleBatchPanel = (): void => {
  if (!batchPanel().hidden) renderBatchPanel()
}

const addedLinksText = (addedCount: number, addedNote: string): string =>
  addedCount ? `Added ${countText(addedCount, 'link')} to the list.${addedNote}` : 'Already in the list.'

export const addLinksToBatch = (links: readonly string[], addedNote = ''): void => {
  const linksBefore = batchLinks()
  const updatedLinks = linksWithAdded(linksBefore, links)

  setBatchLinks(updatedLinks)
  showToast(addedLinksText(updatedLinks.length - linksBefore.length, addedNote), LONG_TOAST_MILLISECONDS)
}

export const showBatch = (): void => {
  if (openPanel() === 'batch') return

  renderBatchPanel()
  showPanel('batch')
}

export const toggleBatch = (): void => {
  if (openPanel() === 'batch') return showPanel(null)

  showBatch()
  batchLinkInput().focus()
}

const addLinksFromField = (links: readonly string[]): void => {
  batchLinkInput().value = ''
  addLinksToBatch(links)
}

const removeLink = (link: string | undefined): void => {
  if (link) setBatchLinks(linksWithout(batchLinks(), [link]))
}

const clearList = (): void => {
  setBatchLinks([])
  showPanel(null)
}

const startBatchDownload = (url: string, later: boolean): Promise<Job> =>
  api.startDownload({
    ...chosenFormat(state.choices.resolution, rememberedSubtitles()),
    url,
    playlist: isPlaylistLink(url),
    title: url,
    thumbnailUrl: youtubeThumbnailUrl(url),
    later,
  })

const setDownloadingAll = (isDownloading: boolean): void => {
  isDownloadingAll = isDownloading
  renderVisibleBatchPanel()
}

const laterText = (startsAt: string | null): string =>
  startsAt ? ` They start ${formatStartTime(startsAt)}.` : ' The “Later” time has begun, so they started now.'

const downloadAll = async (later = false): Promise<void> => {
  if (isDownloadingAll) return
  if (!toolsAvailable()) return requestSetup(() => void downloadAll(later))

  setDownloadingAll(true)

  if (later && !(await isLaterTimeChosen())) return setDownloadingAll(false)

  const addedLinks: string[] = []
  const failures: string[] = []
  let startsAt: string | null = null

  for (const url of batchLinks()) {
    if (!batchLinks().includes(url)) continue

    try {
      startsAt = (await startBatchDownload(url, later)).startsAt ?? startsAt
      addedLinks.push(url)
    } catch (error) {
      failures.push(`${url}: ${errorMessage(error)}`)
    }
  }

  isDownloadingAll = false
  setBatchLinks(linksWithout(batchLinks(), addedLinks))
  announceDownloadsChanged()

  if (failures.length) {
    showToast(
      `Added ${addedLinks.length} of ${addedLinks.length + failures.length}. ${failures[0]} The ones that failed stay in the list.`,
      FAILURE_TOAST_MILLISECONDS,
    )
  } else {
    showToast(
      `Added ${countText(addedLinks.length, 'download')}.${later ? laterText(startsAt) : ''}`,
      SUCCESS_TOAST_MILLISECONDS,
    )

    if (openPanel() === 'batch') showPanel(null)
  }
}

const handleBatchPanelClick = (event: Event): void => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button')

  if (!button) return
  if (applyChoiceButton(button)) return renderBatchPanel()

  const { action, link } = button.dataset

  if (action === 'remove-link') removeLink(link)
  else if (action === 'clear-batch') clearList()
  else if (action === 'download-all') void downloadAll()
  else if (action === 'download-later') void downloadAll(true)
}

const handleBatchPanelChange = (event: Event): void => {
  const target = event.target as HTMLElement

  if (applyChoiceCheckbox(target) || applySubtitleChoice(target)) renderBatchPanel()
}

const addPastedLinks = (event: ClipboardEvent): void => {
  const links = extractLinks(pastedText(event))

  if (!links.length) return

  event.preventDefault()
  addLinksFromField(links)
}

const addTypedLinks = (event: SubmitEvent): void => {
  event.preventDefault()

  const links = extractLinks(batchLinkInput().value)

  if (links.length) addLinksFromField(links)
  else showToast('That isn’t a link. Links start with https://')
}

export const initializeBatchPanel = (): void => {
  batchPanel().innerHTML = batchPanelShellHtml()
  onBatchLinksChanged(renderVisibleBatchPanel)
  followBatchLinksFromOtherWindows()
  batchBody().addEventListener('click', handleBatchPanelClick)
  batchBody().addEventListener('change', handleBatchPanelChange)
  findElement<HTMLFormElement>('.batch-add-row', batchPanel()).addEventListener('submit', addTypedLinks)
  batchLinkInput().addEventListener('paste', addPastedLinks)
}
