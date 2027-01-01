import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod/v4";

export const ModelAnswer = z.object({
  covered: z.boolean(),
  rule: z.string(),
  explanation: z.string(),
  source_ids: z.array(z.string()),
  correct_option: z.number().nullable(),
});
export type ModelAnswer = z.infer<typeof ModelAnswer>;

/** Anything that can answer a prompt. Tests pass a stand-in. */
export type AskModel = (system: string, prompt: string) => Promise<ModelAnswer>;

/** The key is read from ANTHROPIC_API_KEY on the server and never leaves it. */
export function createModel(model: string): AskModel {
  const client = new Anthropic({ timeout: 25_000, maxRetries: 1 });
  return async (system, prompt) => {
    const response = await client.beta.messages.parse({
      model,
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      messages: [{ role: "user", content: prompt }],
      output_config: { effort: "low", format: betaZodOutputFormat(ModelAnswer) },
    });
    if (response.stop_reason !== "end_turn" || !response.parsed_output) {
      throw new Error(`No usable answer: ${response.stop_reason}`);
    }
    return response.parsed_output;
  };
}
