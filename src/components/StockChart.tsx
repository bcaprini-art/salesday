'use client'

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

interface StockDataPoint {
  date: string
  close: number
}

interface StockChartProps {
  data: StockDataPoint[]
  ticker: string
}

export default function StockChart({ data, ticker }: StockChartProps) {
  if (!data || data.length === 0) {
    return <div className="text-sm text-muted-foreground">No stock data available</div>
  }

  const sorted = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  const isPositive = sorted.length >= 2 && sorted[sorted.length - 1].close >= sorted[0].close
  const color = isPositive ? '#22c55e' : '#ef4444'

  return (
    <div className="w-full h-48">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={sorted} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10 }}
            tickFormatter={(val) => {
              const d = new Date(val)
              return `${d.getMonth() + 1}/${d.getDate()}`
            }}
          />
          <YAxis
            domain={['auto', 'auto']}
            tick={{ fontSize: 10 }}
            tickFormatter={(val) => `$${val.toFixed(0)}`}
          />
          <Tooltip
            contentStyle={{ fontSize: 12 }}
            formatter={(value: any) => [`$${Number(value).toFixed(2)}`, ticker]}
            labelFormatter={(label: any) => new Date(label).toLocaleDateString()}
          />
          <Line
            type="monotone"
            dataKey="close"
            stroke={color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
