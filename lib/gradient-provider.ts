import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import {
  customProvider,
  extractReasoningMiddleware,
  wrapLanguageModel,
} from "ai";

// Gradient AI endpoint configuration
const GRADIENT_BASE_URL = "https://api.digitalocean.com/v1/gradient";

// Create OpenAI-compatible provider for Gradient
const gradientProvider = createOpenAICompatible({
  baseURL: GRADIENT_BASE_URL,
  name: "gradient",
  headers: {
    "Authorization": `Bearer ${process.env.MODEL_ACCESS_KEY || ''}`,
    "Content-Type": "application/json",
  },
});

// Language model definitions for Gradient
export const gradientLanguageModels = {
  // GPT-OSS models
  "gpt-oss-120b": wrapLanguageModel({
      middleware: extractReasoningMiddleware({
        tagName: "reasoning",
      }),
      model: gradientProvider("openai-gpt-oss-120b"),
    }),
    
    // Claude models via Gradient
    "claude-4-gradient": wrapLanguageModel({
      middleware: extractReasoningMiddleware({
        tagName: "thinking",
      }),
      model: gradientProvider("claude-4"),
    }),
    
    "claude-3.5-sonnet-gradient": wrapLanguageModel({
      middleware: extractReasoningMiddleware({
        tagName: "thinking",
      }),
      model: gradientProvider("claude-3.5-sonnet"),
    }),
    
    // Llama models
    "llama3.3-70b": wrapLanguageModel({
      middleware: extractReasoningMiddleware({
        tagName: "reasoning",
      }),
      model: gradientProvider("llama3.3-70b-instruct"),
    }),
    
    "llama3.3-8b": gradientProvider("llama3.3-8b-instruct"),
    
    // DeepSeek models via Gradient
    "deepseek-r1-gradient": wrapLanguageModel({
      middleware: extractReasoningMiddleware({
        tagName: "think",
      }),
      model: gradientProvider("deepseek-r1"),
    }),
    
    // Gemini models with reasoning support
    "gemini-2.5-pro-gradient": wrapLanguageModel({
      middleware: extractReasoningMiddleware({
        tagName: "reasoning",
      }),
      model: gradientProvider("gemini-2.5-pro"),
    }),
    
    "gemini-2.5-flash-gradient": wrapLanguageModel({
      middleware: extractReasoningMiddleware({
        tagName: "reasoning",
      }),
      model: gradientProvider("gemini-2.5-flash"),
    }),
    
    // GPT models via Gradient
    "gpt-4o-gradient": wrapLanguageModel({
      middleware: extractReasoningMiddleware({
        tagName: "reasoning",
      }),
      model: gradientProvider("gpt-4o"),
    }),
    
  "gpt-5-gradient": wrapLanguageModel({
    middleware: extractReasoningMiddleware({
      tagName: "reasoning",
    }),
    model: gradientProvider("gpt-5"),
  }),
};

// Custom provider with Gradient models and reasoning support
export const gradientCustomProvider = customProvider({
  languageModels: gradientLanguageModels,
});

export type GradientModelID = keyof typeof gradientLanguageModels;

export const gradientModels: Record<GradientModelID, string> = {
  "gpt-oss-120b": "GPT-OSS 120B (Gradient)",
  "claude-4-gradient": "Claude 4 (Gradient)",
  "claude-3.5-sonnet-gradient": "Claude 3.5 Sonnet (Gradient)",
  "llama3.3-70b": "Llama 3.3 70B (Gradient)",
  "llama3.3-8b": "Llama 3.3 8B (Gradient)",
  "deepseek-r1-gradient": "DeepSeek-R1 (Gradient)",
  "gemini-2.5-pro-gradient": "Gemini 2.5 Pro (Gradient)",
  "gemini-2.5-flash-gradient": "Gemini 2.5 Flash (Gradient)",
  "gpt-4o-gradient": "GPT-4o (Gradient)",
  "gpt-5-gradient": "GPT-5 (Gradient)",
};