
import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-800/30 w-full mt-8">
            <div className="container mx-auto py-4 px-4 sm:px-6 lg:px-8 text-center text-gray-500 text-sm">
                <p>&copy; {new Date().getFullYear()} AI Biomarker Discovery Assistant. All rights reserved.</p>
                <p>Powered by React, Tailwind CSS, and Google Gemini.</p>
            </div>
        </footer>
    );
};

export default Footer;
