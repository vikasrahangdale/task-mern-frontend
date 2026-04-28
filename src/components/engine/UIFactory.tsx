'use client';

import React from 'react';
import { ComponentConfig, ResourceConfig } from '@/types/config';
import Stats from './Stats';
import Table from './Table';
import Form from './Form';
import CSVImporter from './CSVImporter';
import Chart from './Chart';

interface UIFactoryProps {
  component: ComponentConfig;
  resource?: ResourceConfig;
}

const UIFactory: React.FC<UIFactoryProps> = ({ component, resource }) => {
  switch (component.type) {
    case 'stats':
      return <Stats items={component.props?.items || []} />;
    
    case 'table':
      if (!resource) return <div className="text-red-500">Resource not found for table</div>;
      return <Table resource={resource} title={component.title} />;
    
    case 'form':
      if (!resource) return <div className="text-red-500">Resource not found for form</div>;
      return <Form resource={resource} title={component.title} />;
    
    case 'csv-import':
      if (!resource) return <div className="text-red-500">Resource not found for import</div>;
      return <CSVImporter resource={resource} />;

    case 'chart':
      if (!resource) return <div className="text-red-500">Resource not found for chart</div>;
      return (
        <Chart 
          resource={resource} 
          title={component.title} 
          type={component.props?.chartType || 'bar'}
          groupBy={component.props?.groupBy}
        />
      );
    
    default:
      return (
        <div className="p-8 border-2 border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-500">
          <p className="font-medium text-lg text-slate-400">Unknown Component: {component.type}</p>
          <p className="text-sm">This component hasn't been implemented in the engine yet.</p>
        </div>
      );
  }
};

export default UIFactory;
