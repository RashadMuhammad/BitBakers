import { GoogleGenAI, Type } from "@google/genai";
import { Expense, ExpenseCategory } from '../types';
import { CATEGORIES } from '../constants';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function suggestCategory(description: string): Promise<string> {
  const model = 'gemini-2.5-flash';
  const prompt = `Based on the expense description "${description}", what is the best category? Choose one from this list: ${CATEGORIES.join(', ')}. Respond with only the category name.`;
  
  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt
    });
    return response.text.trim();
  } catch(error) {
    console.error("Error suggesting category:", error);
    return 'Other';
  }
}

export async function getSpendingInsights(expenses: Expense[]): Promise<{title: string, finding: string, suggestion: string}[]> {
  const model = 'gemini-2.5-flash';
  const prompt = `Analyze the following expense data and provide 2-3 key insights. For each insight, provide a title, a short finding, and a practical suggestion.
  
  Data:
  ${JSON.stringify(expenses.slice(0, 50))} 
  
  Focus on spending habits, category distribution, and potential savings.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              finding: { type: Type.STRING },
              suggestion: { type: Type.STRING }
            },
            required: ['title', 'finding', 'suggestion']
          }
        }
      }
    });
    
    return JSON.parse(response.text);
  } catch(error) {
    console.error("Error getting spending insights:", error);
    throw new Error("Could not fetch insights from Gemini API.");
  }
}

export async function analyzeReceipt(base64Image: string, mimeType: string): Promise<Partial<Expense>> {
    const model = 'gemini-2.5-flash';
    const prompt = `Analyze this receipt image. Extract the merchant name (or a short description of the purchase), the total amount, and the date of the transaction. The date should be in YYYY-MM-DD format.`;

    try {
        const imagePart = {
            inlineData: {
                data: base64Image,
                mimeType: mimeType
            }
        };

        const textPart = { text: prompt };

        const response = await ai.models.generateContent({
            model: model,
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        description: { type: Type.STRING, description: "Merchant name or short description" },
                        amount: { type: Type.NUMBER, description: "Total amount" },
                        date: { type: Type.STRING, description: "Date in YYYY-MM-DD format" }
                    },
                    required: ['description', 'amount', 'date']
                }
            }
        });
        
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Error analyzing receipt:", error);
        throw new Error("Could not analyze receipt with Gemini API.");
    }
}

export async function parseTransactions(text: string): Promise<Partial<Expense>[]> {
  const model = 'gemini-2.5-flash';
  const prompt = `Parse the following block of text, which contains financial transactions. Extract each transaction into a structured JSON object. For each transaction, identify a description, the total amount, the date (in YYYY-MM-DD format), and suggest a suitable category from this list: ${CATEGORIES.join(', ')}.

Text to parse:
---
${text}
---
`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              amount: { type: Type.NUMBER },
              date: { type: Type.STRING, description: "Date in YYYY-MM-DD format" },
              category: { type: Type.STRING, enum: CATEGORIES }
            },
            required: ['description', 'amount', 'date', 'category']
          }
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error parsing transactions:", error);
    throw new Error("Could not parse transactions with Gemini API.");
  }
}