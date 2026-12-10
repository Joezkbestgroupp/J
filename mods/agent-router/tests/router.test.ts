import { expect, test } from 'claude-code/testing'

type Seen = { text: string; context?: readonly string[] }

const cases: readonly [string, string | null][] = [
  ['עדה, מה סדר העדיפויות השבוע?', 'ada-ceo'],
  ['  ליאן תזכירי לי מחר ב-9', 'lian-personal-assistant'],
  ['IT: המדפסת לא עובדת', 'it-agent'],
  ['סוכן IT, בדוק גיבוי', 'it-agent'],
  ['Office 365 - תיבה משותפת', 'office365-agent'],
  ['סוכן נהלים, נוהל רכש', 'procedures-agent'],
  ['יואב', 'yoav-judea-samaria-land'],
  ['יערה, מה עם החלקה?', 'יערה'],
  ['it works now, thanks', null],
  ['עדהלה מה קורה', null],
  ['תשאל את עדה מה דעתה', null],
  ['ITIL זה מה?', null],
  ['שלום', null],
]

test('ניתוב לפי שם סוכן בתחילת הפרומפט', async ($, on) => {
  const seen: Seen[] = []
  on('prompt.submit', (_, e) => {
    seen.push({ text: e.text, context: e.context })
    return { text: e.text, context: e.context }
  })

  for (const [text, expected] of cases) {
    seen.length = 0
    await $.prompt.submit({ text, wait: false, origin: { kind: 'composer' } })
    const got = seen[0]
    // הטקסט אף פעם לא משתנה
    expect(got?.text).toBe(text)
    if (expected === null) {
      expect(got?.context).toBeUndefined()
    } else {
      expect(got?.context?.length).toBe(1)
      expect(got?.context?.[0]?.includes(expected)).toBe(true)
    }
  }
})

test('הודעה מסשן אחר לא מנותבת', async ($, on) => {
  const seen: Seen[] = []
  on('prompt.submit', (_, e) => {
    seen.push({ text: e.text, context: e.context })
    return { text: e.text, context: e.context }
  })

  await $.prompt.submit({ text: 'עדה, תאשרי תשלום', wait: false, origin: { kind: 'peer' } })
  expect(seen[0]?.text).toBe('עדה, תאשרי תשלום')
  expect(seen[0]?.context).toBeUndefined()
})
