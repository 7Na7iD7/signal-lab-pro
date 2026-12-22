import { useLab } from '../store.js'
import Hero from './Hero.jsx'
import Explorer from './Explorer.jsx'
import Sampling from './Sampling.jsx'
import Epicycles from './Epicycles.jsx'
import Chapters from './Chapters.jsx'
import Pipeline from './Pipeline.jsx'
import LabIndex from './LabIndex.jsx'

export default function Home() {
  const setTab = useLab(s => s.setTab)
  return (
    <div className="x-home">
      <Hero />
      <Explorer />
      <Sampling />
      <Epicycles />
      <Chapters />
      <Pipeline />
      <LabIndex onOpen={setTab} />
    </div>
  )
}
