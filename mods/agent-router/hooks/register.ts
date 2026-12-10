import type { Register } from 'claude-code'

import { agentAtStart, instructionFor } from './agents'

// רק פרומפטים שיוסי עצמו שלח. הודעות מסוכנים, מתזמונים וממודים אחרים לא מנותבות.
const FROM_PERSON = new Set(['composer', 'bridge', 'sdk', 'slack-ping'])

export const register: Register = on => {
  on('prompt.submit', ($, e, next) => {
    if (e.command !== undefined || e.isMeta === true) return next(e)
    if (!FROM_PERSON.has(e.origin.kind)) return next(e)

    const agent = agentAtStart(e.text)
    if (agent === undefined) return next(e)

    // הטקסט שלך לא משתנה. ההוראה נוספת כהקשר נפרד שרק המודל קורא.
    return next({ ...e, context: [...(e.context ?? []), instructionFor(agent)] })
  })
}
