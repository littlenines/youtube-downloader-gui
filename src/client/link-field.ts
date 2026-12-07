import { findElement } from './utils/dom.js'

export const linkInput = () => findElement<HTMLInputElement>('#linkInput')

export const clearLinkInput = (): void => {
  linkInput().value = ''
}
