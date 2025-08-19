import React, { useCallback, useState } from 'react';
import type { RawData } from '../types';
import { parseTSV } from '../utils/analysis';

interface InputPanelProps {
    onFileLoad: (data: RawData) => void;
    controlColumns: string;
    setControlColumns: (value: string) => void;
    treatmentColumns: string;
    setTreatmentColumns: (value: string) => void;
    onAnalyze: () => void;
    isLoading: boolean;
    hasData: boolean;
}

const InputPanel: React.FC<InputPanelProps> = ({
    onFileLoad,
    controlColumns,
    setControlColumns,
    treatmentColumns,
    setTreatmentColumns,
    onAnalyze,
    isLoading,
    hasData
}) => {
    const [fileName, setFileName] = useState<string>('');
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setFileName(file.name);
            setError(null);
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const content = e.target?.result as string;
                    const parsedData = parseTSV(content);
                    onFileLoad(parsedData);
                } catch (err) {
                    const message = err instanceof Error ? err.message : 'Unknown error parsing file.';
                    setError(`Error parsing file: ${message}`);
                    setFileName('');
                }
            };
            reader.onerror = () => {
                setError('Failed to read the file.');
                setFileName('');
            };
            reader.readAsText(file);
        }
    }, [onFileLoad]);

    return (
        <div className="space-y-6">
            <div className="bg-gray-800 p-4 rounded-lg shadow-md space-y-4">
                <div>
                    <label className="block text-sm font-bold text-indigo-400 mb-2">1. Upload Normalized Counts (TSV)</label>
                    <label htmlFor="file-upload" className="w-full cursor-pointer bg-gray-700 hover:bg-gray-600 text-gray-300 font-bold py-2 px-4 rounded-lg transition duration-300 ease-in-out flex items-center justify-center text-sm">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                        {fileName || 'Select TSV File'}
                    </label>
                    <input id="file-upload" type="file" accept=".tsv,.txt" className="hidden" onChange={handleFileChange} />
                    {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
                </div>

                <div>
                    <label className="block text-sm font-bold text-indigo-400 mb-2">2. Define Groups</label>
                    <div className='space-y-3'>
                        <input
                            type="text"
                            value={controlColumns}
                            onChange={(e) => setControlColumns(e.target.value)}
                            placeholder="e.g., Control1, Control2"
                            className="w-full bg-gray-900 border border-gray-700 rounded-md p-2 text-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 text-sm"
                        />
                        <input
                            type="text"
                            value={treatmentColumns}
                            onChange={(e) => setTreatmentColumns(e.target.value)}
                            placeholder="e.g., Treatment1, Treatment2"
                            className="w-full bg-gray-900 border border-gray-700 rounded-md p-2 text-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 text-sm"
                        />
                    </div>
                </div>
            </div>

            <button
                onClick={onAnalyze}
                disabled={isLoading || !hasData || !controlColumns || !treatmentColumns}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out disabled:bg-indigo-800 disabled:cursor-not-allowed flex items-center justify-center shadow-lg"
            >
                {isLoading ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analyzing...
                    </>
                ) : "Run DGE Analysis"}
            </button>
        </div>
    );
};

export default InputPanel;
