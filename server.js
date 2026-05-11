const express = require('express');
const cors = require('cors');
// const fetch = require('node-fetch');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('./'));

// 🔑 PUT YOUR NEW API KEY HERE
const API_KEY = "AIzaSyDIDsS_v9MblGlr2hsHm9zK-z2UYsdkIq4";

app.post('/analyze', async (req, res) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({ error: "Text is required" });
        }

        const prompt = `
Return ONLY valid JSON. No explanation, no markdown.

Format:
{
  "factCheck": "",
  "mistakes": [],
  "understandingLevel": "",
  "questions": [],
  "scores": {
    "accuracy": 0,
    "clarity": 0,
    "depth": 0
  }
}

Text: ${text}
`;

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [{ text: prompt }]
                        }
                    ]
                })
            }
        );

        const data = await response.json();

        let responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!responseText) {
            console.log("Full API response:", data);
            return res.status(500).json({ error: "No response from Gemini" });
        }

        responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

        let analysisData;

        try {
            analysisData = JSON.parse(responseText);
        } catch (err) {
            console.log("Raw response:", responseText);
            return res.status(500).json({ error: "Invalid JSON", raw: responseText });
        }

        res.json(analysisData);

    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ error: "Server failed" });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});