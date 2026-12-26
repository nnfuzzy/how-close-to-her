// Hides which company a passage is about, so that the grader judges the feature
// and not the name. It can't hide everything: a knowing reader may still guess.

const NAMES: Record<
  string,
  { company: string[]; assistant: string[]; own: string[] }
> = {
  anthropic: {
    company: ["Anthropic"],
    assistant: ["Claude\\.ai", "Claude"],
    own: [
      "Claude (?:Code|Cowork|Duet|Design|Desktop|Mobile|Platform|Docs)",
      "(?:Claude )?(?:Opus|Sonnet|Haiku|Fable|Mythos)(?: \\d(?:\\.\\d)?)?",
      "Cowork",
      "Duet",
    ],
  },
  google: {
    company: ["Google DeepMind", "DeepMind", "Google"],
    assistant: ["Gemini"],
    own: [
      "Gemini (?:Live|Spark|Omni|Agent|Robotics|API|Nano|Advanced|Ultra|Pro|Flash)(?: \\d(?:\\.\\d)?)?",
      "Gemini \\d(?:\\.\\d)?(?: (?:Pro|Flash|Ultra|Nano))?",
      "Project (?:Astra|Mariner)",
      "(?:Google )?(?:AI Studio|Vertex AI|AI Mode|NotebookLM|Flow)",
      "Nano Banana(?: Pro)?",
      "Lyria(?: \\d)?",
      "Veo(?: \\d)?",
    ],
  },
  openai: {
    company: ["OpenAI"],
    assistant: ["ChatGPT"],
    own: [
      "ChatGPT (?:Voice|Pulse|Atlas|Agent|agent|Images|Work|Space|Tasks|Health)",
      "GPT(?:[-\u2011][\\w.]+)*(?: (?:Astra|Sol|Terra|Luna|Instant|Pro|Thinking))*",
      "Codex",
      "Sora(?: \\d)?",
      "Operator",
      "Your dots?",
      "your dots?",
      "\\bdots?\\b",
    ],
  },
};

export const PROVIDERS = Object.keys(NAMES);

export function mask(text: string, provider: string): string {
  const swap = (names: string[], by: string, flags = "g") => {
    text = text.replace(new RegExp(names.join("|"), flags), by);
  };
  swap(NAMES[provider].own, "[own product]");
  swap(NAMES[provider].assistant, "[the assistant]", "gi");
  swap(NAMES[provider].company, "[the company]", "gi");
  for (const other of PROVIDERS) {
    if (other === provider) continue;
    swap(
      [...NAMES[other].assistant, ...NAMES[other].company],
      "[another company]",
      "gi",
    );
  }
  return text.replace(
    /\b(?:fable|opus|sonnet|haiku|mythos|cowork|duet|codex|lyria|nano banana|gpt[\w.-]*)\b/gi,
    "[a product]",
  );
}
