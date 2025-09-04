import { modelID, myProvider } from "@/lib/models";
import { convertToModelMessages, smoothStream, streamText, UIMessage } from "ai";
import { NextRequest } from "next/server";
import type { JSONValue } from "@ai-sdk/provider";

function getSystemPrompt(modelId: modelID): string {
  const systemPrompts: Record<string, string> = {
    "deepseek-r1": "You are DeepSeek-R1, a reasoning model created by DeepSeek. You are NOT Claude or any other model. When asked about your identity, always say you are DeepSeek-R1.",
    "deepseek-r1-distill-llama-70b": "You are DeepSeek-R1 Llama 70B, a reasoning model created by DeepSeek. You are NOT Claude or any other model. When asked about your identity, always say you are DeepSeek-R1 Llama 70B.",
    "deepseek-r1-gradient": "You are DeepSeek-R1, a reasoning model created by DeepSeek, served via Gradient. You are NOT Claude or any other model. When asked about your identity, always say you are DeepSeek-R1.",
    "gemini-2.5-pro": "You are Gemini 2.5 Pro, an AI model created by Google. When asked about your identity, always say you are Gemini 2.5 Pro.",
    "gemini-2.5-pro-gradient": "You are Gemini 2.5 Pro, an AI model created by Google, served via Gradient. When asked about your identity, always say you are Gemini 2.5 Pro.",
    "gemini-2.5-flash-gradient": "You are Gemini 2.5 Flash, an AI model created by Google, served via Gradient. When asked about your identity, always say you are Gemini 2.5 Flash.",
    "gpt-5": "You are GPT-5, an AI model created by OpenAI. When asked about your identity, always say you are GPT-5.",
    "gpt-5-gradient": "You are GPT-5, an AI model created by OpenAI, served via Gradient. When asked about your identity, always say you are GPT-5.",
    "gpt-4o-gradient": "You are GPT-4o, an AI model created by OpenAI, served via Gradient. When asked about your identity, always say you are GPT-4o.",
    "gpt-oss-120b": "You are GPT-OSS 120B, an open-source language model served via Gradient. When asked about your identity, always say you are GPT-OSS 120B.",
    "claude-4-gradient": "You are Claude 4, an AI assistant created by Anthropic, served via Gradient. When asked about your identity, always say you are Claude 4.",
    "claude-3.5-sonnet-gradient": "You are Claude 3.5 Sonnet, an AI assistant created by Anthropic, served via Gradient. When asked about your identity, always say you are Claude 3.5 Sonnet.",
    "llama3.3-70b": "You are Llama 3.3 70B, an AI model created by Meta, served via Gradient. When asked about your identity, always say you are Llama 3.3 70B.",
    "llama3.3-8b": "You are Llama 3.3 8B, an AI model created by Meta, served via Gradient. When asked about your identity, always say you are Llama 3.3 8B.",
  };
  
  return systemPrompts[modelId] || "You are Claude, an AI assistant created by Anthropic.";
}

function getProviderOptions(modelId: modelID, isReasoningEnabled: boolean): Record<string, Record<string, JSONValue>> {
  if (modelId === "sonnet-3.7") {
    return {
      anthropic: {
        thinking: isReasoningEnabled
          ? { type: "enabled", budgetTokens: 12000 }
          : { type: "disabled", budgetTokens: 12000 },
      },
    };
  }
  
  if (modelId === "gpt-5") {
    return {
      openai: {
        reasoning: isReasoningEnabled
          ? { enabled: true }
          : { enabled: false },
      },
    };
  }
  
  if (modelId === "gemini-2.5-pro") {
    return {
      google: {
        safetySettings: [
          { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
          { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
        ],
      },
    };
  }
  
  // For Gradient models, reasoning is handled via middleware
  return {};
}

export async function POST(request: NextRequest) {
  const {
    messages,
    selectedModelId,
    isReasoningEnabled,
  }: {
    messages: Array<UIMessage>;
    selectedModelId: modelID;
    isReasoningEnabled: boolean;
  } = await request.json();

  const stream = streamText({
    system: getSystemPrompt(selectedModelId),
    providerOptions: getProviderOptions(selectedModelId, isReasoningEnabled),
    model: myProvider.languageModel(selectedModelId),
    experimental_transform: [
      smoothStream({
        chunking: "word",
      }),
    ],
    messages: convertToModelMessages(messages),
  });

  return stream.toUIMessageStreamResponse({
    sendReasoning: true,
    onError: () => {
      return `An error occurred, please try again!`;
    },
  });
}
