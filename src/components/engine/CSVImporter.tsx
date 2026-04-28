'use client';

import React, { useState } from 'react';
import { ResourceConfig } from '@/types/config';
import Papa from 'papaparse';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui/Card';
import { Upload, FileText, CheckCircle2, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import api from '@/lib/api';

interface CSVImporterProps {
  resource: ResourceConfig;
}

const CSVImporter: React.FC<CSVImporterProps> = ({ resource }) => {
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      Papa.parse(selectedFile, {
        header: true,
        preview: 1,
        skipEmptyLines: 'greedy',
        transformHeader: (header) => header.trim(),
        complete: (results) => {
          if (results.meta.fields) {
            const cleanHeaders = results.meta.fields.map(h => h.trim());
            setHeaders(cleanHeaders);
            
            // Default mapping
            const initialMapping: Record<string, string> = {};
            Object.keys(resource.schema).forEach(field => {
              const match = cleanHeaders.find(h => h.toLowerCase() === field.toLowerCase());
              if (match) initialMapping[field] = match;
            });
            setMapping(initialMapping);
            setStep(2);
          }
        }
      });
    }
  };

  const handleImport = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.trim(),
      complete: async (results) => {
        const mappedData = results.data.map((row: any) => {
          const item: Record<string, any> = {};
          Object.entries(mapping).forEach(([field, csvHeader]) => {
            if (csvHeader) {
              const val = row[csvHeader];
              item[field] = typeof val === 'string' ? val.trim() : val;
            }
          });
          return item;
        });

        try {
          const res = await api.post(`/${resource.name}/import`, mappedData);
          setResult({ type: 'success', message: `Successfully imported ${res.data.count} items!` });
          window.dispatchEvent(new CustomEvent('resource-updated', { detail: resource.name }));
        } catch (err: any) {
          setResult({ type: 'error', message: err.response?.data?.error || 'Import failed' });
        } finally {
          setLoading(false);
        }
      }
    });
  };

  return (
    <Card className="bg-slate-900/40 border-slate-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload size={20} className="text-indigo-400" />
          Import {resource.label || resource.name} via CSV
        </CardTitle>
      </CardHeader>
      <CardContent>
        {step === 1 ? (
          <div className="border-2 border-dashed border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center gap-4 hover:border-indigo-500/50 transition-colors cursor-pointer relative">
            <input 
              type="file" 
              accept=".csv" 
              className="absolute inset-0 opacity-0 cursor-pointer" 
              onChange={handleFileChange}
            />
            <div className="p-4 bg-slate-900 rounded-full">
              <FileText size={32} className="text-slate-400" />
            </div>
            <div className="text-center">
              <p className="font-medium">Click to upload or drag and drop</p>
              <p className="text-xs text-slate-500 mt-1">Only .csv files are supported</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-800">
              <p className="text-sm font-medium mb-3 text-slate-300">Map CSV columns to system fields:</p>
              <div className="space-y-3">
                {Object.entries(resource.schema).map(([fieldName, config]) => (
                  <div key={fieldName} className="flex items-center gap-3">
                    <div className="flex-1 text-sm text-slate-400 font-mono bg-slate-950 p-2 rounded border border-slate-800">
                      {config.label || fieldName}
                    </div>
                    <ArrowRight size={16} className="text-slate-600" />
                    <select
                      className="flex-1 h-9 rounded bg-slate-900 border border-slate-700 text-sm px-2 focus:ring-1 focus:ring-indigo-500"
                      value={mapping[fieldName] || ''}
                      onChange={(e) => setMapping(prev => ({ ...prev, [fieldName]: e.target.value }))}
                    >
                      <option value="">Do not import</option>
                      {headers.map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {result && (
              <div className={`p-4 rounded-lg flex items-center gap-3 ${
                result.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
              }`}>
                {result.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                <p className="text-sm font-medium">{result.message}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">Back</Button>
              <Button onClick={handleImport} className="flex-1" disabled={loading}>
                {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : 'Start Import'}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CSVImporter;
