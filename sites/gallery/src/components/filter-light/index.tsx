import { Page } from '../../shared/Page'
import { InstallSection } from '../../shared/InstallSection'
import { Hero } from './Hero'
import { LiveDemo } from './LiveDemo'
import { InContextExample } from './InContextExample'
import { UsageSection } from './UsageSection'
import { Playground } from './Playground'
import './styles.css'

export default function FilterLightPage() {
  return (
    <Page
      title="filter-light: filter chips that hold the rows they hide, for React"
      sourceHref="https://github.com/zubairzahid94/minimal-ui/tree/main/packages/filter-light"
      accent={{ base: '#24407a', lifted: '#8fb0ff' }}
    >
      <Hero />
      <LiveDemo />
      <InContextExample />
      <InstallSection pkg="filter-light" />
      <UsageSection />
      <Playground />
    </Page>
  )
}
