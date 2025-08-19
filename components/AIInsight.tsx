import React from 'react';
import type { GeneData, AIInsight } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface AIInsightProps {
    selectedGene: GeneData | null;
    insight: AIInsight | null;
    isLoading: boolean;
    error: string | null;
}

const AIInsightComponent: React.FC<AIInsightProps> = ({ selectedGene, insight, isLoading, error }) => {
    
    const formatContent = (content: string) => {
        return content.split('**').map((part, index) => {
            if (index % 2 === 1) {
                return <strong key={index} className="text-indigo-400 block mt-3 mb-1">{part}</strong>;
            }
            return part;
        });
    };

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center h-full">
                    <LoadingSpinner />
                    <p className="mt-3 text-gray-400">Asking AI...</p>
                </div>
            );
        }
        if (error) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-center">
                    <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <p className="mt-3 text-red-400 font-semibold">An Error Occurred</p>
                    <p className="text-gray-400 text-sm mt-1">{error}</p>
                </div>
            );
        }
        if (insight) {
             return (
                <div className="prose prose-invert prose-sm text-gray-300 max-w-none">
                    <h3 className="text-lg font-bold text-yellow-400">{insight.title}</h3>
                    <div className="whitespace-pre-wrap">{formatContent(insight.content)}</div>
                </div>
            );
        }
        return (
            <div className="flex flex-col items-center justify-center h-full text-center">
                <svg className="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                <p className="mt-3 text-gray-400">Select a gene or analyze a group for AI-powered insights.</p>
            </div>
        );
    };

    return (
        <div>
            <h2 className="text-xl font-bold mb-4 text-indigo-400">AI Gene Insight</h2>
            <div className="h-96 bg-gray-900 rounded-md p-4 border border-gray-700 overflow-y-auto">
                {renderContent()}
            </div>
        </div>
    );
};

export default AIInsightComponent;
