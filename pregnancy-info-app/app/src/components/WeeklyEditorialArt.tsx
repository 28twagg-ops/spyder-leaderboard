
import type { ReactNode } from 'react'
import movement from '../assets/editorial-review/movement.webp'
import fineHair from '../assets/editorial-review/fine-hair.webp'
import sound from '../assets/editorial-review/sound.webp'
import type { EditorialStoryId } from '../data/weeklyEditorialReview'

export function PlacentalExchange() {
  return (
    <div className="editorial-exchange" role="img" aria-label="Concept diagram of the placenta exchanging oxygen and nutrients toward the baby and waste in the other direction">
      <div className="editorial-exchange-nodes" aria-hidden="true">
        <span>Parent</span><span>Placenta</span><span>Baby</span>
      </div>
      <div className="editorial-exchange-labels" aria-hidden="true">
        <span>Oxygen &amp; nutrients <b>→</b></span>
        <span><b>←</b> Carbon dioxide &amp; waste</span>
      </div>
    </div>
  )
}

const photo: Record<Exclude<EditorialStoryId, 'placenta'>, string> = {
  movement,
  'fine-hair': fineHair,
  sound,
}

export function WeeklyEditorialArt({ story }: { story: EditorialStoryId }) {
  if (story === 'placenta') return <PlacentalExchange />
  return <img src={photo[story]} alt="" width="624" height="624" loading="lazy" decoding="async" />
}

export function DarkCaption({ children }: { children: ReactNode }) {
  return <span className="editorial-tile-label">{children}<span aria-hidden="true">›</span></span>
}
