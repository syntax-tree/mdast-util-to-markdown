import {asciiAlpha, asciiAlphanumeric} from 'micromark-util-character'
import {htmlBlockNames, htmlRawNames} from 'micromark-util-html-tag-name'

/**
 * @typedef {1 | 2 | 3 | 4 | 5 | 6 | 7} Kind
 *   Kind of HTML (flow) element.
 */

/**
 * Infer the kind of HTML that `value` is.
 *
 * This works on valid trees as produced by `micromark`.
 * Kinds:
 *
 * 1. raw
 * 2. comment
 * 3. instruction
 * 4. declaration
 * 5. cdata
 * 6. block
 * 7. other
 *
 * See: <https://spec.commonmark.org/0.31.2/#html-blocks>.
 *
 * @param {string} value
 *   HTML.
 * @returns {Kind | undefined}
 *   Kind; `undefined` if unknown.
 */
export function htmlKind(value) {
  let index = 0
  let code = value.charCodeAt(index)

  while (code === 9 /* `\t` */ || code === 32 /* ` ` */) {
    code = value.charCodeAt(++index)
  }

  if (code !== 60 /* `<` */) return

  code = value.charCodeAt(++index)

  if (code === 33 /* `!` */) {
    code = value.charCodeAt(++index)
    if (code === 45 /* `-` */) return 2
    if (code === 91 /* `[` */) return 5
    if (asciiAlpha(code)) return 4
    return
  }

  if (code === 63 /* `?` */) return 3

  const closing = code === 47 /* `/` */

  if (closing) code = value.charCodeAt(++index)

  if (!asciiAlpha(code)) return

  const start = index

  while (code === 45 /* `-` */ || asciiAlphanumeric(code)) {
    code = value.charCodeAt(++index)
  }

  const name = value.slice(start, index).toLowerCase()

  if (!closing && code !== 47 /* `/` */ && htmlRawNames.includes(name)) {
    return 1
  }

  return htmlBlockNames.includes(name) ? 6 : 7
}
