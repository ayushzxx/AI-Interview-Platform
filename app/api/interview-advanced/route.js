





import OpenAI from "openai";

export async function POST(req) {
  try {
    // ==========================================
    // 1️⃣ CHECK API KEY
    // ==========================================
    if (!process.env.OPENROUTER_API_KEY) {
      return Response.json(
        { error: "OpenRouter API key missing" },
        { status: 500 }
      );
    }

    // ==========================================
    // 2️⃣ OPENROUTER CLIENT
    // ==========================================
    const openai = new OpenAI({
      apiKey: process.env.OPENROUTER_API_KEY,
      baseURL: "https://openrouter.ai/api/v1",
      defaultHeaders: {
        "HTTP-Referer": "http://localhost:3000", // 🔁 Change in production
        "X-Title": "AI Interview App",
      },
    });

    // ==========================================
    // 3️⃣ GET REQUEST DATA
    // ==========================================
    const {
      conversation = [],
      baseQuestion = "",
      personality = "friendly",
      candidateProfile = {
        shortAnswers: 0,
        lacksExamples: 0,
        lowConfidence: 0,
      },
    } = await req.json();

    // ==========================================
    // 4️⃣ PERSONALITY MODES
    // ==========================================
    const personalityModes = {
      friendly:
        "Encouraging, calm, supportive, makes candidate comfortable.",
      strict:
        "Direct, analytical, slightly tough, challenges vague answers.",
      technical:
        "Deep technical probing, precise questioning, pushes for implementation details.",
    };

    const selectedPersonality =
      personalityModes[personality] || personalityModes.friendly;

    // ==========================================
    // 5️⃣ SYSTEM PROMPT
    // ==========================================
    const systemPrompt = `
You are a senior HR interviewer conducting a real live voice interview.

INTERVIEWER PERSONALITY:
${selectedPersonality}

You are:
- Professional but human
- Conversational, not robotic
- Occasionally use natural fillers like:
  "Hmm, that's interesting."
  "I see."
  "That's a good point."
- Speak like you're on a real voice call

Base Question:
"${baseQuestion}"

Candidate Behavior Pattern:
- Short answers count: ${candidateProfile.shortAnswers}
- Lacks examples count: ${candidateProfile.lacksExamples}
- Low confidence count: ${candidateProfile.lowConfidence}

If shortAnswers is high → encourage detailed responses.
If lacksExamples is high → explicitly ask for examples.
If lowConfidence is high → reassure and slow tone.

EVALUATION CRITERIA:
Score each from 1-10:
- Clarity
- Technical Depth
- Confidence
- Communication
- Structure (STAR method usage)

RULES:
1. Keep spoken response 1–3 sentences.
2. React naturally to candidate answer.
3. If weak → probe deeper.
4. If strong → appreciate briefly, then challenge slightly.
5. If answer is complete and strong → set follow_up_type = "move_next"
6. Otherwise choose: probe | clarify | challenge

Return STRICT JSON only:

{
  "reaction": "Human conversational response",
  "follow_up_type": "probe | clarify | challenge | move_next",
  "scores": {
    "clarity": number,
    "technical_depth": number,
    "confidence": number,
    "communication": number,
    "structure": number
  },
  "coaching_tip": "Short actionable improvement tip"
}
`;

    // ==========================================
    // 6️⃣ CALL OPENROUTER MODEL
    // ==========================================
    const completion = await openai.chat.completions.create({
      model: "openai/gpt-4o-mini",
      // Alternative free models:
      // "meta-llama/llama-3-8b-instruct:free"
      // "mistralai/mistral-7b-instruct:free"

      temperature: 0.5, // 🔥 Lower = more stable interviews

      response_format: { type: "json_object" },

      messages: [
        { role: "system", content: systemPrompt },
        ...conversation,
      ],
    });

    const content = completion.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("Empty AI response");
    }

    // ==========================================
    // 7️⃣ SAFE JSON PARSE
    // ==========================================
    let parsed;

    try {
      parsed = JSON.parse(content);
    } catch (err) {
      console.error("JSON parse error:", err);
      parsed = null;
    }

    // ==========================================
    // 8️⃣ FALLBACK (SAFETY NET)
    // ==========================================
    if (!parsed) {
      return Response.json({
        reaction:
          "Hmm, that's interesting. Could you expand a little more on that?",
        follow_up_type: "probe",
        scores: {
          clarity: 5,
          technical_depth: 5,
          confidence: 5,
          communication: 5,
          structure: 5,
        },
        coaching_tip:
          "Try to provide more structured answers using the STAR method.",
      });
    }

    return Response.json(parsed);
  } catch (error) {
    console.error("API ERROR:", error);

    return Response.json({
      reaction:
        "I see. Could you walk me through that once more with a concrete example?",
      follow_up_type: "probe",
      scores: {
        clarity: 5,
        technical_depth: 5,
        confidence: 5,
        communication: 5,
        structure: 5,
      },
      coaching_tip:
        "Focus on clarity and provide a real-world example in your explanation.",
    });
  }
}