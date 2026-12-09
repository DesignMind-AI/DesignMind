export function stripMarkdownFences(text) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

export function parseLlmDiagram(rawText) {
  if (typeof rawText !== "string" || !rawText.trim()) {
    throw new Error("The LLM returned an empty response.");
  }

  const text = stripMarkdownFences(rawText);
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("The LLM response was not valid JSON.");
  }

  const candidates = [
    parsed,
    parsed?.diagram,
    parsed?.data?.diagram,
    parsed?.data,
  ];
  const diagram = candidates.find(
    (value) => value && typeof value === "object" && Array.isArray(value.nodes),
  );
  if (!diagram) {
    throw new Error("The LLM response did not contain a diagram object.");
  }

  return JSON.parse(JSON.stringify(diagram));
}

export function normalizeDiagram(diagram) {
  const layout =
    typeof diagram.layout === "string"
      ? {
          direction:
            diagram.layout === "vertical"
              ? "TB"
              : diagram.layout === "horizontal"
                ? "LR"
                : ["LR", "RL", "TB", "BT"].includes(diagram.layout)
                  ? diagram.layout
                  : "LR",
          nodeSpacing: 80,
          rankSpacing: 120,
        }
      : {
          direction: diagram.layout?.direction ?? "LR",
          nodeSpacing: diagram.layout?.nodeSpacing ?? 80,
          rankSpacing: diagram.layout?.rankSpacing ?? 120,
        };

  const nodes = (Array.isArray(diagram.nodes) ? diagram.nodes : []).map(
    (node, index) => {
      const id = String(node.id ?? node.key ?? `node_${index + 1}`).trim();
      const data =
        node.data && typeof node.data === "object"
          ? node.data
          : {
              label: node.label ?? node.name ?? id,
              ...(node.description ? { description: node.description } : {}),
              ...(node.variant ? { variant: node.variant } : {}),
            };

      return {
        id,
        type: String(node.type ?? "process"),
        data: {
          label: String(data.label ?? data.name ?? id).trim(),
          ...(data.description !== undefined
            ? { description: String(data.description) }
            : {}),
          ...(data.variant !== undefined
            ? { variant: String(data.variant) }
            : {}),
        },
      };
    },
  );

  const edges = (Array.isArray(diagram.edges) ? diagram.edges : []).map(
    (edge, index) => ({
      id: String(edge.id ?? `edge_${index + 1}`).trim(),
      source: String(edge.source ?? edge.from).trim(),
      target: String(edge.target ?? edge.to).trim(),
      ...(edge.label !== undefined ? { label: String(edge.label) } : {}),
      type: String(edge.type ?? "smoothstep"),
      arrow: typeof edge.arrow === "boolean" ? edge.arrow : true,
    }),
  );

  return {
    schemaVersion: String(diagram.schemaVersion ?? "1.0"),
    id: String(diagram.id ?? `diagram_${Date.now()}`).trim(),
    title: String(diagram.title ?? "Generated Diagram").trim(),
    description: String(diagram.description ?? ""),
    diagramType: String(diagram.diagramType ?? "flowchart"),
    layout,
    nodes,
    edges,
    ...(diagram.viewport && typeof diagram.viewport === "object"
      ? {
          viewport: {
            x: Number(diagram.viewport.x ?? 0),
            y: Number(diagram.viewport.y ?? 0),
            zoom: Number(diagram.viewport.zoom ?? 1),
          },
        }
      : {}),
  };
}

export function removeNodePositions(diagram) {
  return {
    ...diagram,
    nodes: diagram.nodes.map(({ position, ...node }) => node),
  };
}
