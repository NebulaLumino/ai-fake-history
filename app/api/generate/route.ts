import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { claim } = await req.json();

    if (!claim?.trim()) {
      return NextResponse.json({ error: "Please enter a historical claim to fact-check." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured." }, { status: 500 });
    }

    const client = new OpenAI({ apiKey, baseURL: "https://api.deepseek.com/v1" });

    const response = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert historical fact-checker and myth-buster specializing in debunking historical misinformation, fake history, and persistent historical myths. Analyze historical claims critically and provide evidence-based assessments distinguishing fact from fiction. Be clear, direct, and cite specific evidence. Format responses with ## section headers, **bold** key terms, and structured sections.`,
        },
        {
          role: "user",
          content: `Fact-check the following historical claim and provide a rigorous analysis.\n\nHistorical Claim:\n${claim}\n\nPlease provide:\n1. **Claim Summary** — A clear restatement of the claim in question.\n2. **Verdict** — A clear overall assessment: TRUE, MOSTLY TRUE, MOSTLY FALSE, FALSE, or MISLEADING/MISATTRIBUTED, stated prominently.\n3. **Evidence Analysis** — What historical evidence exists? What do primary sources, scholarly consensus, and documented facts say?\n4. **How the Myth/Misinformation Spread** — If false or misleading, trace how this claim gained traction. Was it a misinterpretation, deliberate fabrication, joke taken seriously, or nationalist myth?\n5. **What is Correct vs. Incorrect** — Separate the elements of the claim that are accurate from those that are not.\n6. **Scholarly Consensus** — What do established historians and academic sources say about this topic?\n7. **Key Primary Sources** — Primary documents, archaeological evidence, or records that are relevant to evaluating this claim.\n8. **Related Myths & Misconceptions** — Are there other common misconceptions related to this claim that readers should be aware of?\n9. **Conclusion & Nuance** — A balanced summary acknowledging complexity, debate, or context that nuance the simple true/false verdict.\n\nFormat with ## section headers. Be direct and definitive in your verdict while acknowledging legitimate historical complexity.`,
        },
      ],
    });

    const output = response.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ output });
  } catch (err: unknown) {
    console.error("Generate error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
