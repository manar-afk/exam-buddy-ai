import { mockTopics } from '../mockData';
import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Search Agent: Gathers background knowledge for the topic.
 * In Demo Mode, it resolves immediately if the topic is preloaded.
 * In API Mode, it asks Gemini to return grounding info or summaries.
 */
export const searchAgent = {
  search: async (topic, selectedClass, subject, language, apiKey) => {
    console.log(`[Search Agent] Searching for topic: "${topic}"...`);
    const normalizedTopic = topic.toLowerCase().trim();

    // Check if the topic exists in mock data
    const isMock = Object.keys(mockTopics).find(k => 
      normalizedTopic.includes(k) || k.includes(normalizedTopic)
    );

    if (!apiKey || isMock) {
      // Demo Mode or exact match
      const key = isMock || "photosynthesis"; // Fallback to photosynthesis
      console.log(`[Search Agent] Returning cached mock data for: ${key}`);
      const data = mockTopics[key];
      return {
        isDemo: true,
        topic: key,
        data: data,
        query: topic
      };
    }

    try {
      // API Mode
      console.log("[Search Agent] Querying Gemini for search grounding...");
      const genAI = new GoogleGenerativeAI(apiKey);
      
      // We will use gemini-1.5-flash which is fast and supports tools
      // Note: We use search grounding tool if possible, or request web references in prompt
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: { responseMimeType: "application/json" }
      });

      const systemPrompt = `You are the Search Agent for Exam Buddy AI. 
Your goal is to search and retrieve trusted educational facts about the topic: "${topic}".
Generate educational search references from reliable sources like NCERT, Khan Academy, Britannica, or Wikipedia.
You must return your output strictly in JSON format matching this schema:
{
  "summary": "Detailed facts and core search findings about the topic",
  "sources": [
    {"title": "Source Title (e.g. NCERT Science)", "url": "https://ncert.nic.in"},
    {"title": "Source Title (e.g. Khan Academy)", "url": "https://khanacademy.org"}
  ]
}`;

      const prompt = `Topic: ${topic}
Class Level: Class ${selectedClass}
Subject: ${subject}
Language: ${language}
Search and provide reliable educational details and references.`;

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: systemPrompt + "\n\n" + prompt }] }]
      });

      const text = result.response.text();
      const parsed = JSON.parse(text);

      return {
        isDemo: false,
        topic: topic,
        summary: parsed.summary,
        sources: parsed.sources || [],
        query: topic
      };
    } catch (error) {
      console.error("[Search Agent] Error in search agent:", error);
      throw new Error("Failed to search. Please check your API key or network connection.");
    }
  }
};
