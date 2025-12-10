import { GoogleGenAI, Schema, Type } from "@google/genai";
import { UploadedFile, GeneratedProposal } from "../types";

// Helper to convert File to Base64
const fileToPart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const generateProposal = async (
  sourceFiles: UploadedFile[],
  targetFiles: UploadedFile[]
): Promise<GeneratedProposal> => {
  
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is set.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // 1. Prepare inputs
  const sourceParts = await Promise.all(sourceFiles.map(f => fileToPart(f.file)));
  const targetParts = await Promise.all(targetFiles.map(f => fileToPart(f.file)));

  // 2. Define the schema for the output
  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: "The adapted title of the project."
      },
      analysisSummary: {
        type: Type.STRING,
        description: "Brief summary of adaptation strategy."
      },
      pagesHtml: {
        type: Type.ARRAY,
        description: "An array of HTML strings. Each string represents the content of one A4 page of the filled-out application form. Mimic the visual structure (tables, headers) of the TARGET documents exactly using HTML <table>, <div>, <h3>, etc.",
        items: {
          type: Type.STRING
        }
      }
    },
    required: ["title", "analysisSummary", "pagesHtml"]
  };

  // 3. Construct the prompt
  const promptText = `
    You are an expert grant writer and administrative assistant. 
    
    YOUR GOAL: 
    Create a filled-out application form in HTML format that VISUALLY RESEMBLES the 'Target' application form provided in the images, but filled with content derived from the 'Source' artist portfolio.

    STEPS:
    1. **Analyze Source (Artist)**: Understand the artist's style, previous works (e.g. 'Apocalypse IV'), and themes (AI, myth, monuments).
    2. **Analyze Target (Form & Residency)**: 
       - Identify the visual structure of the application form (tables, grids, input lines, headers).
       - Identify the questions and required fields.
       - Identify the residency theme (e.g., military village, history, memory).
    3. **Rewriting & Filling**: 
       - Rewrite the artist's proposal to fit the new residency theme perfectly.
       - Fill in the 'Target' form fields with this new content.
    4. **HTML Generation**:
       - Generate HTML strings for the application pages.
       - **CRITICAL**: Use HTML <table>, <tr>, <td> with borders to RECREATE the exact layout of the forms seen in the 'Target' images.
       - If there is a "Basic Information" table, recreate it as an HTML table.
       - If there is a "Project Description" box, recreate it.
       - Do NOT output a simple list of questions. Output the **visual form** itself populated with answers.
       - Use inline styles or Tailwind classes to make it look professional (e.g., width: 100%, border: 1px solid black, border-collapse: collapse).
       - Translate everything to Traditional Chinese (繁體中文) as appropriate for Taiwan residencies.
       - **TEXT COLOR RULE**: Ensure ALL text is BLACK (#000000). Do NOT use white or light text colors under any circumstances.

    OUTPUT:
    Return a JSON object with 'pagesHtml' (array of HTML strings, one for each page of the form).
  `;

  // 4. Call Gemini
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      { role: 'user', parts: [{ text: "SOURCE DOCUMENTS (Artist Portfolio):" }, ...sourceParts] },
      { role: 'user', parts: [{ text: "TARGET DOCUMENTS (Application Form Images):" }, ...targetParts] },
      { role: 'user', parts: [{ text: promptText }] }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: responseSchema,
    }
  });

  if (!response.text) {
    throw new Error("No response generated from Gemini.");
  }

  try {
    const data = JSON.parse(response.text) as GeneratedProposal;
    return data;
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to parse the generated proposal.");
  }
};