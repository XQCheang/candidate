import { GoogleGenAI, Type } from "@google/genai";
import { WorkArrangement, EmploymentType, JobRole } from '../types';

const apiKey = process.env.API_KEY || '';

// Initialize Gemini client
const ai = new GoogleGenAI({ apiKey });

interface ParseInput {
  text?: string;
  file?: {
    data: string; // Base64 string
    mimeType: string;
  };
}

export const parseCandidate = async (input: ParseInput) => {
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  try {
    const parts: any[] = [];

    // If a file is provided, add it as inlineData
    if (input.file) {
      parts.push({
        inlineData: {
          data: input.file.data,
          mimeType: input.file.mimeType,
        },
      });
    }

    // specific prompt instructions
    const prompt = `Extract candidate information from the provided resume/text. 
      The content might contain a name, contact info, salary expectations, and job preferences.
      Infer the best fit for Work Arrangement (WFH/Remote vs Office), Employment Type (Part-time vs Full-time), and Roles (Admin, CS, etc).
      If the role is not strictly Admin, Customer Service, Data Entry, or Sales, select 'Other' and put the specific job title in 'otherRoleDetails'.
      If there is a URL or link mentioned that seems to be a job posting or portfolio, extract it as 'suitableJobLink'.
      
      Additional Context/Notes:
      "${input.text || ''}"`;

    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Full name of the candidate" },
            contact: { type: Type.STRING, description: "Email or phone number" },
            expectedSalary: { type: Type.STRING, description: "Expected salary range or amount, e.g. '$20/hr' or '$50k'" },
            workArrangement: { 
              type: Type.STRING, 
              enum: [WorkArrangement.REMOTE, WorkArrangement.ONSITE, WorkArrangement.HYBRID],
              description: "Preferred work location style"
            },
            employmentType: { 
              type: Type.STRING, 
              enum: [EmploymentType.FULL_TIME, EmploymentType.PART_TIME, EmploymentType.CONTRACT, EmploymentType.CASUAL],
              description: "Preferred employment contract type"
            },
            preferredRoles: {
              type: Type.ARRAY,
              items: { type: Type.STRING, enum: [JobRole.ADMIN, JobRole.CUSTOMER_SERVICE, JobRole.DATA_ENTRY, JobRole.SALES, JobRole.OTHER] },
              description: "List of suitable job roles"
            },
            otherRoleDetails: { type: Type.STRING, description: "If 'Other' is selected in preferredRoles, specify the role here (e.g. Graphic Designer)" },
            suitableJobLink: { type: Type.STRING, description: "URL to a job posting suitable for this candidate if present." },
            summary: { type: Type.STRING, description: "A brief 1 sentence summary of the candidate's skills" }
          },
          required: ["name", "contact", "workArrangement", "employmentType", "preferredRoles"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");

    return JSON.parse(resultText);

  } catch (error) {
    console.error("Error parsing candidate with Gemini:", error);
    throw error;
  }
};