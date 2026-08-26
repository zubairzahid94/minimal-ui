import { TopBar } from './components/TopBar'
import { Hero } from './components/Hero'
import { LiveDemo } from './components/LiveDemo'
import { InContextExample } from './components/InContextExample'
import { InstallSection } from './components/InstallSection'
import { UsageSection } from './components/UsageSection'
import { Playground } from './components/Playground'
import { Footer } from './components/Footer'

export function App() {
  return (
    <div className="page">
      <TopBar />
      <Hero />
      <LiveDemo />
      <InContextExample />
      <InstallSection />
      <UsageSection />
      <Playground />
      <Footer />
    </div>
  )
}
