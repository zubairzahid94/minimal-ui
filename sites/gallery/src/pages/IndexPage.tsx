import { Page } from '../shared/Page'
import { Link } from '../router'
import { COMPONENTS } from '../components/registry'

export function IndexPage() {
  return (
    <Page title="minimal-ui: small, single-purpose React components">
      <div className="hero">
        <h1 tabIndex={-1}>minimal-ui</h1>
        <p>Small, single-purpose React components. Each one is a real npm package with a tiny demo.</p>
      </div>
      <ul className="card-list">
        {COMPONENTS.map((c) => (
          <li key={c.slug}>
            <Link className="card-link" href={`/${c.slug}`}>
              <b>{c.name}</b>
              <span>{c.description}</span>
              <code>npm install {c.slug}</code>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  )
}
