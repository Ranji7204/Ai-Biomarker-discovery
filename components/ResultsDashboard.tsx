import React, { useState } from 'react';
import type { AnalysisResult, GeneData, AIInsight } from '../types';
import VolcanoPlot from './VolcanoPlot';
import MAPlot from './MAPlot';
import PCAPlot from './PCAPlot';
import Heatmap from './Heatmap';
import GeneLists from './GeneLists';
import AIInsightComponent from './AIInsight';
import Placeholder from './Placeholder';
import LoadingSpinner from './LoadingSpinner';

interface ResultsDashboardProps {
    analysisResult: AnalysisResult | null;
    isLoadingAnalysis: boolean;
    analysisError: string | null;
    selectedGene: GeneData | null;
    onGeneSelect: (gene: GeneData) => void;
    onEnrichment: (genes: GeneData[], title: string) => void;
    isLoadingInsight: boolean;
    aiInsight: AIInsight | null;
    apiError: string | null;
}

const TabButton: React.FC<{ title: string; isActive: boolean; onClick: () => void }> = ({ title, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 -mb-px text-sm font-medium transition-colors duration-200 ease-in-out border-b-2 ${
            isActive
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-gray-500 hover:text-gray-300 hover:border-gray-500'
        }`}
        aria-selected={isActive}
        role="tab"
    >
        {title}
    </button>
);

const ResultsDashboard: React.FC<ResultsDashboardProps> = (props) => {
    const { analysisResult, isLoadingAnalysis, analysisError, selectedGene, onGeneSelect, onEnrichment, isLoadingInsight, aiInsight, apiError } = props;
    const [activePlot, setActivePlot] = useState<'volcano' | 'ma' | 'pca' | 'heatmap'>('volcano');

    if (isLoadingAnalysis) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-gray-800 rounded-lg p-8">
                <LoadingSpinner />
                <p className="text-xl mt-4 font-semibold text-indigo-400">Performing differential analysis...</p>
                <p className="text-gray-400 mt-2">Calculating fold changes and p-values from your data.</p>
            </div>
        );
    }
    
    if (analysisError) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-gray-800 rounded-lg p-8 text-center">
                 <svg className="w-16 h-16 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <h2 className="text-2xl font-bold text-red-400 mt-4">Analysis Failed</h2>
                <p className="text-gray-400 mt-2 max-w-md">{analysisError}</p>
            </div>
        );
    }

    if (!analysisResult) {
        return <Placeholder />;
    }

    return (
        <div className="space-y-6">
            <div className="bg-gray-800 p-4 sm:p-6 rounded-lg shadow-lg">
                <div className="flex border-b border-gray-700 mb-4 overflow-x-auto">
                    <TabButton title="Volcano Plot" isActive={activePlot === 'volcano'} onClick={() => setActivePlot('volcano')} />
                    <TabButton title="MA Plot" isActive={activePlot === 'ma'} onClick={() => setActivePlot('ma')} />
                    <TabButton title="PCA Plot" isActive={activePlot === 'pca'} onClick={() => setActivePlot('pca')} />
                    <TabButton title="Heatmap" isActive={activePlot === 'heatmap'} onClick={() => setActivePlot('heatmap')} />
                </div>
                 
                <div className={activePlot === 'volcano' ? 'block' : 'hidden'}>
                    <h2 className="text-2xl font-bold mb-4 text-indigo-400">Volcano Plot</h2>
                    <p className="text-sm text-gray-400 mb-4">Visualizing statistical significance (P-value) versus magnitude of change (Fold Change).</p>
                    <VolcanoPlot data={analysisResult.all} onGeneSelect={onGeneSelect} selectedGene={selectedGene}/>
                </div>
                 <div className={activePlot === 'ma' ? 'block' : 'hidden'}>
                    <h2 className="text-2xl font-bold mb-4 text-indigo-400">MA Plot</h2>
                    <p className="text-sm text-gray-400 mb-4">Visualizing log-fold change against the average expression level of genes.</p>
                    <MAPlot data={analysisResult.all} onGeneSelect={onGeneSelect} selectedGene={selectedGene}/>
                </div>
                <div className={activePlot === 'pca' ? 'block' : 'hidden'}>
                    <h2 className="text-2xl font-bold mb-4 text-indigo-400">PCA Plot</h2>
                    <p className="text-sm text-gray-400 mb-4">Principal Component Analysis (PCA) plot showing the clustering of samples based on overall gene expression profiles.</p>
                    <PCAPlot data={analysisResult.pcaData} />
                </div>
                 <div className={activePlot === 'heatmap' ? 'block' : 'hidden'}>
                    <h2 className="text-2xl font-bold mb-4 text-indigo-400">Heatmap</h2>
                    <p className="text-sm text-gray-400 mb-4">Expression levels of the top 50 most significant genes across all samples. Values are Z-score normalized per gene.</p>
                    <Heatmap result={analysisResult} />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="bg-gray-800 p-4 sm:p-6 rounded-lg shadow-lg">
                    <GeneLists 
                        upregulated={analysisResult.upregulated}
                        downregulated={analysisResult.downregulated}
                        onGeneSelect={onGeneSelect}
                        onEnrichment={onEnrichment}
                        selectedGene={selectedGene}
                    />
                 </div>
                 <div className="bg-gray-800 p-4 sm:p-6 rounded-lg shadow-lg">
                    <AIInsightComponent
                        selectedGene={selectedGene}
                        insight={aiInsight}
                        isLoading={isLoadingInsight}
                        error={apiError}
                    />
                </div>
            </div>
        </div>
    );
};

export default ResultsDashboard;
