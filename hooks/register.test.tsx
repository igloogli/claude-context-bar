import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'context-bar',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

function stubEngine(on: any, usage?: object) {
  on('ui.render', ($: any, e: any) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })
  on('command.register', () => ({ value: { command: 'context-bar' } }))
  on('store.get', () => ({ value: undefined }))
  on('store.set', () => ({ value: undefined }))
  on('clock.now', () => ({ value: Date.parse('2026-11-03T10:00:00Z') }))
  on('session.start', (_: unknown, e: any) => ({ cwd: e.cwd }))
  on('session.usage', () => ({
    value: usage ?? {
      startedAt: 0,
      context: { tokens: 50000, window: 200000, percent: 25 },
      rateLimits: [
        { kind: 'five_hour', percentUsed: 34, resetsAt: '2026-11-03T12:10:00Z' },
        { kind: 'seven_day', percentUsed: 71.5, resetsAt: '2026-11-06T13:00:00Z' },
      ],
    },
  }))
}

test('draws context, 5h and weekly meters, and /context-bar toggles them', async ($, on) => {
  stubEngine(on)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  // Hidden then shown again: the show waits for its refresh.
  await $.command.run({ command: 'context-bar', args: '' })
  const shown = await $.command.run({ command: 'context-bar', args: '' })
  expect(shown.text).toBe('Context bar shown.')

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: / 25% 50k\/200k/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^ 2h10m$/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /^ 3d3h$/ })).toBeTruthy()
  await ui.unmount()

  const off = await $.command.run({ command: 'context-bar', args: '' })
  expect(off.text).toBe('Context bar hidden.')
  const hidden = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect((await hidden.find({ type: 'Text' }))?.text).toBe('engine')
  await hidden.unmount()
})

test('cells darken as the bar fills and the last 10% is red', async ($, on) => {
  stubEngine(on, {
      startedAt: 0,
      context: { tokens: 190000, window: 200000, percent: 95 },
      rateLimits: [],
    })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.command.run({ command: 'context-bar', args: '' })
  await $.command.run({ command: 'context-bar', args: '' })

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /^ 95%$/ }))?.props.color).toBe('#d0605e')
  await ui.unmount()
})

test('draws empty bars when usage cannot be read', async ($, on) => {
  on('ui.render', ($: any, e: any) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })
  on('command.register', () => ({ value: { command: 'context-bar' } }))
  on('store.get', () => ({ value: undefined }))
  on('clock.now', () => ({ value: 0 }))
  on('session.start', (_: unknown, e: any) => ({ cwd: e.cwd }))
  on('session.usage', () => {
    throw new Error('no session bound')
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^ waiting$/ })).toBeTruthy()
  await ui.unmount()
})

test('/context-bar status sets and clears a text status line', async ($, on) => {
  stubEngine(on)
  const lines: (string | undefined)[] = []
  on('ui.status', (_: unknown, e: any) => {
    lines.push(e.text)

    return { value: undefined }
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const first = await $.command.run({ command: 'context-bar', args: 'status', origin: { kind: 'composer' } as any } as any)
  expect(first.text).toBe('Context status line on.')
  expect(lines.at(-1)).toContain('Context ██░░░░░░ 25% 50k/200k  5h ███░░░░░ 34% 2h10m')
  const second = await $.command.run({ command: 'context-bar', args: 'status', origin: { kind: 'composer' } as any } as any)
  expect(second.text).toBe('Context status line off.')
  expect(lines.at(-1)).toBeUndefined()
})
