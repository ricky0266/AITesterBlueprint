import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

interface FunnelChartProps {
  data: { stage: string; applications: number }[]
}

export default function FunnelChart({ data }: FunnelChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 20, right: 18, bottom: 0, left: 0 }}>
        <XAxis dataKey="stage" axisLine={false} tickLine={false} tick={{ fill: '#8f94a4', fontSize: 12 }} />
        <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8f94a4', fontSize: 11 }} />
        <Tooltip />
        <Line type="monotone" dataKey="applications" stroke="#7666ee" strokeWidth={3} dot={{ r: 5, fill: '#7666ee', strokeWidth: 0 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
