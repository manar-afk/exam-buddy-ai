import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Tutor Agent: Explains concepts according to the student's level and language.
 * Handles English, Hindi, and Hinglish.
 */
export const tutorAgent = {
  explain: async (searchResult, selectedClass, subject, language, apiKey) => {
    console.log(`[Tutor Agent] Explaining topic for Class ${selectedClass}, Subject: ${subject}, Language: ${language}...`);

    if (searchResult.isDemo) {
      // Demo Mode
      const data = searchResult.data;
      console.log("[Tutor Agent] Returning localized mock explanation");
      return {
        title: data.title[language] || data.title["en"],
        explanation: data.explanation[language] || data.explanation["en"],
        examples: data.examples[language] || data.examples["en"] || [],
        takeaways: data.takeaways[language] || data.takeaways["en"] || [],
        resources: data.resources[language] || data.resources["en"] || []
      };
    }

    try {
      // API Mode
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: { responseMimeType: "application/json" }
      });

      const systemPrompt = `You are the Tutor Agent for Exam Buddy AI. 
Your goal is to explain the given topic to a student.
Adapt your explanation carefully based on the student's constraints:
- Class Level: Class ${selectedClass} (Use simpler language and concepts for lower classes, more detailed but clear for higher classes).
- Subject: ${subject}
- Preferred Language: ${language} (English, Hindi, or Hinglish).
  - If English: Use clean, simple, kid-friendly English.
  - If Hindi: Use natural, easy-to-read Hindi in Devanagari script.
  - If Hinglish: Use a mix of English terms and Hindi structure written in Latin script (e.g. "Photosynthesis leaves ke andar hota hai kyunki wahan chlorophyll hota hai. Sunlight leaves ko heat/energy deti hai..."). Keep it highly colloquial and natural for Indian school students.

You must structure your response strictly as JSON with this schema:
{
  "title": "Topic title in the selected language",
  "explanation": "Simplified, engaging explanation of the concept for this class level. Use short paragraphs. You can use markdown like **bolding** to highlight important terms.",
  "examples": [
    "A real-world example or analogy in the selected language. Make it relevant to rural or simple life (e.g., farming, sharing sweets, cycles) if possible.",
    "Another interesting example in the selected language"
  ],
  "takeaways": [
    "Takeaway 1 in the selected language",
    "Takeaway 2 in the selected language",
    "Takeaway 3 in the selected language"
  ]
}`;

      const prompt = `Explain the following topic:
Topic Name: "${searchResult.topic}"
Search Facts: ${searchResult.summary || "No search facts provided"}
Provide the simplified explanation, examples, and takeaways.`;

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: systemPrompt + "\n\n" + prompt }] }]
      });

      const text = result.response.text();
      const parsed = JSON.parse(text);

      return {
        title: parsed.title,
        explanation: parsed.explanation,
        examples: parsed.examples || [],
        takeaways: parsed.takeaways || [],
        resources: searchResult.sources || []
      };
    } catch (error) {
      console.error("[Tutor Agent] Error in tutor agent:", error);
      throw new Error("Tutor Agent failed to explain. Check your API key and connection.");
    }
  }
};
