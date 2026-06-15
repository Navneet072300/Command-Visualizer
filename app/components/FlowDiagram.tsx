"use client";

import { Step } from "@/app/types";

const LAYER_COLORS: Record<Step["layer"], { fill: string; stroke: string; text: string }> = {
  CLI: { fill: "#1e3a5f", stroke: "#3b82f6", text: "#93c5fd" },
  "Daemon/API": { fill: "#134e4a", stroke: "#14b8a6", text: "#5eead4" },
  "Kernel/Runtime": { fill: "#4c1d2a", stroke: "#f43f5e", text: "#fda4af" },
};

const NODE_W = 260;
const NODE_H = 64;
const GAP = 56;
const ARROW_GAP = 10;
const SVG_PADDING_X = 40;
const SVG_PADDING_Y = 20;

interface Props {
  steps: Step[];
}

export default function FlowDiagram({ steps }: Props) {
  if (!steps.length) return null;

  const svgWidth = NODE_W + SVG_PADDING_X * 2;
  const nodeSpacing = NODE_H + GAP;
  const svgHeight = steps.length * nodeSpacing - GAP + SVG_PADDING_Y * 2;

  const cx = SVG_PADDING_X + NODE_W / 2;

  return (
    <div className="flex justify-center overflow-x-auto">
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="select-none"
        aria-label="Command execution flow diagram"
      >
        <defs>
          {/* Arrow marker per layer */}
          {(["CLI", "Daemon/API", "Kernel/Runtime"] as Step["layer"][]).map((layer) => (
            <marker
              key={layer}
              id={`arrow-${layer.replace("/", "-")}`}
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path
                d="M0,0 L0,6 L8,3 z"
                fill={LAYER_COLORS[layer].stroke}
              />
            </marker>
          ))}
        </defs>

        {steps.map((step, i) => {
          const y = SVG_PADDING_Y + i * nodeSpacing;
          const colors = LAYER_COLORS[step.layer];

          const labelMaxChars = 28;
          const label =
            step.title.length > labelMaxChars
              ? step.title.slice(0, labelMaxChars - 1) + "…"
              : step.title;

          return (
            <g key={i}>
              {/* Connector arrow from previous step */}
              {i > 0 && (() => {
                const prevLayer = steps[i - 1].layer;
                const prevColors = LAYER_COLORS[prevLayer];
                const arrowY1 = SVG_PADDING_Y + (i - 1) * nodeSpacing + NODE_H + ARROW_GAP;
                const arrowY2 = y - ARROW_GAP;
                return (
                  <line
                    x1={cx}
                    y1={arrowY1}
                    x2={cx}
                    y2={arrowY2}
                    stroke={prevColors.stroke}
                    strokeWidth="2"
                    strokeDasharray="4 3"
                    markerEnd={`url(#arrow-${prevLayer.replace("/", "-")})`}
                  />
                );
              })()}

              {/* Node box */}
              <rect
                x={SVG_PADDING_X}
                y={y}
                width={NODE_W}
                height={NODE_H}
                rx="10"
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth="1.5"
              />

              {/* Step number circle */}
              <circle cx={SVG_PADDING_X + 26} cy={y + NODE_H / 2} r="12" fill={colors.stroke} />
              <text
                x={SVG_PADDING_X + 26}
                y={y + NODE_H / 2 + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="11"
                fontWeight="700"
                fill="#fff"
              >
                {i + 1}
              </text>

              {/* Step title */}
              <text
                x={SVG_PADDING_X + 50}
                y={y + NODE_H / 2 - 8}
                fontSize="12"
                fontWeight="600"
                fill={colors.text}
              >
                {label}
              </text>

              {/* Layer badge text */}
              <text
                x={SVG_PADDING_X + 50}
                y={y + NODE_H / 2 + 10}
                fontSize="10"
                fill={colors.stroke}
                opacity="0.85"
              >
                {step.layer}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
