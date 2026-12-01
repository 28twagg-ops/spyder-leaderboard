/** Draft weekly summaries and discussion prompts. No clinical approval or new treatment advice. */
import { isPilotWeek, weeklyFeatures, type PilotWeek, type WeeklyFeature } from './weeklyFeatures'
import { weekQuestion } from './developmentEvidence'
export interface BriefSource { label: string; url: string }
export interface BriefPoint { text: string; quote?: boolean; source?: BriefSource; to?: string; linkLabel?: string }
export interface WeekBrief {
  happening: Record<'mother' | 'baby', readonly BriefPoint[]>
  notice: readonly BriefPoint[]
  evidence: readonly BriefPoint[]
  questions: readonly string[]
  callSignIds: readonly string[]
}

const CDC_SIGNS: BriefSource = { label: 'CDC HEAR HER', url: 'https://www.cdc.gov/hearher/maternal-warning-signs/index.html' }

export const weekBriefs: Partial<Record<number, WeekBrief>> = {
  22: {
    happening: {
      baby: [
        { text: 'Your baby is about 27.8 cm (10.9 in) from head to heel, roughly the length of a sweet potato.', source: { label: 'NHS week 22', url: 'https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/2nd-trimester/week-22/' } },
        { text: 'Movement, hearing and digestion keep developing over these weeks rather than on a fixed date.', to: '/research-pathways/development', linkLabel: 'How development timing is studied' },
      ],
      mother: [
        { text: 'Your skin, muscles and organs keep adapting as your bump grows.', to: '/timeline/week/22/mother/skin', linkLabel: 'Skin and stretch marks' },
      ],
    },
    notice: [
      { text: 'There is no specific number of movements that is considered normal. A change in your baby’s movement is what is important.', quote: true, source: CDC_SIGNS },
    ],
    evidence: [
      { text: 'We found no high-quality evidence to support the use of any of the topical preparations in the prevention of stretch marks during pregnancy.', quote: true, source: { label: 'Cochrane review on stretch-mark creams', url: 'https://www.cochrane.org/evidence/CD000066_topical-preparations-preventing-stretch-marks-pregnancy' } },
      { text: 'Moderate-intensity physical activity is safe for you during pregnancy if you are generally healthy.', quote: true, source: { label: 'CDC', url: 'https://www.cdc.gov/physical-activity-basics/guidelines/healthy-pregnant-or-postpartum-women.html' } },
    ],
    questions: [
      'How should I keep track of my baby’s movements, and when should I call?',
      'Could a physical therapist help with back or pelvic discomfort?',
      'Which tests or visits are coming up in the next few weeks?',
      'Does anything about my health change which activities are right for me?',
    ],
    callSignIds: ['movement', 'bleeding-during', 'belly', 'headache', 'vision', 'swelling'],
  },
}

