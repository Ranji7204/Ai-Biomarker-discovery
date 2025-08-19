import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { PCASample } from '../types';

interface PCAPlotProps {
    data: PCASample[];
}

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-gray-900 border border-gray-700 p-3 rounded-md shadow-lg">
                <p className="font-bold" style={{color: data.group === 'Control' ? '#3b82f6' : '#ef4444' }}>{data.name}</p>
                <p className="text-sm text-gray-300">{`PC1: ${data.pc1.toFixed(2)}`}</p>
                <p className="text-sm text-gray-300">{`PC2: ${data.pc2.toFixed(2)}`}</p>
            </div>
        );
    }
    return null;
};

const PCAPlot: React.FC<PCAPlotProps> = ({ data }) => {
    const controlData = data.filter(d => d.group === 'Control');
    const treatmentData = data.filter(d => d.group === 'Treatment');

    return (
        <div style={{ width: '100%', height: 400 }}>
            <ResponsiveContainer>
                <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                    <XAxis 
                        dataKey="pc1" 
                        type="number" 
                        name="Principal Component 1" 
                        label={{ value: 'PC1', position: 'insideBottom', offset: -10, fill: '#9ca3af' }} 
                        domain={['auto', 'auto']}
                        stroke="#9ca3af"
                    />
                    <YAxis 
                        dataKey="pc2" 
                        type="number" 
                        name="Principal Component 2" 
                        label={{ value: 'PC2', angle: -90, position: 'insideLeft', fill: '#9ca3af' }}
                        stroke="#9ca3af"
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                    <Legend />
                    <Scatter name="Control" data={controlData} fill="#3b82f6" shape="circle" />
                    <Scatter name="Treatment" data={treatmentData} fill="#ef4444" shape="triangle" />
                </ScatterChart>
            </ResponsiveContainer>
        </div>
    );
};

export default PCAPlot;
