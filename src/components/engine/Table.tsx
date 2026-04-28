'use client';

import React, { useEffect, useState } from 'react';
import { ResourceConfig } from '@/types/config';
import api from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Loader2, AlertCircle } from 'lucide-react';

interface TableProps {
  resource: ResourceConfig;
  title?: string;
}

const Table: React.FC<TableProps> = ({ resource, title }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/${resource.name}`);
        setData(res.data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();

    const handleUpdate = (e: any) => {
      if (e.detail === resource.name) {
        fetchData();
      }
    };

    window.addEventListener('resource-updated', handleUpdate);
    return () => window.removeEventListener('resource-updated', handleUpdate);
  }, [resource.name]);

  const fields = Object.entries(resource.schema);

  return (
    <Card className="bg-slate-900/40 border-slate-800">
      <CardHeader>
        <CardTitle>{title || `${resource.label || resource.name} List`}</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-indigo-500" size={32} />
          </div>
        ) : error ? (
          <div className="flex items-center gap-2 text-red-400 p-4 bg-red-400/10 rounded-lg">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800">
                  {fields.map(([name, config]) => (
                    <th key={name} className="py-4 px-4 text-sm font-semibold text-slate-300">
                      {config.label || name}
                    </th>
                  ))}
                  <th className="py-4 px-4 text-sm font-semibold text-slate-300 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 ? (
                  <tr>
                    <td colSpan={fields.length + 1} className="py-8 text-center text-slate-500">
                      No data found
                    </td>
                  </tr>
                ) : (
                  data.map((item, i) => (
                    <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      {fields.map(([name]) => (
                        <td key={name} className="py-4 px-4 text-sm text-slate-400">
                          {String(item[name] || '-')}
                        </td>
                      ))}
                      <td className="py-4 px-4 text-sm text-right">
                        <button className="text-indigo-400 hover:text-indigo-300 font-medium">Edit</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default Table;
