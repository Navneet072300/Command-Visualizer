export type Layer = "CLI" | "Daemon/API" | "Kernel/Runtime";

export type Platform = "Linux" | "macOS" | "Windows";

export interface Step {
  title: string;
  detail: string;
  layer: Layer;
}

export interface Alternative {
  platform: Platform;
  command: string;
  note: string;
}

export interface ExplainResponse {
  summary: string;
  steps: Step[];
  expected_output: string;
  alternatives: Alternative[];
}
