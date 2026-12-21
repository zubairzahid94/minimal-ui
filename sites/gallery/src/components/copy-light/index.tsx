import { Page } from '../../shared/Page'
import { InstallSection } from '../../shared/InstallSection'
import { Hero } from './Hero'
import { LiveDemo } from './LiveDemo'
import { InContextExample } from './InContextExample'
import { UsageSection } from './UsageSection'
import { Playground } from './Playground'
import './styles.css'

export default function CopyLightPage() {
  return (
    <Page
      title="copy-light: a copy button that shows what it copied, for React"
      sourceHref="https://github.com/zubairzahid94/minimal-ui/tree/main/packages/copy-light"
      accent={{ base: '#1f5a4a', lifted: '#6fdcb8' }}
    >
      <Hero />
      <LiveDemo />
      <InContextExample />
      <InstallSection pkg="copy-light" />
      <UsageSection />
      <Playground />
    </Page>
  )
}
