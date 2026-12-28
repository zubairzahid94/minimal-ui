import { Page } from '../../shared/Page'
import { InstallSection } from '../../shared/InstallSection'
import { Hero } from './Hero'
import { LiveDemo } from './LiveDemo'
import { InContextExample } from './InContextExample'
import { UsageSection } from './UsageSection'
import { Playground } from './Playground'
import './styles.css'

export default function ReachLightPage() {
  return (
    <Page
      title="reach-light: a bulk action that shows what it will hit, for React"
      sourceHref="https://github.com/zubairzahid94/minimal-ui/tree/main/packages/reach-light"
      accent={{ base: '#5c2a1c', lifted: '#ffa585' }}
    >
      <Hero />
      <LiveDemo />
      <InContextExample />
      <InstallSection pkg="reach-light" />
      <UsageSection />
      <Playground />
    </Page>
  )
}
