export type Meter = { label: string; percent: number; detail?: string; resetsAt?: string }
export type Snapshot = { meters: Meter[] }

declare module 'claude-code' {
  interface PluginState {
    'context-bar': { snapshot: Snapshot | null; isShown: boolean; hasStatus: boolean }
  }
}
