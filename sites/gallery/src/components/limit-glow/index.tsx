import { Page } from '../../shared/Page'
import { InstallSection } from '../../shared/InstallSection'
import { Hero } from './Hero'
import { LiveDemo } from './LiveDemo'
import { InContextExample } from './InContextExample'
import { UsageSection } from './UsageSection'
import { Playground } from './Playground'
import './styles.css'

export default function LimitGlowPage() {
  return (
    <Page
      title="limit-glow: a text field whose border is the length meter, for React"
      sourceHref="https://github.com/zubairzahid94/minimal-ui/tree/main/packages/limit-glow"
      accent={{ base: '#5c3d12', lifted: '#e8a748' }}
    >
      <Hero />
      <LiveDemo />
      <InContextExample />
      <InstallSection pkg="limit-glow" />
      <UsageSection />
      <Playground />
    </Page>
  )
}
