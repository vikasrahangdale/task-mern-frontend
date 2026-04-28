'use client';

import React, { useEffect, useState } from 'react';
import { ResourceConfig } from '@/types/config';
import api from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { Loader2 } from 'lucide-react';

interface ChartProps {
  resource: ResourceConfig;
  title?: string;
  type?: 'bar' | 'pie';
  groupBy?: string;
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981'];

const Chart: React.FC<ChartProps> = ({ resource, title, type = 'bar', groupBy }) => {
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/${resource.name}`);
        const data = res.data;

        if (groupBy && data.length > 0) {
          // Simple aggregation: count by groupBy field
          const counts: Record<string, number> = {};
          data.forEach((item: any) => {
            const key = item[groupBy] || 'Unknown';
            counts[key] = (counts[key] || 0) + 1;
          });

          const formatted = Object.entries(counts).map(([name, value]) => ({ name, value }));
          setChartData(formatted);
        } else {
          // Fallback data if no groupBy or no data
          setChartData([]);
        }
      } catch (err) {
        console.error('Failed to fetch chart data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    const handleUpdate = (e: any) => {
      if (e.detail === resource.name) fetchData();
    };
    window.addEventListener('resource-updated', handleUpdate);
    return () => window.removeEventListener('resource-updated', handleUpdate);
  }, [resource.name, groupBy]);

  return (
    <Card className="bg-slate-900/40 border-slate-800">
      <CardHeader>
        <CardTitle>{title || `${resource.label || resource.name} Distribution`}</CardTitle>
      </CardHeader>
      <CardContent className="h-[300px]">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="animate-spin text-indigo-500" />
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex items-center justify-center h-full text-slate-500 italic text-sm">
            No data available for chart
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {type === 'bar' ? (
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(value) => `${value}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#6366f1' }}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            ) : (
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                />
              </PieChart>
            )}
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default Chart;
