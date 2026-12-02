import { Page } from '../shared/Page'
import { Link } from '../router'

export function NotFoundPage() {
  return (
    <Page title="Not found · minimal-ui">
      <div className="hero">
        <h1 tabIndex={-1}>Not found</h1>
        <p>
          Nothing lives at this address. <Link href="/">See all components</Link>.
        </p>
      </div>
    </Page>
  )
}
