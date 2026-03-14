const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Try models in order — falls back if one quota is exhausted
const MODEL_PRIORITY = ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash-lite'];

const callWithRetry = async (prompt, retries = 2) => {
  for (const modelName of MODEL_PRIORITY) {
    const model = genAI.getGenerativeModel({ model: modelName });
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const result = await model.generateContent(prompt);
        return result.response.text().trim();
      } catch (err) {
        const is429 = err.message?.includes('429') || err.message?.includes('Too Many Requests');
        const isLast = attempt === retries;
        if (is429 && !isLast) {
          // Wait 20s then retry same model
          await new Promise(r => setTimeout(r, 20000));
        } else if (is429 && isLast) {
          // Quota exhausted on this model — try next
          console.warn(`[Gemini] Quota exhausted on ${modelName}, trying next model...`);
          break;
        } else {
          throw err; // Non-quota error — propagate immediately
        }
      }
    }
  }
  throw new Error('All Gemini models are quota-limited. Get a new free-tier API key at https://aistudio.google.com/app/apikey');
};

const parseJSON = (text) => {
  const cleaned = text.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
};

const generateQuestions = async (jobRole, resumeText = '') => {
  const resumeContext = resumeText
    ? `\nCandidate Resume Summary:\n${resumeText.slice(0, 2000)}`
    : '';

  const prompt = `You are an expert technical interviewer. Generate interview questions for a ${jobRole} position.${resumeContext}

Generate exactly 9 questions in this JSON format (3 per category):
{
  "technical": [
    { "question": "..." },
    { "question": "..." },
    { "question": "..." }
  ],
  "hr": [
    { "question": "..." },
    { "question": "..." },
    { "question": "..." }
  ],
  "coding": [
    { "question": "..." },
    { "question": "..." },
    { "question": "..." }
  ]
}

Rules:
- Technical: Role-specific depth questions${resumeText ? ', tailored to resume experience' : ''}
- HR: Behavioral, situational, culture fit questions
- Coding: Algorithm/problem-solving questions appropriate for ${jobRole}
- Return ONLY valid JSON, no markdown, no explanation`;

  return parseJSON(await callWithRetry(prompt));
};

const evaluateAnswer = async (question, answer, jobRole, category) => {
  if (!answer || answer.trim().length < 5) {
    return {
      accuracyScore: 0,
      clarityScore: 0,
      feedback: 'No answer was provided.',
      suggestions: ['Please provide a detailed answer to get meaningful feedback.'],
    };
  }

  const prompt = `You are an expert interviewer evaluating a candidate's answer for a ${jobRole} position.

Question (${category}): ${question}
Candidate's Answer: ${answer}

Evaluate this answer and respond ONLY in this exact JSON format:
{
  "accuracyScore": <number 0-10>,
  "clarityScore": <number 0-10>,
  "feedback": "<2-3 sentence overall feedback>",
  "suggestions": ["<specific improvement 1>", "<specific improvement 2>"]
}

Scoring guide:
- accuracyScore: Technical correctness and completeness (0=wrong, 10=perfect)
- clarityScore: Communication clarity, structure, confidence (0=very unclear, 10=excellent)
Return ONLY valid JSON.`;

  return parseJSON(await callWithRetry(prompt));
};

const generateOverallReport = async (jobRole, questions) => {
  const answeredQs = questions.filter(q => q.userAnswer && q.userAnswer.trim().length > 5);
  if (answeredQs.length === 0) {
    return { overallScore: 0, confidenceScore: 0, weaknesses: ['No answers provided'], strengths: [] };
  }

  const scores = answeredQs.map(q => ({
    category: q.category,
    accuracy: q.evaluation.accuracyScore,
    clarity: q.evaluation.clarityScore,
  }));

  const prompt = `You are an expert HR analyst. Review these interview scores for a ${jobRole} candidate:
${JSON.stringify(scores, null, 2)}

Respond ONLY in this JSON format:
{
  "overallScore": <average score 0-10>,
  "confidenceScore": <estimated confidence 0-10 based on clarity scores>,
  "weaknesses": ["<area to improve 1>", "<area to improve 2>"],
  "strengths": ["<strong point 1>", "<strong point 2>"]
}
Return ONLY valid JSON.`;

  return parseJSON(await callWithRetry(prompt));
};

module.exports = { generateQuestions, evaluateAnswer, generateOverallReport };
