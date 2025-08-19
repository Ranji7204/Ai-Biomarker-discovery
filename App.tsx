import React, { useState, useCallback } from 'react';
import type { AnalysisResult, GeneData, AIInsight, RawData } from './types';
import { performDGE, generatePCAPlotData } from './utils/analysis';
import { fetchGeneInsight, fetchFunctionalEnrichment } from './services/geminiService';
import InputPanel from './components/InputPanel';
import ResultsDashboard from './components/ResultsDashboard';
import Header from './components/Header';
import Footer from './components/Footer';

const App: React.FC = () => {
    const [rawData, setRawData] = useState<RawData | null>(null);
    const [controlColumns, setControlColumns] = useState<string>('Control1, Control2, Control3');
    const [treatmentColumns, setTreatmentColumns] = useState<string>('Treatment1, Treatment2, Treatment3');
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [isLoadingAnalysis, setIsLoadingAnalysis] = useState<boolean>(false);
    const [analysisError, setAnalysisError] = useState<string | null>(null);

    const [selectedGene, setSelectedGene] = useState<GeneData | null>(null);
    const [aiInsight, setAiInsight] = useState<AIInsight | null>(null);
    const [isLoadingInsight, setIsLoadingInsight] = useState<boolean>(false);
    const [apiError, setApiError] = useState<string | null>(null);

    const handleAnalyze = useCallback(() => {
        if (!rawData) {
            setAnalysisError("Please upload a data file before running the analysis.");
            return;
        }
        setIsLoadingAnalysis(true);
        setAnalysisResult(null);
        setSelectedGene(null);
        setAiInsight(null);
        setApiError(null);
        setAnalysisError(null);

        setTimeout(() => {
            try {
                const controlNames = controlColumns.split(',').map(s => s.trim()).filter(Boolean);
                const treatmentNames = treatmentColumns.split(',').map(s => s.trim()).filter(Boolean);

                if (controlNames.length === 0 || treatmentNames.length === 0) {
                    throw new Error("Control and Treatment group column names must be specified.");
                }
                
                const dgeResults = performDGE(rawData, controlNames, treatmentNames);
                const pcaData = generatePCAPlotData(rawData, controlNames, treatmentNames);

                setAnalysisResult({ ...dgeResults, pcaData, rawData });
                setIsLoadingAnalysis(false);
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during analysis.";
                console.error("Analysis Error:", errorMessage);
                setAnalysisError(errorMessage);
                setIsLoadingAnalysis(false);
            }
        }, 500);
    }, [rawData, controlColumns, treatmentColumns]);

    const handleGeneSelect = useCallback(async (gene: GeneData) => {
        setSelectedGene(gene);
        setIsLoadingInsight(true);
        setAiInsight(null);
        setApiError(null);
        try {
            const insightText = await fetchGeneInsight(gene.name);
            setAiInsight({ type: 'gene', title: gene.name, content: insightText });
        } catch (error) {
            console.error("Error fetching gene insight:", error);
            setApiError("Failed to retrieve insights from the AI. Please check your API key.");
        } finally {
            setIsLoadingInsight(false);
        }
    }, []);

    const handleEnrichment = useCallback(async (genes: GeneData[], title: string) => {
        setSelectedGene(null);
        setIsLoadingInsight(true);
        setAiInsight(null);
        setApiError(null);
        try {
            const geneNames = genes.map(g => g.name);
            const enrichmentText = await fetchFunctionalEnrichment(geneNames);
            setAiInsight({ type: 'enrichment', title, content: enrichmentText });
        } catch (error) {
            console.error("Error fetching enrichment data:", error);
            setApiError("Failed to retrieve enrichment analysis from the AI. Please check your API key.");
        } finally {
            setIsLoadingInsight(false);
        }
    }, []);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col font-sans">
            <Header />
            <main className="flex-grow container mx-auto p-4 md:p-6 lg:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-3 space-y-4">
                        <InputPanel
                            onFileLoad={setRawData}
                            controlColumns={controlColumns}
                            setControlColumns={setControlColumns}
                            treatmentColumns={treatmentColumns}
                            setTreatmentColumns={setTreatmentColumns}
                            onAnalyze={handleAnalyze}
                            isLoading={isLoadingAnalysis}
                            hasData={!!rawData}
                        />
                    </div>
                    <div className="lg:col-span-9">
                        <ResultsDashboard
                            analysisResult={analysisResult}
                            isLoadingAnalysis={isLoadingAnalysis}
                            analysisError={analysisError}
                            selectedGene={selectedGene}
                            onGeneSelect={handleGeneSelect}
                            onEnrichment={handleEnrichment}
                            isLoadingInsight={isLoadingInsight}
                            aiInsight={aiInsight}
                            apiError={apiError}
                        />
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default App;
