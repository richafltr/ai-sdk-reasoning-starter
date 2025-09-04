import { anthropic } from "@ai-sdk/anthropic";
import { fireworks } from "@ai-sdk/fireworks";
import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { openai } from "@ai-sdk/openai";
import {
  customProvider,
  extractReasoningMiddleware,
  wrapLanguageModel,
} from "ai";
import { gradientLanguageModels, gradientModels, type GradientModelID } from "./gradient-provider";

// custom provider with different model settings:
export const myProvider = customProvider({
  languageModels: {
    "sonnet-3.7": anthropic("claude-3-7-sonnet-20250219"),
    "deepseek-r1": wrapLanguageModel({
      middleware: extractReasoningMiddleware({
        tagName: "think",
      }),
      model: fireworks("accounts/fireworks/models/deepseek-r1"),
    }),
    "deepseek-r1-distill-llama-70b": wrapLanguageModel({
      middleware: extractReasoningMiddleware({
        tagName: "think",
      }),
      model: groq("deepseek-r1-distill-llama-70b"),
    }),
    "gemini-2.5-pro": wrapLanguageModel({
      middleware: extractReasoningMiddleware({
        tagName: "reasoning",
      }),
      model: google("gemini-2.5-pro"),
    }),
    "gpt-5": openai("gpt-5"),
    // Gradient models
    ...gradientLanguageModels,
  },
});

export type modelID = Parameters<(typeof myProvider)["languageModel"]>["0"] | GradientModelID;

export const models: Record<modelID, string> = {
  "sonnet-3.7": "Claude Sonnet 3.7",
  "deepseek-r1": "DeepSeek-R1",
  "deepseek-r1-distill-llama-70b": "DeepSeek-R1 Llama 70B",
  "gemini-2.5-pro": "Gemini 2.5 Pro",
  "gpt-5": "GPT-5",
  ...gradientModels,
};
