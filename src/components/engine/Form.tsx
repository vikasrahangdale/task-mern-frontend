'use client';

import React, { useState } from 'react';
import { ResourceConfig } from '@/types/config';
import api from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components/ui/Card';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

interface FormProps {
  resource: ResourceConfig;
  title?: string;
}

const Form: React.FC<FormProps> = ({ resource, title }) => {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      await api.post(`/${resource.name}`, formData);
      setStatus({ type: 'success', message: 'Successfully created!' });
      setFormData({});
      // Trigger refresh of tables if needed (could use global state or event bus)
      window.dispatchEvent(new CustomEvent('resource-updated', { detail: resource.name }));
    } catch (err: any) {
      setStatus({ type: 'error', message: err.response?.data?.error || 'Failed to submit' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (name: string, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <Card className="bg-slate-900/40 border-slate-800">
      <CardHeader>
        <CardTitle>{title || `Create ${resource.label || resource.name}`}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {Object.entries(resource.schema).map(([name, config]) => (
            <div key={name} className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">
                {config.label || name} {config.required && <span className="text-red-500">*</span>}
              </label>
              
              {config.type === 'select' ? (
                <select
                  className="flex h-10 w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={formData[name] || ''}
                  onChange={(e) => handleChange(name, e.target.value)}
                  required={config.required}
                >
                  <option value="">Select option...</option>
                  {config.enum?.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <Input
                  type={config.type === 'number' ? 'number' : 'text'}
                  placeholder={config.placeholder}
                  value={formData[name] || ''}
                  onChange={(e) => handleChange(name, e.target.value)}
                  required={config.required}
                />
              )}
            </div>
          ))}

          {status && (
            <div className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
              status.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
            }`}>
              {status.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              {status.message}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : 'Submit'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default Form;