// These are editorial discussion prompts, not new evidence or an individualized care plan.
// Each week's reading summary reuses the existing feature's source and timing window.
const visitPrompts: Record<PilotWeek, string> = {
  1: 'Which health history, medicines and vaccines should we review before trying to conceive?',
  2: 'Are there any workplace exposures or health needs either partner should discuss?',
  3: 'What should I know about folic acid and medicines if pregnancy is possible?',
  4: 'When is testing useful, and whom should I contact about bleeding or pain?',
  5: 'Which early appointments and medicine questions are relevant to me?',
  6: 'What options are appropriate if nausea makes it difficult to eat or drink?',
  7: 'Which symptoms warrant a call, and how can I discuss food aversions?',
  8: 'Can we review breast discomfort, digestion and any exposures at work?',
  9: 'How can I review my prenatal supplement label without duplicating ingredients?',
  10: 'Which prenatal tests are available, and how can I manage digestive discomfort?',
  11: 'What is the difference between screening and diagnostic testing in my situation?',
  12: 'What do my screening results mean, and what follow-up is appropriate?',
  13: 'Which symptoms or nutritional needs should we revisit as pregnancy progresses?',
  14: 'What activity or pelvic-health questions should I bring to my next appointment?',
  15: 'Can we discuss changing balance, skin symptoms and dietary calcium?',
  16: 'Are there any individual restrictions on my usual activities or strength training?',
  17: 'Which birth settings and support options are available, and what should we review now?',
  18: 'What should I expect from an anatomy assessment, and when should I contact the maternity team?',
  19: 'Can we discuss fish choices, physical discomfort and the upcoming anatomy assessment?',
  20: 'What can the anatomy scan establish, and does anything require follow-up?',
  21: 'How should I respond to a change in movements once I know my baby’s usual pattern?',
  22: 'Could a physical therapist help with back or pelvic discomfort?',
  23: 'How can I distinguish ordinary rib or breast discomfort from symptoms needing assessment?',
  24: 'How does glucose screening work, and what would the results mean for me?',
  25: 'What options can we discuss for persistent heartburn or concerns about iron?',
  26: 'What support is available if sleep, stress or mood becomes difficult?',
  27: 'What should I know about birth preparation and the next phase of prenatal care?',
  28: 'Which prevention and newborn-care topics are appropriate to discuss with my care team?',
  29: 'Who can support me with birth preferences, feeding decisions and changing mobility?',
  30: 'How can we plan practical support after birth and discuss troublesome sleep or breathing symptoms?',
  31: 'How should I contact the maternity team about tightening, possible labor or other concerns?',
  32: 'Which RSV prevention options and recovery-support plans are relevant to our family?',
  33: 'What should we arrange for transport, support and contact with the maternity team?',
  34: 'How is the baby’s position assessed, and what feeding support is available?',
  35: 'When should we discuss Group B strep screening and practical support after birth?',
  36: 'What are the options if my baby is not head down, and how will the team assess them?',
  37: 'What should I do if I think labor has started, and whom do I call?',
  38: 'Can we confirm how to contact the maternity team and discuss newborn care?',
  39: 'What should I know about labor symptoms and my individual birth plan?',
  40: 'How will my care team plan follow-up around the estimated due date and the first days after birth?',
}

export function getWeekBrief(week: number): WeekBrief | undefined {
  if (!isPilotWeek(week)) return undefined
  if (weekBriefs[week]) return weekBriefs[week]
  const features = weeklyFeatures[week]
  const base = '/timeline/week/' + week
  const reading = (feature: WeeklyFeature): BriefPoint => ({
    text: feature.description + ' (' + feature.window + ')',
    to: base + '/' + feature.path,
    linkLabel: feature.title,
    source: { label: 'Original stage reference', url: feature.source },
  })
  const movementNotice = week >= 16
    ? [{ text: 'There is no specific number of movements that is considered normal. A change in your baby’s movement is what is important.', quote: true, source: CDC_SIGNS }]
    : [{ text: week <= 2
      ? 'Use this stage to review preparation questions; gestational dating alone does not confirm pregnancy.'
      : 'If you have symptoms or concerns, discuss what they mean with your care team rather than using a weekly timeline to assess yourself.',
      to: week <= 2 ? '/research/EV-ART-001' : '/urgent',
      linkLabel: week <= 2 ? 'Preparation reading' : 'Warning signs' }]
  const question = weekQuestion(week)
  return {
    happening: { mother: [reading(features.mother[0])], baby: [reading(features.baby[0])] },
    notice: movementNotice,
    evidence: question ? [{ text: question, to: '/research-pathways/development', linkLabel: 'Explore the evidence' }] : [],
    questions: [visitPrompts[week]],
    callSignIds: week < 16
      ? ['bleeding-during', 'belly', 'dizziness', 'nausea', 'fever']
      : ['movement', 'bleeding-during', 'belly', 'headache', 'vision', 'swelling'],
  }
}
