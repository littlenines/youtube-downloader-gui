const DOWNLOADS_CHANGED_EVENT = 'downloads:changed'
const SUBSCRIPTIONS_CHANGED_EVENT = 'subscriptions:changed'
const BATCH_LINKS_CHANGED_EVENT = 'batch-links:changed'

export const announceDownloadsChanged = (): void => {
  document.dispatchEvent(new CustomEvent(DOWNLOADS_CHANGED_EVENT))
}

export const onDownloadsChanged = (listener: () => void): void => {
  document.addEventListener(DOWNLOADS_CHANGED_EVENT, listener)
}

export const announceSubscriptionsChanged = (): void => {
  document.dispatchEvent(new CustomEvent(SUBSCRIPTIONS_CHANGED_EVENT))
}

export const onSubscriptionsChanged = (listener: () => void): void => {
  document.addEventListener(SUBSCRIPTIONS_CHANGED_EVENT, listener)
}

export const announceBatchLinksChanged = (): void => {
  document.dispatchEvent(new CustomEvent(BATCH_LINKS_CHANGED_EVENT))
}

export const onBatchLinksChanged = (listener: () => void): void => {
  document.addEventListener(BATCH_LINKS_CHANGED_EVENT, listener)
}
