import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

interface ActivityChartProps {
  data: { month: string; applications: number }[]
}

export default function ActivityChart({ data }: ActivityChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 14, right: 12, bottom: 0, left: -20 }}>
        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8f94a4', fontSize: 11 }} />
        <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8f94a4', fontSize: 11 }} />
        <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e8eaf0', fontSize: 12, boxShadow: '0 8px 25px rgba(29,36,55,.08)' }} />
        <Line type="monotone" dataKey="applications" stroke="#7666ee" strokeWidth={2.5} dot={{ r: 3, fill: '#7666ee', strokeWidth: 0 }} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
