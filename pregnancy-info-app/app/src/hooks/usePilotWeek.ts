import {useLocation} from 'react-router-dom'
import {isPilotWeek,type PilotWeek} from '../data/weeklyFeatures'
export function usePilotWeek():PilotWeek{const week=Number(useLocation().pathname.split('/')[3]);return isPilotWeek(week)?week:22}
