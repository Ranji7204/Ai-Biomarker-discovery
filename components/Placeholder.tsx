import React from 'react';

const Placeholder: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center h-full bg-gray-800 rounded-lg p-8 text-center shadow-lg">
            <svg className="w-20 h-20 text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
            </svg>
            <h2 className="text-2xl font-bold text-indigo-400">Analysis Results Will Appear Here</h2>
            <p className="text-gray-400 mt-2 max-w-md">
                Upload your normalized counts file, define your control and treatment groups, then click 'Run DGE Analysis' to begin discovery.
            </p>
        </div>
    );
};

export default Placeholder;
