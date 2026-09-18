const History = require("../models/History");
const {
  checkCredits,
  useCreditsForTool,
} = require("../utils/creditService");

// ============================================================
// CHAT AI
// Cost: 1 credit
// ============================================================

const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message",
      });
    }

    // Check credits BEFORE AI generation
    try {
      await checkCredits(req.user._id, "chat");
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message: creditError.message,
      });
    }

    const response = await fetch(
      `${process.env.OLLAMA_URL}/api/generate`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL,
          prompt: message,
          stream: false,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      console.error("Ollama error:", errorText);

      return res.status(500).json({
        success: false,
        message: "Ollama AI request failed",
      });
    }

    const data = await response.json();
    const output = data.response;

    if (!output) {
      return res.status(500).json({
        success: false,
        message: "AI did not return a response",
      });
    }

    // Deduct AFTER successful generation
    try {
      await useCreditsForTool(
        req.user._id,
        "chat"
      );
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message: creditError.message,
      });
    }

    const history = await History.create({
      user: req.user._id,
      tool: "chat",
      input: message,
      output: output,
    });

    return res.status(200).json({
      success: true,
      output: output,
      historyId: history._id,
    });

  } catch (error) {
    console.error("AI Chat Error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to generate AI response",
    });
  }
};


// ============================================================
// IMAGE GENERATOR
// Cost: 5 credits
// ============================================================

const generateImage = async (req, res) => {
  try {
    const {
      prompt,
      negativePrompt,
      width,
      height,
    } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter an image description",
      });
    }

    if (!process.env.HF_TOKEN) {
      return res.status(500).json({
        success: false,
        message: "Hugging Face token is not configured",
      });
    }

    // ========================================================
    // CHECK 5 CREDITS BEFORE GENERATING IMAGE
    // ========================================================

    try {
      await checkCredits(
        req.user._id,
        "image"
      );
    } catch (creditError) {
      console.log(
        "Image blocked:",
        creditError.message
      );

      return res.status(402).json({
        success: false,
        message:
          creditError.message ||
          "Insufficient credits",
      });
    }

    // ========================================================
    // GENERATE IMAGE
    // ========================================================

    const { InferenceClient } = await import(
      "@huggingface/inference"
    );

    const client = new InferenceClient(
      process.env.HF_TOKEN
    );

    console.log(
      "Generating image for user:",
      req.user._id
    );

    const imageBlob = await client.textToImage({
      model: "black-forest-labs/FLUX.1-schnell",
      inputs: prompt.trim(),

      width: Number(width) || 512,
      height: Number(height) || 512,
    });

    const buffer = Buffer.from(
      await imageBlob.arrayBuffer()
    );

    const base64Image =
      `data:image/png;base64,${buffer.toString("base64")}`;

    // ========================================================
    // DEDUCT 5 CREDITS AFTER SUCCESSFUL GENERATION
    // ========================================================

    try {
      await useCreditsForTool(
        req.user._id,
        "image"
      );
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message:
          creditError.message ||
          "Insufficient credits",
      });
    }

    // ========================================================
    // SAVE HISTORY
    // ========================================================

    const history = await History.create({
      user: req.user._id,
      tool: "image",
      input: prompt.trim(),
      output: base64Image,
    });

    return res.status(200).json({
      success: true,
      image: base64Image,
      historyId: history._id,
    });

  } catch (error) {
    console.error(
      "Image Generation Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to generate image",
    });
  }
};


// ============================================================
// CODE GENERATOR
// Cost: 2 credits
// ============================================================

const generateCode = async (req, res) => {
  try {
    const { prompt, language } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message:
          "Please describe the code you want",
      });
    }

    try {
      await checkCredits(
        req.user._id,
        "code"
      );
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message: creditError.message,
      });
    }

    const selectedLanguage =
      language || "javascript";

    const codePrompt = `
You are an expert software developer.

Generate clean, correct, production-quality ${selectedLanguage} code.

User request:
${prompt.trim()}

Requirements:
- Return only the code.
- Do not add explanations.
- Do not use Markdown code fences.
- Make the code complete and runnable.
`;

    const response = await fetch(
      `${process.env.OLLAMA_URL}/api/generate`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL,
          prompt: codePrompt,
          stream: false,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      console.error(
        "Ollama Code Error:",
        errorText
      );

      return res.status(500).json({
        success: false,
        message:
          "Ollama code generation failed",
      });
    }

    const data = await response.json();
    const output = data.response;

    if (!output) {
      return res.status(500).json({
        success: false,
        message:
          "AI did not return generated code",
      });
    }

    try {
      await useCreditsForTool(
        req.user._id,
        "code"
      );
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message: creditError.message,
      });
    }

    const history = await History.create({
      user: req.user._id,
      tool: "code",
      input: prompt.trim(),
      output: output.trim(),
    });

    return res.status(200).json({
      success: true,
      output: output.trim(),
      historyId: history._id,
    });

  } catch (error) {
    console.error(
      "Code Generation Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to generate code",
    });
  }
};


