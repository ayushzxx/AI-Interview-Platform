


import { QUESTION_PROMPT } from "@/services/Constants";
import { NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req) {
    try {
        const { jobPosition, jobDescription, duration, type } =
            await req.json();

        // ✅ Validation
        if (!jobPosition || !jobDescription || !duration || !type) {
            return NextResponse.json(
                { success: false, error: "Missing required fields" },
                { status: 400 }
            );
        }

        const FINAL_PROMPT = QUESTION_PROMPT
            .replace("{{jobTitle}}", jobPosition)
            .replace("{{jobDescription}}", jobDescription)
            .replace("{{duration}}", duration)
            .replace("{{type}}", type);

        const openai = new OpenAI({
            baseURL: "https://openrouter.ai/api/v1",
            apiKey: process.env.OPENROUTER_API_KEY,
            defaultHeaders: {
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "AI Interview App",
            },
        });

        const completion = await openai.chat.completions.create({
            model: "openai/gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content:
                        "Return ONLY valid JSON in this format: { interviewQuestions: [] }",
                },
                { role: "user", content: FINAL_PROMPT },
            ],
            temperature: 0.7,
        });

        const content = completion.choices?.[0]?.message?.content;

        if (!content) {
            throw new Error("Empty AI response");
        }

        let parsed;

        try {
            parsed = JSON.parse(content);
        } catch {
            throw new Error("AI returned invalid JSON");
        }

        const questions = parsed?.interviewQuestions;

        if (!Array.isArray(questions)) {
            throw new Error("Invalid question format from AI");
        }

        return NextResponse.json({
            success: true,
            questions,
        });
    } catch (error) {
        console.error("AI API ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                error: error.message || "Failed to generate questions",
            },
            { status: 500 }
        );
    }
}
