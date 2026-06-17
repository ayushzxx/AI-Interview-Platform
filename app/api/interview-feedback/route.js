

import OpenAI from "openai";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1", // ✅ REQUIRED
  defaultHeaders: {
    "HTTP-Referer": "http://localhost:3000", // change to your domain in production
    "X-Title": "AI Interview App",
  },
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(req) {
  try {
    const { interview_id, userName, userEmail, conversation } =
      await req.json();

    if (!conversation || conversation.length === 0) {
      return NextResponse.json(
        { error: "No conversation found" },
        { status: 400 }
      );
    }

    // Convert conversation to readable transcript
    const transcriptText = conversation
      .map((msg) => `${msg.role.toUpperCase()}: ${msg.content}`)
      .join("\n\n");

    const completion = await openai.chat.completions.create({
      model: "openai/gpt-4o-mini", // ✅ OpenRouter format
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `
You are a professional HR evaluator.

Evaluate the candidate interview transcript.

Return STRICT JSON:
{
  "score": number,
  "strengths": "text",
  "weaknesses": "text",
  "communication": "text",
  "technical_knowledge": "text",
  "recommended": true,
  "final_summary": "text"
}
          `,
        },
        {
          role: "user",
          content: transcriptText,
        },
      ],
    });

    let parsed;

    try {
      parsed = JSON.parse(
        completion.choices[0].message.content
      );
    } catch (err) {
      console.error("JSON Parse Error:", err);
      console.error("Raw AI Response:", completion.choices[0].message.content);

      return NextResponse.json(
        { error: "Invalid AI response format" },
        { status: 500 }
      );
    }

    const { error: dbError } = await supabase
      .from("interview-feedback")
      .insert([
        {
          userName,
          userEmail,
          interview_id,
          feedback: parsed,
          recommended: parsed.recommended,
        },
      ]);

    if (dbError) {
      console.error("Supabase Insert Error:", dbError);
      return NextResponse.json(
        { error: "Failed to save feedback" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      report: parsed,
    });
  } catch (error) {
    console.error("Feedback API Error:", error);

    return NextResponse.json(
      { error: "Server error generating feedback" },
      { status: 500 }
    );
  }
}
