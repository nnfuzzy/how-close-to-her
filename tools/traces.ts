// Shows every search step by step in LangSmith, if LANGSMITH_API_KEY is set. It only
// copies: the files are the record. Without the key nothing is sent.

import { GenAiInstrumentation } from "@genkit-ai/otel";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-proto";
import {
  BatchSpanProcessor,
  NodeTracerProvider,
} from "@opentelemetry/sdk-trace-node";
import { configureInstrumentation, runInNewSpan } from "genkit/tracing";

/** Returns a way to name one piece of work, and a way to send the rest at the end. */
export function traces(project: string) {
  const apiKey = Deno.env.get("LANGSMITH_API_KEY");
  if (!apiKey) {
    return {
      named: <T>(_: string, work: () => Promise<T>) => work(),
      finish: () => Promise.resolve(),
    };
  }
  const endpoint = Deno.env.get("LANGSMITH_ENDPOINT") ??
    "https://aws.api.smith.langchain.com";
  const provider = new NodeTracerProvider({
    spanProcessors: [
      new BatchSpanProcessor(
        new OTLPTraceExporter({
          url: `${endpoint}/otel/v1/traces`,
          headers: { "x-api-key": apiKey, "Langsmith-Project": project },
        }),
      ),
    ],
  });
  provider.register();
  configureInstrumentation(
    new GenAiInstrumentation({
      contentCapturingMode: "SPAN_ONLY",
      emitToolSpans: true,
      emitMetrics: false,
    }),
  );
  return {
    named: <T>(name: string, work: () => Promise<T>) =>
      runInNewSpan({ metadata: { name } }, work),
    finish: () => provider.shutdown(),
  };
}
