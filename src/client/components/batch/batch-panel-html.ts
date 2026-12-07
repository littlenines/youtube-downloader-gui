import { countText } from '@shared/count-text.js'
import { state } from '@client/state.js'
import { escapeHtml } from '@client/utils/format.js'
import {
  audioFormatCardsHtml,
  audioOptionsHtml,
  containerControlHtml,
  generalResolutionListHtml,
  kindTabsHtml,
} from '@client/components/choices/choice-html.js'
import { audioFormatCard } from '@client/components/choices/choice-options.js'
import { rememberedSubtitleChoiceHtml } from '@client/components/choices/subtitle-choice.js'
import { laterButtonHtml } from '@client/components/media/media-options-html.js'
import { ESCAPE_CLOSES_PANEL_ATTRIBUTE, panelBarHtml } from '@client/components/panels.js'

const EMPTY_LIST_HTML = `<div class="empty-state batch-empty">The list is empty. Add links above, paste them anywhere on the page,
  or press <b>Add to list</b> under a video.</div>`

const linkRowHtml = (link: string): string =>
  `<li class="batch-link"><span class="batch-link-text" title="${escapeHtml(link)}">${escapeHtml(link)}</span>
        <button class="button small ghost" data-action="remove-link" data-link="${escapeHtml(link)}" title="Remove from the list" aria-label="Remove ${escapeHtml(link)} from the list">✕</button></li>`

const linkListHtml = (links: readonly string[]): string =>
  links.length ? `<ul class="batch-links">${links.map(linkRowHtml).join('')}</ul>` : EMPTY_LIST_HTML

const chosenFormatText = (): string => {
  const { choices } = state

  if (choices.kind === 'audio') return audioFormatCard(choices.format).title

  return `${choices.container.toUpperCase()} · ${choices.resolution ? `${choices.resolution}p` : 'best quality'}`
}

const optionsHtml = (): string =>
  state.choices.kind === 'audio'
    ? audioFormatCardsHtml() + audioOptionsHtml()
    : generalResolutionListHtml() + containerControlHtml() + rememberedSubtitleChoiceHtml()

const footerHtml = (links: readonly string[], isDownloading: boolean): string => {
  const disabled = links.length && !isDownloading ? '' : 'disabled'

  return `<div class="media-footer"><span class="download-summary"><b>${escapeHtml(chosenFormatText())}</b></span>
      <span class="footer-buttons"><button class="button" data-action="clear-batch" ${disabled}>Clear list</button>
      ${laterButtonHtml(disabled)}
      <button class="button primary large" data-action="download-all" ${disabled}>⬇ Download all (${links.length})</button></span></div>`
}

export const batchHeadingText = (links: readonly string[]): string =>
  links.length ? countText(links.length, 'link') : 'List'

export const batchPanelShellHtml = (): string => `<div class="card">
    <div class="batch-header">${panelBarHtml('<h2 class="batch-heading"></h2><span class="muted">All of them download with the same settings.</span>')}</div>
    <form class="batch-add-row" autocomplete="off">
      <input class="batch-link-input" type="text" ${ESCAPE_CLOSES_PANEL_ATTRIBUTE} placeholder="Add a link, or paste several at once" spellcheck="false" aria-label="Add links to the list">
      <button class="button" type="submit">Add</button></form>
    <div class="batch-body"></div></div>`

export const batchBodyHtml = (links: readonly string[], isDownloading: boolean): string =>
  `${linkListHtml(links)}${kindTabsHtml()}<div class="tab-panel">${optionsHtml()}</div>${footerHtml(links, isDownloading)}`
