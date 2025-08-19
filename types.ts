export interface GeneData {
    name: string;
    log2FoldChange: number;
    pValue: number;
    averageExpression: number;
}

export interface PCASample {
    name: string;
    pc1: number;
    pc2: number;
    group: 'Control' | 'Treatment';
}

export interface RawData {
    headers: string[]; // All column headers, including gene name column
    geneColumn: string; // The header for the gene names column
    samples: string[]; // Just the sample column headers
    matrix: Record<string, Record<string, number>>; // { geneName: { sampleName: value, ... } }
}

export interface AnalysisResult {
    all: GeneData[];
    upregulated: GeneData[];
    downregulated: GeneData[];
    unchanged: GeneData[];
    pcaData: PCASample[];
    rawData: RawData; // For Heatmap
}

export interface AIInsight {
    type: 'gene' | 'enrichment';
    title: string;
    content: string;
}
