/** Maternal warning signs quoted verbatim from the CDC HEAR HER campaign (US government, public domain).
 * Wording and order must stay as published; Everwell does not triage, rank or interpret symptoms. */
export interface UrgentSign { id: string; title: string; detail: string }
export interface HelpLine { id: string; label: string; display: string; href: string; detail: string; text?: string }

export const URGENT_SOURCE = {
  org: 'CDC HEAR HER campaign',
  title: 'Urgent Maternal Warning Signs and Symptoms',
  url: 'https://www.cdc.gov/hearher/maternal-warning-signs/index.html',
  date: 'May 15, 2024',
  developedBy: 'This list was developed by the Alliance for Innovation on Maternal Health.',
} as const

export const URGENT_INTRO = 'Be aware of urgent maternal warning signs and symptoms during pregnancy and in the year after delivery. Seek medical care immediately if you experience any signs or symptoms that are listed below. The symptoms below can be a sign of a life-threatening condition.'

export const maternalUrgentSigns: readonly UrgentSign[] = [
  { id: 'headache', title: 'Headache that won’t go away or gets worse over time', detail: 'Feels like the worst headache of your life. Lasts even after treatment with medication and fluid intake. Starts suddenly with severe pain—like a clap of thunder. Throbs and is on one side of your head above your ear. Comes with blurred vision or dizziness.' },
  { id: 'dizziness', title: 'Dizziness or fainting', detail: 'You faint or pass out. You have dizziness and lightheadedness that’s ongoing, or comes and goes over many days. You experience a gap in time of which you have no memory.' },
  { id: 'vision', title: 'Changes in your vision', detail: 'You see flashes of light or bright spots. You have blind spots or you can’t see at all for a short time. Your vision is blurry, you can’t focus, or you’re seeing double.' },
  { id: 'fever', title: 'Fever of 100.4°F or higher', detail: 'You have a temperature of 100.4°F (38°C) or higher.' },
  { id: 'swelling', title: 'Extreme swelling of your hands or face', detail: 'Swelling in your hands makes it hard to bend your fingers or wear rings. Swelling in your face makes it hard to open your eyes all the way—they feel and look puffy. Your lips and mouth feel swollen or you have a loss of feeling. This swelling is not like the usual slight swelling that most moms have during pregnancy, especially during the last few months of pregnancy.' },
  { id: 'harm', title: 'Thoughts about harming yourself or your baby', detail: 'You may think about hurting yourself because you: Feel very sad, hopeless, or not good enough. Don’t feel that you have control over your life. Feel extremely worried all the time. You may think about hurting your baby and/or you may have scary thoughts that come when you don’t want or that are hard to get rid of.' },
  { id: 'breathing', title: 'Trouble Breathing', detail: 'You feel short of breath suddenly or over time, as if you can’t breathe deeply enough to get enough air in your lungs. Your throat and/or chest feel tight. You have trouble breathing when you’re laying down flat, such as needing to prop your head up with pillows to sleep.' },
  { id: 'chest', title: 'Chest pain or fast-beating heart', detail: 'You have chest pain, such as: A feeling of tightness or pressure in the center of your chest. Pain that travels to your back, neck, or arm. You have a change in your heartbeat, such as: A fast heartbeat or a pounding in your chest. An irregular heart rate or skipped heartbeats. You feel dizzy, faint, or disoriented. You have trouble catching your breath (talking and breathing are difficult). These symptoms can happen at any time and anywhere or may be triggered by a specific event.' },
  { id: 'nausea', title: 'Severe nausea and throwing up', detail: 'You feel severely sick to your stomach (nauseous) beyond the normal queasy feeling and throwing up that many moms have in early pregnancy. You are unable to drink for more than 8 hours or eat for more than 24 hours. You throw up and can’t keep water or other fluids in your stomach. You have: A dry mouth. Headaches. Confusion. Fever. Dizziness or lightheadedness.' },
  { id: 'belly', title: 'Severe belly pain that doesn’t go away', detail: 'You have a sharp, stabbing, or cramp-like belly pain that doesn’t go away. Your belly pain starts suddenly and is severe, or gets worse over time. You have severe chest, shoulder, or back pain.' },
  { id: 'movement', title: 'Baby’s movement stopping or slowing during pregnancy', detail: 'You feel that your baby has stopped moving or your baby is moving less than before. There is no specific number of movements that is considered normal. A change in your baby’s movement is what is important.' },
  { id: 'bleeding-during', title: 'Vaginal bleeding or fluid leaking during pregnancy', detail: 'You have any bleeding from your vagina that is more than spotting—like a period. You have fluid leaking out of your vagina. You have vaginal discharge that smells bad.' },
  { id: 'bleeding-after', title: 'Vaginal bleeding or discharge after pregnancy', detail: 'You have heavy bleeding—soaking through one or more pads in an hour. You pass clots bigger than an egg or you pass tissue. You have vaginal discharge that smells bad.' },
  { id: 'limb', title: 'Severe swelling, redness, or pain of your leg or arm', detail: 'Anytime during pregnancy or up to 6 weeks after birth: You have swelling, pain, or tenderness in your leg—usually your calf or in one leg. It may or may not hurt when you touch it. It may hurt when you flex your foot to stand or walk. The painful area can also be red, swollen, and warm to the touch. You have pain, tenderness or swelling in your arm, usually on just one side of your body.' },
  { id: 'tiredness', title: 'Overwhelming tiredness', detail: 'You are suddenly very tired and weak, not like chronic fatigue. You don’t have enough energy to go about your day. No matter how much you sleep, you don’t feel refreshed. You feel so tired that you don’t get up to take care of your baby. You feel sad after having your baby.' },
]

