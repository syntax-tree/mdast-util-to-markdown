/**
 * @import {State} from 'mdast-util-to-markdown'
 * @import {Link} from 'mdast'
 */

import {toString} from 'mdast-util-to-string'
import {asciiAtext} from 'micromark-util-character'

/**
 * Checks if a link can be formatted as an autolink.
 *
 * @param {Link} node
 *   Node to check.
 * @param {State} state
 *   Info passed around.
 * @returns {boolean}
 *   Whether the link can be formatted as an autolink.
 */
export function formatLinkAsAutolink(node, state) {
  const raw = toString(node)

  return Boolean(
    !state.options.resourceLink &&
    // If there’s a url…
    node.url &&
    // And there’s no title…
    !node.title &&
    // And the content of `node` is a single text node…
    node.children &&
    node.children.length === 1 &&
    node.children[0].type === 'text' &&
    // And the content is the url or an email address without the scheme…
    (raw === node.url || ('mailto:' + raw === node.url && isEmail(raw))) &&
    // And that starts w/ a protocol…
    /^[a-z][+\-.a-z]+:/i.test(node.url) &&
    // And that doesn’t contain ASCII control codes (character escapes and
    // references don’t work), space, or angle brackets…
    !/[\0- <>\u007F]/.test(node.url)
  )
}

/**
 * Check whether the link text can be parsed as an email autolink.
 *
 * See: <https://spec.commonmark.org/0.31.2/#email-address>.
 *
 * @param {string} value
 *   Link text.
 * @returns {boolean}
 *   Whether it’s an email address.
 */
function isEmail(value) {
  let index = 0

  while (asciiAtext(value.charCodeAt(index))) index++

  if (index === 0 || value.charCodeAt(index) !== 64 /* `@` */) return false

  // Each domain label must start and end with a letter or digit.
  for (const label of value.slice(index + 1).split('.')) {
    if (!/^[\da-z](?:[\d\-a-z]{0,61}[\da-z])?$/i.test(label)) return false
  }

  return true
}
