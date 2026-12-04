const OpenAI = require("openai");
const History = require("../models/History");

const {
  checkCredits,
  useCreditsForTool,
} = require("../utils/creditService");

// ============================================================
// GROQ CONFIGURATION
// ============================================================

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";

// Common AI generation function
const generateAIResponse = async (systemPrompt, userPrompt, maxTokens = 2048) => {
  const completion = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: userPrompt,
      },
    ],
    max_completion_tokens: maxTokens,
  });

  const output = completion.choices?.[0]?.message?.content;

  if (!output || !output.trim()) {
    throw new Error("AI did not return a response");
  }

  return output.trim();
};

// Common error handler
const handleAIError = (res, error, feature) => {
  console.error(`${feature} Error:`, error);

  const message = error.message || "AI generation failed";

  const isCreditError =
    error.code === "INSUFFICIENT_CREDITS" ||
    message.toLowerCase().includes("credit");

  const status = isCreditError
    ? 402
    : error.status === 429
      ? 429
      : 502;

  return res.status(status).json({
    success: false,
    message: isCreditError
      ? message
      : status === 429
        ? "AI usage limit reached. Please try again later."
        : "AI service is temporarily unavailable. Please try again.",
  });
};

// ============================================================
// CHAT AI
// Cost: 1 credit
// ============================================================

const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message",
      });
    }

    await checkCredits(req.user._id, "chat");

    const output = await generateAIResponse(
      "You are Nova AI, a helpful and intelligent AI assistant. Give accurate, clear and useful answers.",
      message.trim(),
      2048
    );

    await useCreditsForTool(req.user._id, "chat");

    const history = await History.create({
      user: req.user._id,
      tool: "chat",
      input: message.trim(),
      output,
    });

    return res.status(200).json({
      success: true,
      output,
      historyId: history._id,
    });
  } catch (error) {
    return handleAIError(res, error, "AI Chat");
  }
};

// ============================================================
// IMAGE GENERATOR - CLOUDFLARE WORKERS AI
// Cost: 5 credits
// ============================================================

const generateImage = async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter an image description",
      });
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    if (!accountId || !apiToken) {
      return res.status(500).json({
        success: false,
        message: "Cloudflare credentials are not configured",
      });
    }

    await checkCredits(req.user._id, "image");

    console.log("Generating image using Cloudflare Workers AI...");

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          steps: 4,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success || !data.result?.image) {
      console.error("Cloudflare Image Error:", data.errors || data);

      return res.status(502).json({
        success: false,
        message:
          data.errors?.[0]?.message ||
          "Cloudflare image generation failed",
      });
    }

    const base64Image = `data:image/jpeg;base64,${data.result.image}`;

    await useCreditsForTool(req.user._id, "image");

    const history = await History.create({
      user: req.user._id,
      tool: "image",
      input: prompt.trim(),
      output: base64Image,
    });

    console.log("Image generated successfully!");

    return res.status(200).json({
      success: true,
      message: "Image generated successfully",
      image: base64Image,
      historyId: history._id,
    });
  } catch (error) {
    return handleAIError(res, error, "Image Generation");
  }
};

// ============================================================
// CODE GENERATOR
// Cost: 2 credits
// ============================================================

const generateCode = async (req, res) => {
  try {
    const { prompt, language } = req.body;

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please describe the code you want",
      });
    }

    await checkCredits(req.user._id, "code");

    const selectedLanguage = language || "javascript";

    const output = await generateAIResponse(
      `You are an expert software developer specializing in ${selectedLanguage}. Generate clean, correct and production-quality code.`,
      `Generate complete ${selectedLanguage} code for this request:

${prompt.trim()}

Requirements:
- Return only the code.
- Do not add explanations.
- Do not use Markdown code fences.
- Make the code complete and runnable.`,
      4096
    );

    await useCreditsForTool(req.user._id, "code");

    const history = await History.create({
      user: req.user._id,
      tool: "code",
      input: prompt.trim(),
      output,
    });

    return res.status(200).json({
      success: true,
      output,
      historyId: history._id,
    });
  } catch (error) {
    return handleAIError(res, error, "Code Generation");
  }
};