export const URGENT_CLOSING = 'This list is not meant to cover every symptom you might have. If you feel like something just isn’t right, or you aren’t sure if it’s serious, talk to your health care provider. Be sure to tell them if you are pregnant or were pregnant within the last year.'

export const helpLines: readonly HelpLine[] = [
  { id: 'emergency', label: 'Call 911', display: '911', href: 'tel:911', detail: 'Emergency services in the US' },
  { id: 'crisis', label: 'Call 988', display: '988', href: 'tel:988', text: 'sms:988', detail: '988 Suicide & Crisis Lifeline · call or text, 24/7' },
  { id: 'maternal', label: 'Call 1-833-TLC-MAMA', display: '1-833-852-6262', href: 'tel:18338526262', text: 'sms:18338526262', detail: 'National Maternal Mental Health Hotline (HRSA) · call or text, 24/7' },
]

const warningPhrases = [
  'bleeding', 'bleed', 'spotting', 'blood clot', 'clots', 'fluid leak', 'leaking fluid', 'water broke', 'waters broke',
  'headache', 'migraine', 'vision', 'blurry', 'blurred', 'seeing spots', 'flashing lights', 'double vision',
  'swelling', 'swollen', 'puffy', 'chest pain', 'heart racing', 'fast heartbeat', 'palpitations',
  'short of breath', 'shortness of breath', 'trouble breathing', 'cant breathe',
  'faint', 'fainting', 'dizzy', 'dizziness', 'passed out', 'fever', 'high temperature',
  'fewer kicks', 'less movement', 'not moving', 'stopped moving', 'moving less', 'reduced movement', 'decreased movement', 'no movement',
  'suicide', 'suicidal', 'harm myself', 'hurt myself', 'harm my baby', 'hurt my baby', 'self harm',
  'severe nausea', 'cant keep', 'throwing up', 'vomiting', 'severe pain', 'belly pain', 'abdominal pain', 'stomach pain',
  'leg pain', 'calf pain', 'seizure', 'overwhelming tiredness', 'extreme tiredness',
]

/** Routing hint for search only: shows a link to the urgent-signs page. It never assesses a symptom. */
export function mentionsWarningSign(query: string): boolean {
  const q = ' ' + query.normalize('NFKD').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' '
  return q.trim().length > 0 && warningPhrases.some((phrase) => q.includes(' ' + phrase + ' ') || q.includes(' ' + phrase + 's '))
}
