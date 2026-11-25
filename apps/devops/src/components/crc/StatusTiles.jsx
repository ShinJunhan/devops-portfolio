import { iconAt } from '../../data/tech.js'

// The row under the page header: where the build stands, then the three
// providers it runs on. Sits above the first section rather than inside one,
// because it describes the whole page.
export default function StatusTiles({ status }) {
  return (
    <div className="crcw">
      <div className="stat sx s12">
        <div className="tl stt">
          <span className="ring">
            <i className="dot" />
          </span>
          <div className="nm">{status.label}</div>
        </div>
        {status.providers.map((provider) => (
          <div className="tl" key={provider.name}>
            <img src={iconAt(provider.icon)} alt="" />
            <div className="nm">{provider.name}</div>
            <div className="rl">{provider.role}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
