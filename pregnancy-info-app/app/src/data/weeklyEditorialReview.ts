
export type EditorialStoryId = 'movement' | 'fine-hair' | 'sound' | 'placenta'
type ReadingSection = { heading: string; text: string }

export interface EditorialStory {
  id: EditorialStoryId
  label: string
  title: string
  imageCaption: string
  intro: string
  safety?: string
  sections: ReadingSection[]
  evidence: string
  funding: string
  sources: { label: string; url: string }[]
  deeper?: { title: string; intro: string; sections: ReadingSection[] }
}

// Owner-review editorial material only. This is deliberately separate from release data and clinical gates.
export const editorialStories: EditorialStory[] = [
  {
    id: 'movement',
    label: 'Baby’s movement',
    title: 'Baby’s movement',
    imageCaption: 'Editorial image.',
    intro: 'Those first movements can be easy to miss. They might feel like a flutter or a soft swirl before they feel anything like a kick.',
    safety: 'If movement slows down, stops, or changes from what’s usual, call your maternity care team right away. Don’t wait until tomorrow.',
    sections: [
      { heading: 'When you might notice it', text: 'The NHS gives a usual range of 16 to 24 weeks for first movements. If this is your first pregnancy, you may notice them after week 20. If you haven’t felt any movement by 24 weeks, let your maternity care team know.' },
      { heading: 'Get to know your baby’s pattern', text: 'There isn’t one daily number that fits every baby. As the movements become familiar, pay attention to what’s usual for yours instead of comparing with someone else’s pregnancy.' },
    ],
    evidence: 'The timing and call advice come from NHS maternity guidance. Its range is a guide to when movement is first felt, not a check of an individual pregnancy.',
    funding: 'This public guidance page does not give study-by-study funding details. Everwell’s local wording and care routing still need qualified review.',
    sources: [{ label: 'NHS · Your baby’s movements', url: 'https://www.nhs.uk/pregnancy/keeping-well/your-babys-movements/' }],
  },
  {
    id: 'fine-hair',
    label: 'Skin & fine hair',
    title: 'Skin & fine hair',
    imageCaption: 'Fabric fibers suggest the texture. They are not a photo of fetal skin.',
    intro: 'A baby grows soft, downy hair called lanugo. Think peach fuzz rather than the thicker hair you might picture on a newborn.',
    sections: [
      { heading: 'Will you see it after birth?', text: 'Much of the hair usually goes away before birth. If some remains, it can be easier to see on the shoulders or back. Its timing varies, so a weekly guide can only give you a general picture.' },
      { heading: 'Hair or a creamy coating?', text: 'Lanugo is hair. Vernix is the creamy, waxy coating on the skin. You may hear both terms together because they describe different things that can be present at the same time.' },
    ],
    evidence: 'These references describe usual development and newborn skin. They cannot give an exact week when every baby grows or sheds fine hair.',
    funding: 'The linked references are public health education. This preview has not completed a study-level funding or conflicts appraisal.',
    sources: [
      { label: 'NHS · Week 21 development', url: 'https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/2nd-trimester/week-21/' },
      { label: 'MedlinePlus · Newborn skin', url: 'https://medlineplus.gov/ency/article/002301.htm' },
    ],
  },
  {
    id: 'sound',
    label: 'Sound',
    title: 'Sound',
    imageCaption: 'Editorial image. The study used controlled tones, not wind chimes.',
    intro: 'Hearing develops gradually. Researchers can watch for movement after a sound, but that gives them only a small window into what the baby might hear.',
    sections: [
      { heading: 'What changed as pregnancies progressed', text: 'In one ultrasound study, more babies moved in response to tones as pregnancy progressed. Responses to lower tones appeared earlier than responses to higher tones in the group studied.' },
      { heading: 'What the study can tell us', text: 'Movement was the response researchers could observe. The study did not test recognition of words or set a week when every baby starts hearing.' },
    ],
    evidence: 'Hepper and Shahidullah report one fetus moving in response to a controlled 500 Hz tone at 19 weeks (F82). This is one observation, not a universal threshold.',
    funding: 'Hepper acknowledges Wellcome Trust and Medical Research Council support (F86). The acknowledgement does not establish sponsor involvement. Other ties and independent corroboration remain unverified in this preview.',
    sources: [
      { label: 'Hepper & Shahidullah · Original paper (1994)', url: 'https://fn.bmj.com/content/71/2/F81' },
      { label: 'Full-text scan · F82 and F86', url: 'https://fetaldevelopmentinquiry.uk/wp-content/uploads/2021/09/dr-ward-platt-supplementary-evidence-2.pdf' },
    ],
    deeper: {
      title: 'How researchers studied sound before birth',
      intro: 'The experiment measured movement after a controlled tone. Here is how the researchers turned that observation into a comparison, and what remains unanswered.',
      sections: [
        { heading: 'How the study worked', text: 'Each fetus was tested at one gestational age. Researchers played five different tones in varying order and watched for movement on ultrasound. Reviewers of the recordings did not know the tone or intensity being tested.' },
        { heading: 'Why the comparison has limits', text: 'The researchers compared different groups at different ages. They did not follow each baby from a first response through later development. One response at 19 weeks cannot tell us when another baby will respond or what the sound felt like.' },
      ],
    },
  },
  {
    id: 'placenta',
    label: 'The placenta',
    title: 'The placenta',
    imageCaption: 'Concept diagram of exchange. It is not an anatomical drawing.',
    intro: 'Think of the placenta as an exchange point between your body and your baby. It is attached to the wall of the uterus and connects to your baby through the umbilical cord.',
    sections: [
      { heading: 'What goes each way?', text: 'Oxygen and nutrients pass across the placenta to the baby’s blood. Waste, such as carbon dioxide, travels across in the other direction.' },
      { heading: 'The placenta and the cord do different jobs', text: 'The placenta is where that exchange takes place. The cord carries the baby’s blood between the placenta and the baby.' },
    ],
    evidence: 'These sources describe general anatomy and function. The diagram cannot show placental position, individual circulation or whether a placenta is healthy.',
    funding: 'The references are public health and hospital education. No treatment effect or study-level funding conclusion is drawn here.',
    sources: [
      { label: 'NHS · What the placenta does', url: 'https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/2nd-trimester/week-14/' },
      { label: 'University Hospitals Sussex · Placental site scan', url: 'https://www.uhsussex.nhs.uk/wp-content/uploads/2025/03/2490-Placental-site-scan-2025.pdf' },
    ],
  },
]

export function getEditorialStory(id: string | undefined) {
  return editorialStories.find(story => story.id === id)
}
