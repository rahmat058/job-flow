'use client'

import type { FunnelStage } from '@/lib/dashboard/metrics'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export function ConversionFunnelChart({ data }: { data: FunnelStage[] }) {
  return (
    <Card className="shadow-level-1 rounded-md">
      <CardHeader className="mb-4">
        <CardTitle className="text-h2">Conversion funnel</CardTitle>
        <span className="text-small rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-neutral-600">
          Current pipeline
        </span>
      </CardHeader>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
            <XAxis
              type="number"
              allowDecimals={false}
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={96}
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(20, 133, 110, 0.06)' }}
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #E2E8F0',
                boxShadow: '0px 12px 24px rgba(16,24,40,0.08)',
                fontSize: 12,
              }}
              formatter={(value, _name, item) => {
                const rate = (item?.payload as FunnelStage | undefined)?.rate
                return [`${value} (${rate ?? 0}% of apps)`, 'Count']
              }}
            />
            <Bar dataKey="count" name="Count" fill="#14856E" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="text-xsmall mt-2 flex flex-wrap gap-3 text-neutral-500">
        {data.map((stage) => (
          <li key={stage.key}>
            <span className="font-semibold text-neutral-700">{stage.label}:</span> {stage.count} ({stage.rate}%)
          </li>
        ))}
      </ul>
    </Card>
  )
}
