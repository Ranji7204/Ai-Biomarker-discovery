import { GoogleGenAI } from "@google/genai";
import { GEMINI_MODEL } from '../constants';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchGeneInsight = async (geneName: string): Promise<string> => {
    const prompt = `
        Provide a concise but comprehensive summary for the gene: ${geneName}.
        Organize the information into the following sections:

        **1. Gene Summary:** A brief overview of the gene's primary function.
        **2. Role in Disease:** Describe its known associations with human diseases.
        **3. Biomarker Potential:** Analyze its potential as a clinical or research biomarker. Mention if it's typically upregulated or downregulated in specific conditions.

        Please provide a well-structured and informative response suitable for a researcher. Do not use markdown for the main title.
    `;

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Gemini API call failed:", error);
        throw new Error("Failed to fetch data from Gemini API.");
    }
};

export const fetchFunctionalEnrichment = async (geneNames: string[]): Promise<string> => {
    const prompt = `
        You are an expert bioinformatics analysis tool. Given a list of human gene names, perform a functional enrichment analysis.
        Identify the most significant Gene Ontology (GO) terms (Biological Process, Molecular Function, Cellular Component) and biological pathways (e.g., KEGG, Reactome) that are over-represented in this gene set.

        For each identified term or pathway, include:
        1. A descriptive name.
        2. The category (e.g., "GO Biological Process", "KEGG Pathway").
        3. A list of the input genes that are associated with it.

        Here is the list of genes:
        ${geneNames.join(', ')}

        Start with a concise **Summary** of the key findings. Then, structure the detailed results under the markdown headings '**Enriched GO Terms**' and '**Enriched Pathways**'.
    `;

     try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Gemini API enrichment call failed:", error);
        throw new Error("Failed to fetch enrichment data from Gemini API.");
    }
};
