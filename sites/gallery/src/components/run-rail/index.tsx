import { Page } from '../../shared/Page'
import { InstallSection } from '../../shared/InstallSection'
import { Hero } from './Hero'
import { LiveDemo } from './LiveDemo'
import { InContextExample } from './InContextExample'
import { UsageSection } from './UsageSection'
import { Playground } from './Playground'
import './styles.css'

export default function RunRailPage() {
  return (
    <Page
      title="run-rail: a step list where light flows from step to step, for React"
      sourceHref="https://github.com/zubairzahid94/minimal-ui/tree/main/packages/run-rail"
      accent={{ base: '#3b3170', lifted: '#a594f9' }}
    >
      <Hero />
      <LiveDemo />
      <InContextExample />
      <InstallSection pkg="@zubairzahid94/run-rail" />
      <UsageSection />
      <Playground />
    </Page>
  )
}
