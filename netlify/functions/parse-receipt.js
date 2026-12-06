export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const { imageBase64, mimeType, uploadedBy } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: "Extract all itemized receipt details from this photo." },
              { inline_data: { mime_type: mimeType || "image/jpeg", data: imageBase64 } }
            ]
          }],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                merchant: { type: "STRING" },
                date: { type: "STRING" },
                subtotal: { type: "NUMBER" },
                tax: { type: "NUMBER" },
                total: { type: "NUMBER" },
                category: {
                  type: "STRING",
                  enum: ["Groceries", "Dining", "Automotive", "Home & Garden", "Kids", "Utilities", "Other"]
                },
                items: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      name: { type: "STRING" },
                      qty: { type: "NUMBER" },
                      price: { type: "NUMBER" }
                    },
                    required: ["name", "price"]
                  }
                }
              },
              required: ["merchant", "date", "total", "category", "items"]
            }
          }
        })
      }
    );

    const data = await geminiRes.json();
    const parsedReceipt = JSON.parse(data.candidates[0].content.parts[0].text);

    return Response.json({
      ...parsedReceipt,
      sourceType: "camera",
      sourceAccount: uploadedBy || "Photo Upload",
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};
