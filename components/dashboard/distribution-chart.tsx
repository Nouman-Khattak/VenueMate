"use client";

import {
  Pie,
  PieChart,
  ResponsiveContainer,
  Cell,
  Tooltip,
} from "recharts";
import { DistributionDataPoint } from "@/lib/utils/dashboard-data";

interface DistributionChartProps {
  data: DistributionDataPoint[];
}

export function DistributionChart({ data }: DistributionChartProps) {
  return (
    <div className="h-[350px] w-full mt-6">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const dataPoint = payload[0].payload as DistributionDataPoint;
                return (
                  <div className="rounded-2xl border border-border/20 bg-background/95 p-4 shadow-2xl backdrop-blur-xl ring-1 ring-white/5">
                    <div className="flex items-center gap-3">
                      <div 
                        className="h-3 w-3 rounded-full" 
                        style={{ backgroundColor: dataPoint.color }} 
                      />
                      <span className="text-sm font-bold text-foreground">
                        {dataPoint.name}: {dataPoint.value} events
                      </span>
                    </div>
                  </div>
                );
              }
              return null;
            }}
          />
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={80}
            outerRadius={110}
            paddingAngle={10}
            dataKey="value"
            animationBegin={0}
            animationDuration={1500}
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.color} 
                className="transition-all duration-300 hover:opacity-80"
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      
      {/* Legend */}
      <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3">
        {data.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <div 
              className="h-2 w-2 rounded-full" 
              style={{ backgroundColor: item.color }} 
            />
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/80">
              {item.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
