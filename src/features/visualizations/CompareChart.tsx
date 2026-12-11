import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface ComparePoint {
  date: string;
  value?: number;
  unit?: string;
  label: string;
}

export function CompareChart({ data, marker, unit }: { data: ComparePoint[]; marker: string; unit?: string }) {
  return (
    <div className="chart-card">
      <div className="chart-card-head"><strong>Reported values</strong><span>{unit}</span></div>
      {data.length > 1 && data.every((point) => point.value !== undefined) ? (
        <div className="chart-box" aria-label={`Chart of ${marker} values across dated reports`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 18, bottom: 2, left: 2 }}>
              <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={10} />
              <YAxis width={38} tickLine={false} axisLine={false} fontSize={10} domain={['auto', 'auto']} />
              <Tooltip formatter={(value) => [`${value} ${unit ?? ''}`, marker]} contentStyle={{ borderRadius: 8, borderColor: '#dfe6df', fontSize: 12 }} />
              <Line dataKey="value" type="monotone" stroke="#397e70" strokeWidth={2.5} dot={{ r: 4, fill: '#f6f7f2', stroke: '#397e70', strokeWidth: 2 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : <p className="chart-empty">A chart appears when this test has at least two numeric results.</p>}
      <div className="chart-table">{data.map((point, index) => <div key={`${point.date}-${index}`}><span>{point.date}</span><strong>{point.label} {point.unit}</strong></div>)}</div>
    </div>
  );
}
