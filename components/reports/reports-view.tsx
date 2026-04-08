"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { formatCurrency, formatMonth } from "@/lib/utils/format";
import type { DailyReport, MonthlyReport } from "@/types";

interface ReportsViewProps {
  daily: DailyReport[];
  monthly: MonthlyReport[];
}

export function ReportsView({ daily, monthly }: ReportsViewProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <article className="rounded-[28px] border border-border/80 bg-surface p-5 shadow-soft">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl text-ink">Monthly revenue</h2>
            <p className="text-sm text-ink/55">Derived Firestore documents for owner dashboards.</p>
          </div>
        </div>
        <div className="mt-6 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="4 4" stroke="#e7dcc8" />
              <XAxis dataKey="month" tickFormatter={formatMonth} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#0f766e" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="rounded-[28px] border border-border/80 bg-surface p-5 shadow-soft">
        <h2 className="font-display text-2xl text-ink">Daily utilization</h2>
        <div className="mt-4 space-y-3">
          {daily.map((report) => (
            <div key={report.id} className="rounded-3xl border border-border/80 bg-white px-4 py-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-ink">{report.date}</p>
                  <p className="text-sm text-ink/55">
                    {report.bookingsCount} bookings • {report.utilizationRate}% utilization
                  </p>
                </div>
                <p className="font-semibold text-accent">{formatCurrency(report.revenue)}</p>
              </div>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
}
