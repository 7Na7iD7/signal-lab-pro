const Res = ({ x, y }) => <path className="bl-w" d={`M${x} ${y}h6l4-9 8 18 8-18 8 18 4-9h6`} />
const Cap = ({ x, y }) => (
  <path className="bl-w" d={`M${x} ${y}h18M${x + 18} ${y - 12}v24M${x + 26} ${y - 12}v24M${x + 26} ${y}h18`} />
)
export default function Schematic({ model }) {
  if (model === 'integ' || model === 'diff') {
    const I = model === 'integ'
    return (
      <svg viewBox="0 0 360 150" dir="ltr">
        <path className="bl-w" d="M20 80H56M100 80H150V70H165M165 100H150V122M225 85H300M240 85V28H140V80M140 28" />
        {I ? <Res x={56} y={80} /> : <Cap x={56} y={80} />}
        <rect x="145" y="22" width="100" height="12" fill="var(--s1)" stroke="none" />
        {I ? <Cap x={163} y={28} /> : <Res x={163} y={28} />}
        <polygon className="bl-b" points="165,52 165,118 228,85" />
        <path className="bl-w" d="M138 122h24M144 128h12M149 134h2" />
        <text className="bl-s" x="6" y="70">
          x(t)
        </text>
        <text className="bl-s" x="306" y="76">
          y(t)
        </text>
        <text className="bl-s" x="62" y="62">
          {I ? 'R' : 'C'}
        </text>
        <text className="bl-s" x="176" y="16">
          {I ? 'C' : 'R'}
        </text>
        <text className="bl-s" x="170" y="80">
          −
        </text>
        <text className="bl-s" x="170" y="106">
          +
        </text>
      </svg>
    )
  }
  if (model === 'res')
    return (
      <svg viewBox="0 0 360 150" dir="ltr">
        <circle className="bl-b" cx="60" cy="80" r="16" />
        <text className="bl-s" x="55" y="84">
          ±
        </text>
        <path className="bl-w" d="M60 64V30H110M154 30H300V130H60V96" />
        <Res x={110} y={30} />
        <path className="bl-w" d="M200 24l14 6-14 6" />
        <text className="bl-s" x="216" y="26">
          I
        </text>
        <text className="bl-s" x="14" y="84">
          V
        </text>
        <text className="bl-s" x="120" y="16">
          R
        </text>
      </svg>
    )
  return (
    <svg viewBox="0 0 360 150" dir="ltr">
      <path className="bl-w" d="M30 40V120" />
      <path className="bl-w" d="M30 80h30l8-16 16 32 16-32 16 32 16-32 16 32 8-16h20" />
      <rect className="bl-b" x="214" y="56" width="60" height="48" rx="6" />
      <path className="bl-w" d="M274 80h50l-10-6m10 6l-10 6" />
      <text className="bl-s" x="236" y="84">
        m
      </text>
      <text className="bl-s" x="330" y="76">
        F
      </text>
      <text className="bl-s" x="120" y="54">
        k
      </text>
    </svg>
  )
}
