import type { Register } from 'claude-code'

import { startChanges } from './changes'
import { doctorReport, USAGE } from './doctor'
import { guardVerdict } from './guards'
import { openPane, registerPane, SHOW_SPEC, showPath, showTab } from './pane'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'kaizen',
      description: 'kaizen: doctor, show',
      argumentHint: '[doctor | show [file]]',
    })
    await $.tool.register(SHOW_SPEC)
    await startChanges($, e.cwd)
    return next(e)
  })

  on('command.run', { command: 'kaizen' }, async ($, e) => {
    const [sub] = e.args.trim().split(/\s+/)
    if (sub === 'doctor') return { text: await doctorReport($) }
    if (sub === 'show') {
      const file = e.args.trim().slice('show'.length).trim()
      if (file === 'pr') {
        await showTab($, 'pr')
        return { text: 'kaizen pane opened on the PR tab.' }
      }
      if (file) return { text: (await showPath($, file)).text }
      await openPane($)
      return { text: 'kaizen pane opened.' }
    }
    return { text: USAGE }
  })

  registerPane(on)

  on('tool.check', { tool: 'Bash' }, async ($, e, next) => {
    const command = (e.input as { command?: unknown } | undefined)?.command
    const verdict = typeof command === 'string' ? guardVerdict(command) : undefined
    if (verdict?.decision === 'deny') return verdict
    const beneath = await next(e)
    // An ask must never hide a deny from another guard, a rule or the classifier.
    return verdict === undefined || beneath.decision === 'deny' ? beneath : verdict
  })
}
