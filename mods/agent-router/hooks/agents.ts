// רשימת הסוכנים. זה המקום היחיד שמתקנים בו: שם, כינויים, ורמז לשם הסקיל.
// skill ריק = אין סקיל ידוע; Claude יחפש לפי השם ויגיד אם לא מצא.
export type Agent = {
  name: string
  aliases: readonly string[]
  skill: string
}

export const AGENTS: readonly Agent[] = [
  { name: 'עדה', aliases: ['עדה'], skill: 'ada-ceo' },
  { name: 'ליאן', aliases: ['ליאן'], skill: 'lian-personal-assistant' },
  { name: 'נועה', aliases: ['נועה'], skill: 'noa-setup-advisor' },
  { name: 'דניאל', aliases: ['דניאל'], skill: 'daniel-legal-assistant' },
  { name: 'פאני', aliases: ['פאני'], skill: 'fanny-execution-assistant' },
  { name: 'יערה', aliases: ['יערה'], skill: '' },
  { name: 'יואב', aliases: ['יואב'], skill: 'yoav-judea-samaria-land' },
  { name: 'מישה', aliases: ['מישה'], skill: 'misha-us-real-estate' },
  { name: 'לוסי', aliases: ['לוסי'], skill: 'lucy-therapeutic-farm' },
  { name: 'תמר', aliases: ['תמר'], skill: 'tamar-architect' },
  { name: 'IT', aliases: ['IT', 'סוכן IT', 'סוכן ה-IT'], skill: 'it-agent' },
  {
    name: 'Office 365',
    aliases: ['Office 365', 'Office365', 'סוכן Office 365', 'סוכן Office365'],
    skill: 'office365-agent',
  },
  { name: 'נהלים', aliases: ['נהלים', 'סוכן נהלים', 'סוכן הנהלים'], skill: 'procedures-agent' },
]

const WORD_CHAR = /[\p{L}\p{N}_]/u

// מחזיר את הסוכן שהפרומפט נפתח בשמו, או undefined.
// השם חייב להיות המילה הראשונה בדיוק ("עדה, ..." כן; "עדהלה" או "it works" לא).
export function agentAtStart(text: string): Agent | undefined {
  const head = text.trimStart()
  let best: { agent: Agent; length: number } | undefined

  for (const agent of AGENTS) {
    for (const alias of agent.aliases) {
      if (!head.startsWith(alias)) continue
      const after = head.charAt(alias.length)
      if (after !== '' && WORD_CHAR.test(after)) continue
      if (best === undefined || alias.length > best.length) {
        best = { agent, length: alias.length }
      }
    }
  }

  return best?.agent
}

export function instructionFor(agent: Agent): string {
  const hint =
    agent.skill === ''
      ? `חפש סקיל של הסוכן "${agent.name}".`
      : `חפש את הסקיל של הסוכן "${agent.name}" (שם הסקיל מכיל "${agent.skill}").`

  return [
    `[agent-router] הפרומפט נפתח בפנייה לסוכן "${agent.name}".`,
    hint,
    'אם הסקיל קיים: טען אותו עם כלי Skill וענה בתור הסוכן.',
    'אם אין סקיל כזה: המשך כ-Claude רגיל ואמור זאת במפורש.',
  ].join(' ')
}
