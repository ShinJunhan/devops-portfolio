import { iconAt } from '../../data/tech.js'
import EmptySlot from '../sections/EmptySlot.jsx'

// The monthly estimate: the total first, the services that make it up, then
// the same build priced against the standard challenge stack.
const money = (value) => `$${value.toFixed(2)}`

// Bars are drawn against the largest single line, the $0.50 hosted zone.
const SCALE = 0.5

export default function CostEstimateSection({ project }) {
  const cost = project.costEstimate
  const { rows, series, chart, totals } = cost

  if (rows.length === 0) return <EmptySlot>No cost estimate added yet.</EmptySlot>

  return (
    <div className="crcn">
      <div className="k2">
        <div className="db">
          <div className="callout">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5" />
              <path d="M10 9v5M10 6.2v.1" />
            </svg>
            <div>{cost.note}</div>
          </div>
          <div className="crc-hero">
            <b>
              {cost.total}
              <small>/ month</small>
            </b>
            <span>{cost.summary}</span>
          </div>
          <div className="tw">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Basis</th>
                  <th style={{ textAlign: 'right' }}>Monthly</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.service}>
                    <td>
                      <span className="crc-lg">
                        <img src={iconAt(row.icon)} alt="" />
                      </span>
                      {row.service}
                    </td>
                    <td className="dim">{row.basis}</td>
                    <td className="amt">{row.monthly}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="cost cost-chart">
          <div className="cost__chart">
            <p className="cost__key">
              {series.map((s, i) => (
                <span key={s.id} className={`cost__key-item cost__key-item--${i ? 'ours' : 'base'}`}>
                  <span className="cost__swatch" />
                  {s.label}
                </span>
              ))}
              <span className="cost__unit">Estimated USD / month</span>
            </p>
            <dl className="cost__rows">
              {chart.map((item) => (
                <div className="cost__row" key={item.label}>
                  <dt className="cost__row-label">
                    {item.label}
                    <span className="cost__row-note">{item.note}</span>
                  </dt>
                  <dd className="cost__row-bars">
                    {series.map((s, i) => (
                      <span key={s.id} className={`cost__bar cost__bar--${i ? 'ours' : 'base'}`}>
                        <span className="cost__bar-track">
                          <span className="cost__bar-fill" style={{ '--share': `${(item[s.id] / SCALE) * 100}%` }} />
                        </span>
                        <span className="cost__bar-value">{money(item[s.id])}</span>
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="cost__foot cost__foot--chart">
            <dl className="cost__row cost__row--total">
              <dt className="cost__row-label">Total</dt>
              <dd className="cost__row-bars">
                {series.map((s, i) => (
                  <span key={s.id} className={`cost__total cost__total--${i ? 'ours' : 'base'}`}>
                    {money(totals[s.id])}
                  </span>
                ))}
              </dd>
            </dl>
            <p className="cost__caveat cost__caveat--total">{cost.caveat}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
