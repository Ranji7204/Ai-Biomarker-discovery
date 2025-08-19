import React from 'react';
import type { GeneData } from '../types';

interface GeneListsProps {
    upregulated: GeneData[];
    downregulated: GeneData[];
    onGeneSelect: (gene: GeneData) => void;
    onEnrichment: (genes: GeneData[], title: string) => void;
    selectedGene: GeneData | null;
}

const GeneList: React.FC<{ 
    title: string; 
    genes: GeneData[]; 
    onGeneSelect: (gene: GeneData) => void; 
    onEnrichment: (genes: GeneData[], title: string) => void;
    selectedGeneName: string | null; 
    titleColor: string;
}> = ({ title, genes, onGeneSelect, onEnrichment, selectedGeneName, titleColor }) => (
    <div>
        <div className="flex justify-between items-center mb-2">
            <h3 className={`text-lg font-semibold ${titleColor}`}>{title} ({genes.length})</h3>
            <button 
                onClick={() => onEnrichment(genes, `Enrichment for ${title} Genes`)}
                disabled={genes.length === 0}
                className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-1 px-2 rounded-md transition duration-200 disabled:bg-gray-600 disabled:cursor-not-allowed">
                Analyze Enrichment
            </button>
        </div>
        <div className="h-40 overflow-y-auto pr-2 bg-gray-900 rounded-md p-2 border border-gray-700">
            {genes.length > 0 ? (
                <ul className="space-y-1">
                    {genes.map(gene => (
                        <li key={gene.name}>
                            <button
                                onClick={() => onGeneSelect(gene)}
                                className={`w-full text-left px-3 py-1 rounded-md transition-colors duration-200 text-sm ${
                                    selectedGeneName === gene.name 
                                    ? 'bg-indigo-600 text-white font-bold' 
                                    : 'hover:bg-gray-700 text-gray-300'
                                }`}
                            >
                                {gene.name}
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-gray-500 italic text-sm p-2">No significant genes found.</p>
            )}
        </div>
    </div>
);


const GeneLists: React.FC<GeneListsProps> = ({ upregulated, downregulated, onGeneSelect, onEnrichment, selectedGene }) => {
    return (
        <div>
            <h2 className="text-xl font-bold mb-4 text-indigo-400">Significant Genes</h2>
            <div className="space-y-4">
               <GeneList title="Upregulated" genes={upregulated} onGeneSelect={onGeneSelect} onEnrichment={onEnrichment} selectedGeneName={selectedGene?.name || null} titleColor="text-red-500" />
               <GeneList title="Downregulated" genes={downregulated} onGeneSelect={onGeneSelect} onEnrichment={onEnrichment} selectedGeneName={selectedGene?.name || null} titleColor="text-blue-500" />
            </div>
        </div>
    );
};

export default GeneLists;
