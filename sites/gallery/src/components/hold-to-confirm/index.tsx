import { Page } from '../../shared/Page'
import { InstallSection } from '../../shared/InstallSection'
import { Hero } from './Hero'
import { LiveDemo } from './LiveDemo'
import { InContextExample } from './InContextExample'
import { UsageSection } from './UsageSection'
import { Playground } from './Playground'
import './styles.css'

export default function HoldToConfirmPage() {
  return (
    <Page
      title="hold-to-confirm: press-and-hold confirmation button for React"
      sourceHref="https://github.com/zubairzahid94/minimal-ui/tree/main/packages/hold-to-confirm"
      accent={{ base: '#225763', lifted: '#3f9fb0' }}
    >
      <Hero />
      <LiveDemo />
      <InContextExample />
      <InstallSection pkg="hold-to-confirm" />
      <UsageSection />
      <Playground />
    </Page>
  )
}
