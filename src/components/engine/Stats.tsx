'use client';

import React from 'react';
import * as Icons from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';

interface StatsProps {
  items: { label: string; value: string; icon: string }[];
}

const Stats: React.FC<StatsProps> = ({ items }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item, i) => {
        const IconComponent = (Icons as any)[item.icon] || Icons.Activity;
        return (
          <Card key={i} className="bg-slate-900/50 border-slate-800 hover:border-indigo-500/50 transition-colors">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400">
                <IconComponent size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-400">{item.label}</p>
                <h3 className="text-2xl font-bold text-white mt-0.5">{item.value}</h3>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default Stats;
