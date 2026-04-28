'use client';

import React from 'react';
import { PageConfig, AppConfig } from '@/types/config';
import UIFactory from './UIFactory';

interface DynamicRendererProps {
  page: PageConfig;
  config: AppConfig;
}

const DynamicRenderer: React.FC<DynamicRendererProps> = ({ page, config }) => {
  return (
    <div className="flex flex-col gap-8 p-6 animate-in fade-in duration-500">
      <header className="mb-4">
        <h1 className="text-3xl font-bold text-slate-100">{page.title}</h1>
        <p className="text-slate-400 mt-1">Generated dynamically from system configuration</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {page.components.map((comp, index) => {
          // Determine grid span based on type (simple logic for now)
          const span = comp.type === 'stats' ? 'col-span-12' : 
                       comp.type === 'form' ? 'col-span-12 lg:col-span-4' : 
                       comp.type === 'table' ? 'col-span-12 lg:col-span-8' : 
                       'col-span-12';

          return (
            <div key={index} className={span}>
              <UIFactory 
                component={comp} 
                resource={config.resources.find(r => r.name === comp.resource)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DynamicRenderer;
