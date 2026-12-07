import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { linksFromSavedText, linksWithAdded, linksWithout } from '@client/components/batch/batch-links.js'

const FIRST_LINK = 'https://www.youtube.com/watch?v=aaaaaaaaaaa'
const SECOND_LINK = 'https://youtu.be/bbbbbbbbbbb'
const THIRD_LINK = 'https://soundcloud.com/artist/song'

describe('batch list', () => {
  it('adds links at the end, without repeating one already in the list', () => {
    assert.deepEqual(linksWithAdded([FIRST_LINK, SECOND_LINK], [SECOND_LINK, THIRD_LINK, THIRD_LINK]), [
      FIRST_LINK,
      SECOND_LINK,
      THIRD_LINK,
    ])
  })

  it('treats every link to the same YouTube video as one, keeping the first', () => {
    const videoLinks = [
      'https://youtu.be/aaaaaaaaaaa?si=first-share',
      'https://youtu.be/aaaaaaaaaaa?si=second-share',
      'https://www.youtube.com/watch?v=aaaaaaaaaaa&t=42',
      'https://m.youtube.com/watch?v=aaaaaaaaaaa',
      'https://music.youtube.com/watch?v=aaaaaaaaaaa&list=RDAMVM',
      'https://www.youtube.com/shorts/aaaaaaaaaaa',
    ]

    assert.deepEqual(linksWithAdded([], videoLinks), ['https://youtu.be/aaaaaaaaaaa?si=first-share'])
  })

  it('keeps different videos, playlists and other sites apart', () => {
    const links = [
      'https://www.youtube.com/watch?v=aaaaaaaaaaa',
      'https://www.youtube.com/watch?v=bbbbbbbbbbb',
      'https://www.youtube.com/playlist?list=PL1',
      'https://www.youtube.com/playlist?list=PL2',
      'https://example.com/watch?v=aaaaaaaaaaa',
    ]

    assert.deepEqual(linksWithAdded([], links), links)
  })

  it('keeps only the links that did not start downloading', () => {
    assert.deepEqual(linksWithout([FIRST_LINK, SECOND_LINK, THIRD_LINK], [FIRST_LINK, THIRD_LINK]), [SECOND_LINK])
  })

  it('reads a saved list, keeping only distinct web links', () => {
    const savedText = JSON.stringify([
      FIRST_LINK,
      'not a link',
      42,
      null,
      FIRST_LINK,
      'javascript:alert(1)',
      THIRD_LINK,
    ])

    assert.deepEqual(linksFromSavedText(savedText), [FIRST_LINK, THIRD_LINK])
    assert.deepEqual(linksFromSavedText(JSON.stringify([FIRST_LINK, 'https://youtu.be/aaaaaaaaaaa?si=share'])), [
      FIRST_LINK,
    ])
  })

  it('starts empty when nothing was saved or the saved list is damaged', () => {
    assert.deepEqual(linksFromSavedText(null), [])
    assert.deepEqual(linksFromSavedText('{broken'), [])
    assert.deepEqual(linksFromSavedText('{"links": []}'), [])
  })
})
