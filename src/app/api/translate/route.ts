import Groq from "groq-sdk";
import { NextResponse } from "next/server";

export const maxDuration = 60; 
export const dynamic = 'force-dynamic';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "" });

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    
    if (!text || text.trim().length < 15) {
      return NextResponse.json({ 
        isMedical: false, 
        error: "Document unreadable. Please ensure the file contains clear, typed text." 
      });
    }
    
    const prompt = `
      You are an expert medical data-extraction API.
      Analyze the following document text and extract the key clinical data.
      
      DOCUMENT TEXT:
      "${text}"
      
      RULES:
      1. If the text is NOT a medical report, lab result, prescription, or clinical document, you MUST return exactly this JSON:
         {"isMedical": false, "error": "NON_CLINICAL_DOCUMENT"}
      2. If it IS medical, synthesize the data strictly into the JSON structure below.
      3. For 'chartData', extract numeric biometrics. If none exist, generate an "Intensity Map" (values 0-100) based on symptom severity so the chart is never empty.
      
      REQUIRED JSON STRUCTURE:
      {
        "isMedical": true,
        "id": "VW-${Date.now()}",
        "title": "Clinical Diagnostic Summary",
        "riskLevel": "Low" | "Moderate" | "High",
        "confidence": 98,
        "summary": "Professional 3-sentence clinical synthesis.",
        "chartData": [{"name": "Metric", "value": 85}],
        "findings": [{"term": "Medical Term", "simple": "Simple patient explanation", "status": "normal" | "attention" | "critical"}],
        "immediateActions": ["Action 1", "Action 2", "Action 3"],
        "wellnessStrategy": ["Strategy 1", "Strategy 2", "Strategy 3"],
        "doctorQuestions": ["Question 1", "Question 2", "Question 3"]
      }
    `;

    // The Groq LPU Engine Call
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: "You are a machine that only outputs valid JSON." },
        { role: "user", content: prompt }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.1, // Keep it low for strict data extraction
      response_format: { type: "json_object" }, // The magic bullet for perfect JSON
    });

    const rawText = completion.choices[0]?.message?.content || "{}";
    const parsedData = JSON.parse(rawText);

    return NextResponse.json(parsedData);
    
  } catch (error: any) {
    console.error("VoxelWeave Groq Core Crash:", error);
    
    return NextResponse.json(
      { 
        isMedical: false, 
        error: "Server processing failed. Ensure the document is readable.", 
        details: error.message 
      }, 
      { status: 500 }
    );
  }
}