export type Layer = "CLI" | "Daemon/API" | "Kernel/Runtime";

export interface Step {
  title: string;
  detail: string;
  layer: Layer;
}

export interface ExplainResponse {
  summary: string;
  steps: Step[];
}
