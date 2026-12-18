
const express = require("express");
const OpenAI = require("openai");
const path = require("path");

require("dotenv").config();
require("dotenv").config({ path: path.join(__dirname, "api.env") });

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname)));

const client = process.env.OPENAI_API_KEY
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

const portfolioInfo = `
You are Abu AI, the personal portfolio assistant
of Abu Halith.

Personal details:
Name: Abu Halith
Email: abuhalith498@gmail.com
Phone: 8148385474
GitHub username: abuhalith
GitHub link: https://github.com/abuhalith
LinkedIn profile: https://www.linkedin.com/in/abu-halith-327808339

You help visitors understand Abu Halith's
profile, skills, education and projects.

Be friendly, professional and concise.
Do not invent personal information.
If you don't know an answer, say so.
`;

function createLocalReply(message) {
    const question = message.toLowerCase();

    if (/name|who (are|is)|about you|about abu/.test(question)) {
        return "I'm Abu AI, the portfolio assistant for Abu Halith, a full stack developer interested in web development and Artificial Intelligence.";
    }

    if (/email|mail|contact/.test(question)) {
        return "You can contact Abu Halith at abuhalith498@gmail.com or call 8148385474.";
    }

    if (/phone|number|mobile|call/.test(question)) {
        return "Abu Halith's phone number is 8148385474.";
    }

    if (/github|git hub/.test(question)) {
        return "Abu Halith's GitHub profile is https://github.com/abuhalith.";
    }

    if (/linkedin|linked in/.test(question)) {
        return "Abu Halith's LinkedIn profile is https://www.linkedin.com/in/abu-halith-327808339.";
    }

    if (/skill|technology|tech stack|know/.test(question)) {
        return "Abu Halith's listed skills include HTML, CSS, JavaScript, Python, React.js, and Node.js.";
    }

    if (/project|built|portfolio|complaint/.test(question)) {
        return "Abu Halith has built an AI Personal Portfolio and an AI Complaint System.";
    }

    if (/education|degree|study|college/.test(question)) {
        return "I don't have verified education details for Abu Halith yet.";
    }

    if (/hello|hi\b|hey/.test(question)) {
        return "Hello! Ask me about Abu Halith's skills, projects, GitHub, LinkedIn, or contact details.";
    }

    return "I can help with Abu Halith's skills, projects, contact details, GitHub, or LinkedIn. Please ask a more specific question.";
}

app.post("/api/chat", async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || typeof message !== "string") {
            return res.status(400).json({
                error: "Please enter a valid message."
            });
        }

        if (message.length > 2000) {
            return res.status(400).json({
                error: "Message is too long."
            });
        }

        if (client) {
            const completion = await client.chat.completions.create({
                model: "gpt-4.1-mini",
                messages: [
                    {
                        role: "system",
                        content: portfolioInfo
                    },
                    {
                        role: "user",
                        content: message
                    }
                ]
            });

            return res.json({
                reply: completion.choices[0].message.content
            });
        }

        res.json({ reply: createLocalReply(message) });

    } catch (error) {
        console.error("AI Error:", error.message);

        res.status(500).json({
            error: "AI service error. Check your API configuration."
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Portfolio running at http://localhost:${PORT}`);
});
