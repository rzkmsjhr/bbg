export type AiProviderId = 'gemini' | 'claude';

export interface AiProvider {
  id: AiProviderId;
  /** Shown in the Copilot bar and the CLI, e.g. "Claude". */
  label: string;
  model: string;
  /** Name of the env var holding the key, for error messages. */
  keyEnv: string;
  isConfigured(): boolean;
  /** Send one system + user prompt and return the reply text (expected to be JSON). */
  generate(args: { system: string; prompt: string; json: boolean }): Promise<string>;
}
