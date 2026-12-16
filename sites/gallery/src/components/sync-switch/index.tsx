import { Page } from '../../shared/Page'
import { InstallSection } from '../../shared/InstallSection'
import { Hero } from './Hero'
import { LiveDemo } from './LiveDemo'
import { InContextExample } from './InContextExample'
import { UsageSection } from './UsageSection'
import { Playground } from './Playground'
import './styles.css'

export default function SyncSwitchPage() {
  return (
    <Page
      title="sync-switch: a switch that shows its save request, for React"
      sourceHref="https://github.com/zubairzahid94/minimal-ui/tree/main/packages/sync-switch"
      accent={{ base: '#1d4a66', lifted: '#6cc3f0' }}
    >
      <Hero />
      <LiveDemo />
      <InContextExample />
      <InstallSection pkg="sync-switch" />
      <UsageSection />
      <Playground />
    </Page>
  )
}
