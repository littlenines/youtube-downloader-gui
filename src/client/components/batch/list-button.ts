import { countText } from '@shared/count-text.js'
import { onBatchLinksChanged } from '@client/events.js'
import { findElement } from '@client/utils/dom.js'
import { batchLinks } from './batch-links.js'
import { toggleBatch } from './batch-panel.js'

const listButton = () => findElement('#openListButton')
const listCount = () => findElement('#listCount')

const showListCount = (): void => {
  const count = batchLinks().length

  listCount().hidden = !count
  listCount().textContent = String(count)
  listButton().setAttribute('aria-label', count ? `List, ${countText(count, 'link')}` : 'List')
}

export const initializeListButton = (): void => {
  showListCount()
  onBatchLinksChanged(showListCount)
  listButton().addEventListener('click', toggleBatch)
}
