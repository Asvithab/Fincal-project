import { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { formatCurrency } from "@/lib/utils";
import { GlassCard } from "@/components/ui/GlassCard";
import type { CalculateOutput } from "@shared/routes";

interface UnifiedChartProps {
  results: CalculateOutput["results"];
}

export function UnifiedChart({ results }: UnifiedChartProps) {
  // Combine all yearly data into a single timeline
  const chartData = useMemo(() => {
    if (!results || results.length === 0) return [];

    const maxYears = Math.max(...results.map((r) => r.yearlyData.length));
    const data = [];

    for (let year = 1; year <= maxYears; year++) {
      const dataPoint: any = { year: `Year ${year}` };
      
      let totalInvested = 0;
      let totalValue = 0;

      results.forEach((result) => {
        // Use the specific year data if available, otherwise assume the final year's value carries over
        const yearData = result.yearlyData.find((d) => d.year === year) || 
                         result.yearlyData[result.yearlyData.length - 1];
        
        if (yearData) {
          dataPoint[`${result.name}_Value`] = yearData.futureValue;
          totalInvested += yearData.investedAmount;
          totalValue += yearData.futureValue;
        }
      });

      dataPoint.totalInvested = totalInvested;
      dataPoint.totalValue = totalValue;
      data.push(dataPoint);
    }

    return data;
  }, [results]);

  if (!results.length) {
    return (
      <GlassCard className="h-[400px] flex items-center justify-center border-dashed">
        <p className="text-white/40 font-medium">Add goals to see your unified projection</p>
      </GlassCard>
    );
  }

  // Generate dynamic colors for different goals based on primary/accent hues
  const colors = ["#224c87", "#da3832", "#10b981", "#8b5cf6", "#f59e0b", "#06b6d4"];

  return (
    <GlassCard className="p-6 flex flex-col gap-6">
      <div>
        <h3 className="text-2xl font-bold text-white mb-1">Wealth Projection</h3>
        <p className="text-white/60 text-sm">Combined future value of all your active goals</p>
      </div>
      
      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis 
              dataKey="year" 
              stroke="rgba(255,255,255,0.4)" 
              tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} 
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="rgba(255,255,255,0.4)" 
              tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
              tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                color: '#fff'
              }}
              itemStyle={{ color: '#fff' }}
              formatter={(value: number) => [formatCurrency(value), undefined]}
            />
            <Legend wrapperStyle={{ paddingTop: '20px', opacity: 0.8 }} />
            
            <Area 
              type="monotone" 
              name="Total Invested (Cost Basis)"
              dataKey="totalInvested" 
              stroke="rgba(255,255,255,0.3)" 
              strokeWidth={2}
              strokeDasharray="5 5"
              fill="transparent" 
            />
            <Area 
              type="monotone" 
              name="Combined Future Value"
              dataKey="totalValue" 
              stroke="hsl(var(--primary))" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorTotal)" 
            />
            
            {results.map((result, idx) => (
               <Area 
                 key={result.id || idx}
                 type="monotone" 
                 name={`${result.name}`}
                 dataKey={`${result.name}_Value`} 
                 stroke={colors[idx % colors.length]} 
                 strokeWidth={2}
                 fill="transparent" 
               />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
