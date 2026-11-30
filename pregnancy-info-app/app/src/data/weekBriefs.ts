/** Plain-language weekly summaries. Every factual line carries its own source; questions are prompts
 * to bring to a care team, not advice. Weeks without a reviewed brief show nothing. */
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
      { text: 'Creams and oils for stretch marks: a Cochrane review found no high-quality evidence that any skin preparation prevents stretch marks in pregnancy.', source: { label: 'Cochrane review, 2012', url: 'https://doi.org/10.1002/14651858.CD000066.pub2' } },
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