// ============================================================
// EMAIL GENERATOR
// Cost: 1 credit
// ============================================================

const generateEmail = async (req, res) => {
  try {
    const {
      prompt,
      tone,
      recipient,
    } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message:
          "Please describe the email you want",
      });
    }

    try {
      await checkCredits(
        req.user._id,
        "email"
      );
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message: creditError.message,
      });
    }

    const emailPrompt = `
You are a professional email writing assistant.

Write a complete professional email based on the information below.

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

    const response = await fetch(
      `${process.env.OLLAMA_URL}/api/generate`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL,
          prompt: emailPrompt,
          stream: false,
        }),
      }
    );

    if (!response.ok) {
      return res.status(500).json({
        success: false,
        message:
          "Ollama email generation failed",
      });
    }

    const data = await response.json();
    const output = data.response;

    if (!output) {
      return res.status(500).json({
        success: false,
        message:
          "AI did not return an email",
      });
    }

    try {
      await useCreditsForTool(
        req.user._id,
        "email"
      );
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message: creditError.message,
      });
    }

    const history = await History.create({
      user: req.user._id,
      tool: "email",
      input: prompt.trim(),
      output: output.trim(),
    });

    return res.status(200).json({
      success: true,
      output: output.trim(),
      historyId: history._id,
    });

  } catch (error) {
    console.error(
      "Email Generation Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to generate email",
    });
  }
};


// ============================================================
// BLOG GENERATOR
// Cost: 2 credits
// ============================================================

const generateBlog = async (req, res) => {
  try {
    const {
      topic,
      tone,
      length,
    } = req.body;

    if (!topic || !topic.trim()) {
      return res.status(400).json({
        success: false,
        message:
          "Please enter a blog topic",
      });
    }

    try {
      await checkCredits(
        req.user._id,
        "blog"
      );
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message: creditError.message,
      });
    }

    const blogPrompt = `
You are an expert blog writer.

Write a high-quality blog article about:

${topic.trim()}

Tone:
${tone || "professional"}

Length:
${length || "medium"}

Requirements:
- Create an attractive title.
- Use clear headings and subheadings.
- Make the content informative and engaging.
- Use paragraphs that are easy to read.
- Include an introduction.
- Include a conclusion.
- Do not explain your process.
- Return only the blog article.
`;

    const response = await fetch(
      `${process.env.OLLAMA_URL}/api/generate`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL,
          prompt: blogPrompt,
          stream: false,
        }),
      }
    );

    if (!response.ok) {
      return res.status(500).json({
        success: false,
        message:
          "Ollama blog generation failed",
      });
    }

    const data = await response.json();
    const output = data.response;

    if (!output) {
      return res.status(500).json({
        success: false,
        message:
          "AI did not return a blog",
      });
    }

    try {
      await useCreditsForTool(
        req.user._id,
        "blog"
      );
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message: creditError.message,
      });
    }

    const history = await History.create({
      user: req.user._id,
      tool: "blog",
      input: topic.trim(),
      output: output.trim(),
    });

    return res.status(200).json({
      success: true,
      output: output.trim(),
      historyId: history._id,
    });

  } catch (error) {
    console.error(
      "Blog Generation Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to generate blog",
    });
  }
};


// ============================================================
// SUMMARIZER
// Cost: 1 credit
// ============================================================

const summarizeText = async (req, res) => {
  try {
    const { text, length } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message:
          "Please enter text to summarize",
      });
    }

    try {
      await checkCredits(
        req.user._id,
        "summarizer"
      );
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message: creditError.message,
      });
    }

    const summaryLength =
      length || "medium";

    const summarizePrompt = `
You are an AI summarization tool.

Read the following text and extract ONLY its most important information.

TEXT:

${text.trim()}

Create a concise summary.

STRICT RULES:
- Never reproduce the original paragraph.
- Do not repeat sentences from the input.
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

    const response = await fetch(
      `${process.env.OLLAMA_URL}/api/generate`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL,
          prompt: summarizePrompt,
          stream: false,

          options: {
            temperature: 0.2,
            num_predict: 300,
          },
        }),
      }
    );

    if (!response.ok) {
      return res.status(500).json({
        success: false,
        message:
          "Ollama summarization failed",
      });
    }

    const data = await response.json();
    const output = data.response;

    if (!output) {
      return res.status(500).json({
        success: false,
        message:
          "AI did not return a summary",
      });
    }

    try {
      await useCreditsForTool(
        req.user._id,
        "summarizer"
      );
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message: creditError.message,
      });
    }

    const history = await History.create({
      user: req.user._id,
      tool: "summarizer",
      input: text.trim(),
      output: output.trim(),
    });

    return res.status(200).json({
      success: true,
      output: output.trim(),
      historyId: history._id,
    });

  } catch (error) {
    console.error(
      "Summarizer Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to summarize text",
    });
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