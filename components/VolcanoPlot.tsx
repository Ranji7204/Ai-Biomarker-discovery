import React from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { GeneData } from '../types';
import { FOLD_CHANGE_THRESHOLD, P_VALUE_THRESHOLD } from '../constants';

interface VolcanoPlotProps {
    data: GeneData[];
    onGeneSelect: (gene: GeneData) => void;
    selectedGene: GeneData | null;
}

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-gray-900 border border-gray-700 p-3 rounded-md shadow-lg">
                <p className="font-bold text-indigo-400">{`Gene: ${data.name}`}</p>
                <p className="text-sm text-gray-300">{`Log2 Fold Change: ${data.log2FoldChange.toFixed(2)}`}</p>
                <p className="text-sm text-gray-300">{`P-value: ${data.pValue.toExponential(2)}`}</p>
            </div>
        );
    }
    return null;
};


const VolcanoPlot: React.FC<VolcanoPlotProps> = ({ data, onGeneSelect, selectedGene }) => {
    
    const transformedData = data.map(d => ({
        ...d,
        negLog10PValue: -Math.log10(d.pValue)
    }));

    const getFillColor = (gene: GeneData) => {
        if(selectedGene && gene.name === selectedGene.name) {
            return '#facc15'; // Yellow for selected
        }
        if (gene.pValue < P_VALUE_THRESHOLD && gene.log2FoldChange > FOLD_CHANGE_THRESHOLD) {
            return '#ef4444'; // Red for upregulated
        }
        if (gene.pValue < P_VALUE_THRESHOLD && gene.log2FoldChange < -FOLD_CHANGE_THRESHOLD) {
            return '#3b82f6'; // Blue for downregulated
        }
        return '#6b7280'; // Gray for unchanged
    };

    return (
        <div style={{ width: '100%', height: 400 }}>
            <ResponsiveContainer>
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
                    <XAxis 
                        dataKey="log2FoldChange" 
                        type="number" 
                        name="Log2 Fold Change" 
                        label={{ value: 'Log2 Fold Change', position: 'insideBottom', offset: -10, fill:'#9ca3af' }} 
                        domain={['auto', 'auto']}
                        stroke="#9ca3af"
                    />
                    <YAxis 
                        dataKey="negLog10PValue" 
                        type="number" 
                        name="-Log10 P-value" 
                        label={{ value: '-Log10 P-value', angle: -90, position: 'insideLeft', fill:'#9ca3af' }}
                        stroke="#9ca3af"
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                     <Scatter name="Genes" data={transformedData} onClick={(e) => onGeneSelect(e)}>
                        {transformedData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getFillColor(entry)} />
                        ))}
                    </Scatter>
                </ScatterChart>
            </ResponsiveContainer>
        </div>
    );
};

export default VolcanoPlot;
