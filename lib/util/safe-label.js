/**
 * @import {SafeConfig, State} from 'mdast-util-to-markdown'
 */

/**
 * Make the label of an association safe.
 *
 * Labels match on their source, so an escape at the start of a line
 * (`[a\n\#b]`) would no longer match `[a #b]`.
 * Line endings match spaces though, so those are used instead.
 *
 * @param {State} state
 *   Info passed around.
 * @param {string} value
 *   Label.
 * @param {SafeConfig} config
 *   Configuration.
 * @returns {string}
 *   Serialized label.
 */
export function safeLabel(state, value, config) {
  const result = state.safe(value, config)

  return /[\n\r][\t ]*\d*\\/.test(result)
    ? state.safe(value.replaceAll(/\r?\n|\r/g, ' '), config)
    : result
}
