import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Quiz Agent: Generates MCQs and short-answer questions.
 * Also evaluates short-answer responses.
 */
export const quizAgent = {
  /**
   * Generates a quiz (2 MCQs, 1 short-answer) for the given topic.
   */
  generateQuiz: async (topic, explanation, selectedClass, subject, language, apiKey, rawMockData = null) => {
    console.log(`[Quiz Agent] Generating quiz for topic: "${topic}"...`);

    if (rawMockData) {
      // Demo Mode: Extract quiz from preloaded mock data
      console.log("[Quiz Agent] Extracting preloaded quiz for Demo Mode");
      return rawMockData.quiz.map(q => ({
        id: q.id,
        type: q.type,
        question: q.question[language] || q.question["en"],
        options: q.type === "mcq" ? (q.options[language] || q.options["en"]) : null,
        answerIndex: q.answerIndex,
        explanation: q.explanation[language] || q.explanation["en"],
        keywords: q.keywords ? (q.keywords[language] || q.keywords["en"]) : null
      }));
    }

    try {
      // API Mode
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: { responseMimeType: "application/json" }
      });

      const systemPrompt = `You are the Quiz Agent for Exam Buddy AI.
Your job is to generate a quiz containing exactly 3 questions:
- Question 1: Multiple Choice Question (MCQ) - Medium difficulty for Class ${selectedClass}.
- Question 2: Multiple Choice Question (MCQ) - Concept-checking difficulty for Class ${selectedClass}.
- Question 3: Short Answer Question - Open-ended question where the student writes a brief sentence explaining a concept.

Ensure the questions are tailored to:
- Class: ${selectedClass}
- Subject: ${subject}
- Preferred Language: ${language} (English, Hindi, or Hinglish).
  - If Hinglish: Write questions and options using English terms and Hindi structure in Latin script.

You must return your output strictly in JSON format matching this schema:
[
  {
    "id": 1,
    "type": "mcq",
    "question": "Question text in selected language?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answerIndex": 0,
    "explanation": "Brief explanation of why the correct answer is correct in the selected language"
  },
  {
    "id": 2,
    "type": "mcq",
    "question": "Question text in selected language?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answerIndex": 2,
    "explanation": "Brief explanation of why the correct answer is correct in the selected language"
  },
  {
    "id": 3,
    "type": "short",
    "question": "Short-answer question text in selected language?",
    "keywords": ["keyword1", "keyword2", "keyword3"],
    "explanation": "Model answer explanation in the selected language"
  }
]`;

      const prompt = `Topic: "${topic}"
Explanation Provided to Student:
${explanation}
Generate the 3-question quiz based on the explanation.`;

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: systemPrompt + "\n\n" + prompt }] }]
      });

      const text = result.response.text();
      return JSON.parse(text);
    } catch (error) {
      console.error("[Quiz Agent] Error generating quiz:", error);
      throw new Error("Quiz Agent failed to generate quiz questions.");
    }
  },

  /**
   * Grades a short-answer response.
   */
  gradeShortAnswer: async (question, studentAnswer, modelExplanation, keywords, language, apiKey) => {
    console.log(`[Quiz Agent] Grading short answer: "${studentAnswer}"...`);

    const cleanAnswer = studentAnswer.toLowerCase().trim();

    if (!apiKey) {
      // Demo Mode: Local Keyword-based grading
      console.log("[Quiz Agent] Local keyword-based grading");
      if (!cleanAnswer) {
        return {
          status: "incorrect",
          feedback: language === "hi" ? "कृपया कुछ लिखें।" : (language === "hinglish" ? "Please kuch likhein." : "Please write something."),
          score: 0
        };
      }

      // Check if at least one keyword is present
      const matchedKeywords = keywords ? keywords.filter(kw => cleanAnswer.includes(kw.toLowerCase())) : [];
      const scoreRatio = keywords && keywords.length > 0 ? (matchedKeywords.length / keywords.length) : 0.5;

      let status = "incorrect";
      let feedback = "";

      if (scoreRatio >= 0.5 || matchedKeywords.length >= 1) {
        status = "correct";
        if (language === "hi") {
          feedback = "बहुत बढ़िया! आपका उत्तर सही है। आपने मुख्य बातें समझ ली हैं।";
        } else if (language === "hinglish") {
          feedback = "Bahut badhiya! Aapka answer correct hai. Aapne main concepts samajh liye hain.";
        } else {
          feedback = "Excellent! Your answer is correct. You have understood the core concept.";
        }
      } else if (cleanAnswer.length > 10) {
        status = "partial";
        if (language === "hi") {
          feedback = "अच्छा प्रयास! आपका उत्तर आंशिक रूप से सही है, लेकिन कुछ मुख्य बिंदु छूट गए हैं।";
        } else if (language === "hinglish") {
          feedback = "Good attempt! Aapka answer partially correct hai, but kuch points miss ho gaye.";
        } else {
          feedback = "Good attempt! Your answer is partially correct, but misses some key details.";
        }
      } else {
        status = "incorrect";
        if (language === "hi") {
          feedback = "कोशिश अच्छी थी, लेकिन यह सही उत्तर नहीं है। नीचे दिया गया स्पष्टीकरण देखें।";
        } else if (language === "hinglish") {
          feedback = "Koshish acchi thi, but ye correct answer nahi hai. Please niche diya explanation padhein.";
        } else {
          feedback = "Nice try, but that is not correct. Please review the correct explanation below.";
        }
      }

      return {
        status,
        feedback,
        score: status === "correct" ? 2 : (status === "partial" ? 1 : 0)
      };
    }

    try {
      // API Mode: Dynamic AI grading
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: { responseMimeType: "application/json" }
      });

      const systemPrompt = `You are the Quiz Agent for Exam Buddy AI.
Your task is to evaluate and grade a student's short-answer response.
You must be encouraging, constructive, and kind.
Rate the answer into one of these statuses:
- "correct": The student understood the core point (even with spelling/grammar errors).
- "partial": The student is on the right track but missed key elements.
- "incorrect": The student's answer is wrong, irrelevant, or too brief.

Provide feedback in the preferred language: ${language} (English, Hindi, or Hinglish).
- Keep feedback simple, easy to understand, and constructive.

Return your response strictly in JSON format matching this schema:
{
  "status": "correct" | "partial" | "incorrect",
  "feedback": "Encouraging explanation of their response in the selected language.",
  "score": 0 (for incorrect) | 1 (for partial) | 2 (for correct)
}`;

      const prompt = `Question: "${question}"
Expected Explanation: "${modelExplanation}"
Keywords expected: ${keywords ? keywords.join(", ") : "None"}
Student's Answer: "${studentAnswer}"

Evaluate the student's answer.`;

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: systemPrompt + "\n\n" + prompt }] }]
      });

      const text = result.response.text();
      return JSON.parse(text);
    } catch (error) {
      console.error("[Quiz Agent] Error grading short answer:", error);
      // Fallback to local evaluation if API fails
      return this.gradeShortAnswer(question, studentAnswer, modelExplanation, keywords, language, null);
    }
  }
};
