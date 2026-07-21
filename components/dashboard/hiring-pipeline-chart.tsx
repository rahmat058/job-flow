'use client'

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import type { HiringPipelinePoint } from '@/lib/dashboard/metrics'

export function HiringPipelineChart({ data }: { data: HiringPipelinePoint[] }) {
  return (
    <Card className="rounded-md shadow-level-1">
      <CardHeader className="mb-4">
        <CardTitle className="text-h2">Hiring Pipeline</CardTitle>
        <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-small text-neutral-600">
          Weekly
        </span>
      </CardHeader>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={4} barCategoryGap="18%">
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="day"
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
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
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Bar dataKey="applied" name="Applied" fill="#E9D8B4" radius={[4, 4, 0, 0]} />
            <Bar dataKey="interviewed" name="Interviewed" fill="#FF8B7E" radius={[4, 4, 0, 0]} />
            <Bar dataKey="hired" name="Hired" fill="#14856E" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
