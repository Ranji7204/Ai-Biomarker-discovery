import React from 'react';
import type { AnalysisResult } from '../types';

interface HeatmapProps {
    result: AnalysisResult;
}

// Helper to calculate Z-score for an array of numbers
const calculateZScores = (arr: number[]): number[] => {
    const mean = arr.reduce((acc, val) => acc + val, 0) / arr.length;
    const stdDev = Math.sqrt(arr.map(val => (val - mean) ** 2).reduce((acc, val) => acc + val, 0) / arr.length);
    if (stdDev === 0) return arr.map(() => 0); // Avoid division by zero
    return arr.map(val => (val - mean) / stdDev);
};

// Helper to get a color from a value in a blue-white-red scale
const getColor = (value: number) => {
    // Clamp value between -2 and 2 for better color mapping
    const clampedValue = Math.max(-2, Math.min(2, value));
    if (clampedValue < 0) {
        // Blue scale for negative values
        const intensity = 255 - Math.round(Math.abs(clampedValue / 2) * 200);
        return `rgb(${intensity}, ${intensity}, 255)`;
    } else {
        // Red scale for positive values
        const intensity = 255 - Math.round((clampedValue / 2) * 200);
        return `rgb(255, ${intensity}, ${intensity})`;
    }
};

const Heatmap: React.FC<HeatmapProps> = ({ result }) => {
    // Get top 50 significant genes (up or down)
    const significantGenes = [...result.upregulated, ...result.downregulated]
        .sort((a, b) => a.pValue - b.pValue)
        .slice(0, 50);

    const { samples, matrix } = result.rawData;

    return (
        <div className="overflow-x-auto overflow-y-auto" style={{ maxHeight: '400px' }}>
            <div className="inline-block min-w-full">
                <table className="min-w-full text-xs border-separate" style={{ borderSpacing: '1px 1px' }}>
                    <thead className="bg-gray-800">
                        <tr>
                            <th className="sticky top-0 bg-gray-800 p-1 text-left font-semibold text-gray-300">Gene</th>
                            {samples.map(sample => (
                                <th key={sample} className="sticky top-0 bg-gray-800 p-1 font-semibold text-gray-300 text-center">{sample}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {significantGenes.map(gene => {
                            const rowData = samples.map(sample => matrix[gene.name]?.[sample] ?? 0);
                            const zScores = calculateZScores(rowData);
                            return (
                                <tr key={gene.name} className="bg-gray-900">
                                    <td className="p-1 font-mono text-indigo-300 whitespace-nowrap">{gene.name}</td>
                                    {zScores.map((score, index) => (
                                        <td
                                            key={samples[index]}
                                            className="text-center"
                                            style={{ backgroundColor: getColor(score) }}
                                            title={`Sample: ${samples[index]}\nGene: ${gene.name}\nZ-Score: ${score.toFixed(2)}\nOriginal Value: ${rowData[index]}`}
                                        >
                                           &nbsp;
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Heatmap;
