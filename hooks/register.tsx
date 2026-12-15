import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionContextUsage, SessionRateLimit } from 'claude-code'

import type { Meter, Snapshot } from '../types'

const snapshot = atom({ plugin: 'context-bar', key: 'snapshot' } as const, null, {
  shape: 'snapshot-2',
})
const isShown = atom({ plugin: 'context-bar', key: 'isShown' } as const, true)
const hasStatus = atom({ plugin: 'context-bar', key: 'hasStatus' } as const, false)

const STORE_KEY = 'isShown'
const STATUS_KEY = 'hasStatus'
const LIMIT_LABELS: Record<string, string> = { five_hour: '5h', seven_day: 'Week' }

function short(tokens: number): string {
  return tokens >= 1000 ? `${Math.round(tokens / 1000)}k` : `${tokens}`
}

// Each meter has its own hue; its cells run light to dark as it fills, and
// the last 10% of the bar is red, so the colour shifts as usage climbs.
const HUES: Record<string, number> = { Context: 212, '5h': 162, Week: 268 }
const RED = '#d0605e'
const TRACK = 'inactive'

function hsl(h: number, s: number, l: number): string {
  const k = (n: number) => (n + h / 30) % 12
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100)
  const f = (n: number) =>
    Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))))
      .toString(16)
      .padStart(2, '0')

  return `#${f(0)}${f(8)}${f(4)}`
}

// The colour of the cell that ends at `fraction` of the bar (0 to 1).
function shade(label: string, fraction: number): string {
  if (fraction > 0.9) return RED

  return hsl(HUES[label] ?? HUES.Context, 45, 80 - (fraction / 0.9) * 42)
}

function untilReset(resetsAt: string | undefined, now: number): string {
  if (!resetsAt) return ''
  const mins = Math.max(0, Math.round((Date.parse(resetsAt) - now) / 60000))
  if (mins >= 1440) return ` ${Math.floor(mins / 1440)}d${Math.floor((mins % 1440) / 60)}h`
  if (mins >= 60) return ` ${Math.floor(mins / 60)}h${mins % 60}m`

  return ` ${mins}m`
}

function toSnapshot(context: SessionContextUsage, limits: SessionRateLimit[]): Snapshot {
  const meters: Meter[] = [
    {
      label: 'Context',
      percent: context.percent ?? 0,
      detail: ` ${short(context.tokens ?? 0)}/${short(context.window)}`,
    },
  ]
  for (const kind of ['five_hour', 'seven_day']) {
    const limit = limits.find(l => l.kind === kind)
    if (limit) {
      meters.push({ label: LIMIT_LABELS[kind], percent: limit.percentUsed, resetsAt: limit.resetsAt })
    }
  }

  return { meters }
}

// Before the first reply there may be no figures, and on some hosts the call
// can fail; either way the band still draws, with empty bars.
const EMPTY: Snapshot = { meters: [{ label: 'Context', percent: 0, detail: ' waiting' }] }

// A plain text line of the same figures. A window attached from another
// machine (the desktop app on Ryzen viewing a chat that runs on the Surface)
// does not draw the band, but is sent the status line.
async function showStatus($: EngineInterface, snap: Snapshot | null) {
  if (!snap || !(await read($, hasStatus))) return $.ui.status(undefined)
  const now = await $.clock.now()
  $.ui.status(
    snap.meters
      .map(m => {
        const filled = Math.min(8, Math.round((m.percent / 100) * 8))

        return `${m.label} ${'█'.repeat(filled)}${'░'.repeat(8 - filled)} ${Math.round(m.percent)}%${m.detail ?? untilReset(m.resetsAt, now)}`
      })
      .join('  '),
  )
}

async function refresh($: EngineInterface) {
  try {
    const usage = await $.session.usage()
    const next = toSnapshot(usage.context, usage.rateLimits)
    await update($, snapshot, () => next)
    await showStatus($, next)
  } catch {
    await update($, snapshot, old => old ?? EMPTY)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'context-bar',
      description: 'Show or hide the usage bars above the prompt; "status" toggles a text line for windows that cannot draw them',
    })
    const saved = await $.store.get(STORE_KEY)
    if (typeof saved === 'boolean') await update($, isShown, () => saved)
    const savedStatus = await $.store.get(STATUS_KEY)
    if (typeof savedStatus === 'boolean') await update($, hasStatus, () => savedStatus)
    void refresh($)

    return next(e)
  })

  on('command.run', { command: 'context-bar' }, async ($, e) => {
    if (e.args.trim() === 'status') {
      const enabled = !(await read($, hasStatus))
      await update($, hasStatus, () => enabled)
      await $.store.set(STATUS_KEY, enabled)
      await showStatus($, await read($, snapshot))

      return { text: enabled ? 'Context status line on.' : 'Context status line off.' }
    }
    const shown = !(await read($, isShown))
    await update($, isShown, () => shown)
    await $.store.set(STORE_KEY, shown)
    if (shown) await refresh($)

    return { text: shown ? 'Context bar shown.' : 'Context bar hidden.' }
  })

  // The measure carries the same figures $.session.usage() answers, so no call is needed.
  on('session.measure', async ($, e, next) => {
    const snap = toSnapshot(e.context, e.rateLimits)
    await update($, snapshot, () => snap)
    await showStatus($, snap)

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || !(await read($, isShown))) return next(e)
    // Drawing may not write state, so with nothing read yet it shows empty bars.
    const snap = (await read($, snapshot)) ?? EMPTY

    const { Box, Text } = $.ui.resolve(e)
    const now = await $.clock.now()
    const texts = snap.meters.map(m => ({
      ...m,
      pct: `${Math.round(m.percent)}%`,
      extra: m.detail ?? untilReset(m.resetsAt, now),
    }))
    const width = 10

    // Fixed height and hidden overflow hold it to one row on every surface.
    return (
      <Box flexDirection="row" flexWrap="nowrap" height={1} overflow="hidden">
        {texts.map((m, i) => {
          const filled = Math.min(width, Math.round((m.percent / 100) * width))
          const lead = filled > 0 ? shade(m.label, filled / width) : shade(m.label, 0)

          return (
            <Box flexShrink={0} marginLeft={i > 0 ? 3 : 0}>
              <Text>
                <Text dimColor>{m.label} </Text>
                {Array.from({ length: filled }, (_, c) => (
                  <Text color={shade(m.label, (c + 1) / width)}>█</Text>
                ))}
                <Text color={TRACK}>{'░'.repeat(width - filled)}</Text>
                <Text color={lead} bold>{` ${m.pct}`}</Text>
                <Text dimColor>{m.extra}</Text>
              </Text>
            </Box>
          )
        })}
      </Box>
    )
  })
}
