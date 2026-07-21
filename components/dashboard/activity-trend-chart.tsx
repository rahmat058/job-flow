'use client'

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import type { ActivityTrendPoint } from '@/lib/dashboard/metrics'

export function ActivityTrendChart({ data }: { data: ActivityTrendPoint[] }) {
  return (
    <Card className="rounded-md shadow-level-1">
      <CardHeader className="mb-4">
        <CardTitle className="text-h2">Application activity</CardTitle>
        <span className="rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-small text-neutral-600">
          Monthly
        </span>
      </CardHeader>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E9D8B4" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#E9D8B4" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="month"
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
              contentStyle={{
                borderRadius: 12,
                border: '1px solid #E2E8F0',
                boxShadow: '0px 12px 24px rgba(16,24,40,0.08)',
                fontSize: 12,
              }}
            />
            <Area
              type="monotone"
              dataKey="views"
              name="Applications created"
              stroke="#E9D8B4"
              strokeWidth={2.5}
              fill="url(#activityFill)"
              activeDot={{ r: 5, fill: '#14856E', strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
