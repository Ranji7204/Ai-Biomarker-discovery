import type { RawData, GeneData, PCASample } from '../types';
import { FOLD_CHANGE_THRESHOLD, P_VALUE_THRESHOLD } from '../constants';

/**
 * Parses a TSV string into a structured RawData object.
 */
export const parseTSV = (tsvContent: string): RawData => {
    const lines = tsvContent.trim().split('\n');
    if (lines.length < 2) {
        throw new Error("TSV file must have a header row and at least one data row.");
    }
    const headers = lines[0].split('\t').map(h => h.trim());
    const geneColumn = headers[0];
    if (!geneColumn) {
        throw new Error("The first column in the header must be the gene identifier.");
    }
    const samples = headers.slice(1);
    if (samples.length === 0) {
        throw new Error("TSV file must contain at least one sample column.");
    }

    const matrix: RawData['matrix'] = {};

    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split('\t');
        const geneName = values[0].trim();
        if (!geneName) continue;

        matrix[geneName] = {};
        for (let j = 1; j < headers.length; j++) {
            const sampleName = headers[j];
            const value = parseFloat(values[j]);
            if (isNaN(value)) {
                throw new Error(`Invalid numerical value for gene "${geneName}" in sample "${sampleName}" at row ${i+1}.`);
            }
            matrix[geneName][sampleName] = value;
        }
    }

    return { headers, geneColumn, samples, matrix };
};

/**
 * Performs a simplified Differential Gene Expression (DGE) analysis.
 */
export const performDGE = (rawData: RawData, controlCols: string[], treatmentCols: string[]) => {
    const allGenes: GeneData[] = [];
    const pseudocount = 1; // To avoid log(0)

    for (const geneName in rawData.matrix) {
        const row = rawData.matrix[geneName];
        
        const controlValues = controlCols.map(col => row[col]).filter(v => v !== undefined) as number[];
        const treatmentValues = treatmentCols.map(col => row[col]).filter(v => v !== undefined) as number[];

        if (controlValues.length === 0 || treatmentValues.length === 0) {
             console.warn(`Skipping gene ${geneName}: missing data for specified control or treatment columns.`);
             continue;
        }

        const controlMean = controlValues.reduce((a, b) => a + b, 0) / controlValues.length;
        const treatmentMean = treatmentValues.reduce((a, b) => a + b, 0) / treatmentValues.length;
        
        const log2FoldChange = Math.log2((treatmentMean + pseudocount) / (controlMean + pseudocount));
        
        // Simulate a plausible p-value based on fold change for visualization purposes.
        // A higher fold change results in a lower (more significant) p-value.
        const pValue = Math.min(0.99, 2 * Math.exp(-0.5 * Math.pow(Math.abs(log2FoldChange), 2)));

        const averageExpression = (controlMean + treatmentMean) / 2;

        allGenes.push({ name: geneName, log2FoldChange, pValue, averageExpression });
    }

    const upregulated = allGenes.filter(g => g.log2FoldChange > FOLD_CHANGE_THRESHOLD && g.pValue < P_VALUE_THRESHOLD);
    const downregulated = allGenes.filter(g => g.log2FoldChange < -FOLD_CHANGE_THRESHOLD && g.pValue < P_VALUE_THRESHOLD);
    const unchanged = allGenes.filter(g => !upregulated.includes(g) && !downregulated.includes(g));
    
    // Sort by significance
    upregulated.sort((a,b) => a.pValue - b.pValue);
    downregulated.sort((a,b) => a.pValue - b.pValue);

    return { all: allGenes, upregulated, downregulated, unchanged };
};


/**
 * Generates 2D data for a PCA-like plot by picking the two most variable genes.
 */
export const generatePCAPlotData = (rawData: RawData, controlCols: string[], treatmentCols: string[]): PCASample[] => {
    const geneVariances = Object.keys(rawData.matrix).map(geneName => {
        const values = rawData.samples.map(sample => rawData.matrix[geneName][sample]);
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.map(v => (v - mean) ** 2).reduce((a, b) => a + b, 0) / values.length;
        return { geneName, variance };
    }).sort((a, b) => b.variance - a.variance);

    if (geneVariances.length < 2) {
        return []; // Not enough data to create a 2D plot
    }

    const pc1Gene = geneVariances[0].geneName;
    const pc2Gene = geneVariances[1].geneName;

    const pcaData: PCASample[] = [];
    
    controlCols.forEach(sampleName => {
        if (rawData.matrix[pc1Gene] && rawData.matrix[pc2Gene]) {
             pcaData.push({
                name: sampleName,
                pc1: rawData.matrix[pc1Gene][sampleName],
                pc2: rawData.matrix[pc2Gene][sampleName],
                group: 'Control'
            });
        }
    });

    treatmentCols.forEach(sampleName => {
         if (rawData.matrix[pc1Gene] && rawData.matrix[pc2Gene]) {
            pcaData.push({
                name: sampleName,
                pc1: rawData.matrix[pc1Gene][sampleName],
                pc2: rawData.matrix[pc2Gene][sampleName],
                group: 'Treatment'
            });
         }
    });

    return pcaData;
};
