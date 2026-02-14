
import { NextResponse } from "next/server";

const apiKey = process.env.GEMINI_API_KEY;

export async function POST(req: Request) {
    try {
        if (!apiKey) {
            return NextResponse.json({ error: "GEMINI_API_KEY is not set" }, { status: 500 });
        }

        const formData = await req.formData();
        const textInput = formData.get("text") as string | null;
        const audioFile = formData.get("audio") as Blob | null;
        const imageFile = formData.get("image") as Blob | null;
        const history = JSON.parse(formData.get("history") as string || "[]");

        if (!audioFile && !textInput) {
            return NextResponse.json({ error: "No audio or text provided" }, { status: 400 });
        }

        const newParts: any[] = [];

        // 1. Add Audio if present
        if (audioFile) {
            const audioBuffer = Buffer.from(await audioFile.arrayBuffer());
            const base64Audio = audioBuffer.toString("base64");
            newParts.push({
                inline_data: {
                    mime_type: "audio/webm",
                    data: base64Audio
                }
            });
        }

        // 2. Add Image if present
        if (imageFile) {
            const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
            const base64Image = imageBuffer.toString("base64");
            newParts.push({
                inline_data: {
                    mime_type: imageFile.type || "image/jpeg",
                    data: base64Image
                }
            });
        }

        // 3. Add Text Prompt
        const prompt = textInput ? textInput : "Listen to this audio (and view image if provided) and map to tool calls.";
        newParts.push({ text: prompt });

        // Construct Request Body
        const contents = history.map((msg: any) => ({
            role: msg.role === 'model' ? 'model' : 'user',
            parts: [{ text: msg.text }]
        }));

        contents.push({
            role: "user",
            parts: newParts
        });

        const systemInstruction = {
            parts: [{
                text: `You are a helpful government service agent. Your goal is to help users navigate government portals.

You have access to a browser and can control it using the following tools:
- navigate(url: string): Go to a specific URL. Supported URLs: '/mock-irctc', '/mock-pmkisan'.
- fill_field(label: string, value: string): Fill a form field. The 'label' should be the visible text near the input or a guess at the name.
- click_element(label: string): Click a button or link with the given text.

SPECIFIC INSTRUCTIONS FOR MOCK PORTALS:
1. **Mock IRCTC** ('/mock-irctc'):
   - You CAN and SHOULD fill in details like "From", "To", "Date", "Passenger Name", and "Age".
   - You ARE ALLOWED to process these details to help the user book a ticket on this mock portal.
   - Use 'fill_field' for these inputs.

2. **Mock PM-KISAN** ('/mock-pmkisan'):
   - You can fill 'Aadhaar', 'OTP', 'State', 'District', etc.

When a user speaks, understand their intent and map it to tool calls.
ALWAYS respond with a JSON object in this format:
{
  "reply": "Text response to the user (in their language)",
  "action": { "type": "navigate" | "fill" | "click", "payload": { ... } } | null
}

If multiple actions are needed, do them one by one. Ask the user for missing details.
If the user speaks in a local language (Hindi/Tamil/Kannada), reply IN THAT LANGUAGE.
If the user speaks in English, reply in English.`
            }]
        };

        // Log key presence (masked)
        console.log("Using API Key:", apiKey ? `${apiKey.substring(0, 4)}...` : "UNDEFINED");

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-goog-api-key": apiKey || ""
            },
            body: JSON.stringify({
                systemInstruction,
                contents,
                generationConfig: {
                    responseMimeType: "application/json"
                }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Gemini API Error:", errorText);
            return NextResponse.json({ error: `Gemini API Error: ${response.status} ${response.statusText}`, details: errorText }, { status: response.status });
        }

        const data = await response.json();
        const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;

        console.log("Gemini Response:", responseText);

        if (!responseText) {
            throw new Error("No response text from Gemini");
        }

        return NextResponse.json(JSON.parse(responseText));

    } catch (error: any) {
        console.error("Error processing request:", error);
        return NextResponse.json({ error: "Internal Server Error", details: error.message }, { status: 500 });
    }
}
