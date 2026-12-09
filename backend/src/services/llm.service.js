import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";

export async function requestDiagram(prompt) {
  if (env.llmProvider !== "openai") {
    throw new AppError("LLM provider is not configured.", 500);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.llmTimeoutMs);

  try {
    const response = await fetch(`${env.llmBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.llmApiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: env.llmModel,
        temperature: 0.2,
        max_tokens: env.llmMaxTokens,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You generate DesignMind diagrams. Return exactly one valid JSON object and no Markdown fences or explanation. Use this exact shape: {"schemaVersion":"1.0","id":"unique_diagram_id","title":"Diagram title","description":"Diagram description","diagramType":"flowchart","layout":{"direction":"LR","nodeSpacing":80,"rankSpacing":120},"nodes":[{"id":"start","type":"start","data":{"label":"Start","description":"Optional description","variant":"success"}}],"edges":[{"id":"edge_1","source":"start","target":"next","label":"Optional label","type":"smoothstep","arrow":true}],"viewport":{"x":0,"y":0,"zoom":1}}. Never include node position properties. Every node must have id, type, and data.label. Every edge must have id, source, target, type, and arrow; source and target must exactly match node ids. Keep all ids unique.',
          },
          { role: "user", content: prompt },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      await response.text().catch(() => "");
      throw new AppError("The LLM provider returned an error.", 502);
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      throw new AppError("The LLM provider returned unusable output.", 502);
    }

    return content;
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error?.name === "AbortError") {
      throw new AppError(
        `The LLM provider timed out after ${Math.ceil(env.llmTimeoutMs / 1000)} seconds.`,
        504,
      );
    }
    throw new AppError("Unable to reach the LLM provider.", 502);
  } finally {
    clearTimeout(timeout);
  }
}
