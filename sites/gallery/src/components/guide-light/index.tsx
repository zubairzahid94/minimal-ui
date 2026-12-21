import { Page } from '../../shared/Page'
import { InstallSection } from '../../shared/InstallSection'
import { Hero } from './Hero'
import { LiveDemo } from './LiveDemo'
import { InContextExample } from './InContextExample'
import { UsageSection } from './UsageSection'
import { Playground } from './Playground'
import './styles.css'

export default function GuideLightPage() {
  return (
    <Page
      title="guide-light: a form whose Submit points at what is missing, for React"
      sourceHref="https://github.com/zubairzahid94/minimal-ui/tree/main/packages/guide-light"
      accent={{ base: '#5a3d12', lifted: '#f0b45a' }}
    >
      <Hero />
      <LiveDemo />
      <InContextExample />
      <InstallSection pkg="guide-light" />
      <UsageSection />
      <Playground />
    </Page>
  )
}