// ============================================================
// EMAIL GENERATOR
// Cost: 1 credit
// ============================================================

const generateEmail = async (req, res) => {
  try {
    const { prompt, tone, recipient } = req.body;

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please describe the email you want",
      });
    }

    await checkCredits(req.user._id, "email");

    const emailPrompt = `
Purpose:
${prompt.trim()}

Recipient:
${recipient || "General recipient"}

Tone:
${tone || "Professional"}

Requirements:
- Include a suitable subject line.
- Write a clear greeting.
- Write the complete email body.
- Include a professional closing.
- Do not explain your answer.
- Return only the email.
`;

    const output = await generateAIResponse(
      "You are a professional email writing assistant. Write polished, natural and grammatically correct emails.",
      emailPrompt,
      2048
    );

    await useCreditsForTool(req.user._id, "email");

    const history = await History.create({
      user: req.user._id,
      tool: "email",
      input: prompt.trim(),
      output,
    });

    return res.status(200).json({
      success: true,
      output,
      historyId: history._id,
    });
  } catch (error) {
    return handleAIError(res, error, "Email Generation");
  }
};

// ============================================================
// BLOG GENERATOR
// Cost: 2 credits
// ============================================================

const generateBlog = async (req, res) => {
  try {
    const { topic, tone, length } = req.body;

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a blog topic",
      });
    }

    await checkCredits(req.user._id, "blog");

    const blogPrompt = `
Write a high-quality blog article about:

${topic.trim()}

Tone:
${tone || "Professional"}

Length:
${length || "Medium"}

Requirements:
- Create an attractive title.
- Use clear headings and subheadings.
- Make the content informative and engaging.
- Use readable paragraphs.
- Include an introduction.
- Include a conclusion.
- Do not explain your process.
- Return only the blog article.
`;

    const output = await generateAIResponse(
      "You are an expert blog writer and content strategist.",
      blogPrompt,
      4096
    );

    await useCreditsForTool(req.user._id, "blog");

    const history = await History.create({
      user: req.user._id,
      tool: "blog",
      input: topic.trim(),
      output,
    });

    return res.status(200).json({
      success: true,
      output,
      historyId: history._id,
    });
  } catch (error) {
    return handleAIError(res, error, "Blog Generation");
  }
};

// ============================================================
// SUMMARIZER
// Cost: 1 credit
// ============================================================

const summarizeText = async (req, res) => {
  try {
    const { text, length } = req.body;

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter text to summarize",
      });
    }

    await checkCredits(req.user._id, "summarizer");

    const summaryLength = length || "medium";

    const summarizePrompt = `
Read the following text and extract its most important information.

TEXT:

${text.trim()}

Create a concise summary.

STRICT RULES:
- Never reproduce the original paragraph unnecessarily.
- Do not repeat entire sentences from the input.
- Remove unnecessary details.
- Keep the central ideas.
- Do not invent facts.
- Do not explain what you are doing.
- Output ONLY the final summary.

For SHORT: maximum 3 sentences.
For MEDIUM: maximum 5 sentences.
For LONG: maximum 8 sentences.

Requested length:
${summaryLength}

SUMMARY:
`;

    const output = await generateAIResponse(
      "You are an accurate AI summarization assistant. Preserve the original meaning and never invent information.",
      summarizePrompt,
      1024
    );

    await useCreditsForTool(req.user._id, "summarizer");

    const history = await History.create({
      user: req.user._id,
      tool: "summarizer",
      input: text.trim(),
      output,
    });

    return res.status(200).json({
      success: true,
      output,
      historyId: history._id,
    });
  } catch (error) {
    return handleAIError(res, error, "Summarizer");
  }
};

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  chatWithAI,
  generateImage,
  generateCode,
  generateEmail,
  generateBlog,
  summarizeText,
};