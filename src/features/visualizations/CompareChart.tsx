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
              <Tooltip formatter={(value) => [`${value} ${unit ?? ''}`, marker]} contentStyle={{ borderRadius: 0, borderWidth: 2, borderColor: '#000000', fontSize: 12, color: '#000000' }} />
              <Line dataKey="value" type="monotone" stroke="#000000" strokeWidth={2.5} dot={{ r: 4, fill: '#FFFFFF', stroke: '#000000', strokeWidth: 2 }} activeDot={{ r: 5, fill: '#FF0000', stroke: '#000000' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : <p className="chart-empty">A chart appears when this test has at least two numeric results.</p>}
      <div className="chart-table">{data.map((point, index) => <div key={`${point.date}-${index}`}><span>{point.date}</span><strong>{point.label} {point.unit}</strong></div>)}</div>
    </div>
  );
}
