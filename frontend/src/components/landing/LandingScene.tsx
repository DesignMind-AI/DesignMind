import { Braces, GitBranch, Layers3 } from "lucide-react";
import { useState } from "react";

const samples = [
  {
    name: "Flowchart",
    icon: GitBranch,
    title: "Account onboarding",
    nodes: ["Create account", "Email verified?", "Open workspace"],
    prompt: "Map onboarding and show what happens if someone hasn’t verified their email.",
  },
  {
    name: "UML",
    icon: Braces,
    title: "Workspace relationships",
    nodes: ["User", "Membership", "Workspace"],
    prompt: "Show how users and workspaces relate through memberships.",
  },
  {
    name: "Architecture",
    icon: Layers3,
    title: "Application architecture",
    nodes: ["Web client", "Application API", "Database"],
    prompt: "Show how the web client, application API, and database connect.",
  },
];

export function DiagramSample({
  nodes,
  kind = "linear",
}: {
  nodes: string[];
  kind?: "linear" | "branch" | "uml";
}) {
  return (
    <ol className={`dm-diagram dm-diagram-${kind}`}>
      {nodes.map((node, index) => (
        <li className="dm-node" key={node}>
          <span className="dm-node-note">
            {kind === "uml" ? "Class" : ["01 / Input", "02 / Process", "03 / Output"][index]}
          </span>
          <strong>{node}</strong>
          {kind === "uml" && (
            <small>{["+ id: UUID", "+ role: string", "+ name: string"][index]}</small>
          )}
          {kind === "branch" && index === 2 && <span className="dm-edge-label">Yes</span>}
        </li>
      ))}
      {kind === "branch" && (
        <li className="dm-node dm-branch">
          <span className="dm-edge-label">No</span>
          <span className="dm-node-note">Retry</span>
          <strong>Resend verification</strong>
        </li>
      )}
    </ol>
  );
}

export default function LandingScene() {
  const [active, setActive] = useState(0);
  const sample = samples[active];

  return (
    <figure className="dm-preview">
      <figcaption className="dm-preview-caption">
        <span className="dm-mono">
          <span className="dm-registration" aria-hidden="true">
            ⊕
          </span>{" "}
          Prompt to diagram
        </span>
        <div role="group" aria-label="Choose an example output">
          {samples.map(({ name, icon: Icon }, index) => (
            <button
              type="button"
              key={name}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
            >
              <Icon size={15} aria-hidden="true" />
              {name}
            </button>
          ))}
        </div>
      </figcaption>
      <div className="dm-drawing" aria-live="polite" aria-atomic="true">
        <div className="dm-prompt">
          <span className="dm-mono">Input / Example prompt</span>
          <blockquote>“{sample.prompt}”</blockquote>
          <span className="dm-prompt-arrow" aria-hidden="true">
            ↗
          </span>
        </div>
        <div className="dm-canvas">
          <div className="dm-drawing-label">
            <span className="dm-mono">Output / {sample.title}</span>
            <span aria-hidden="true">⊕</span>
          </div>
          <DiagramSample
            key={sample.name}
            nodes={sample.nodes}
            kind={active === 0 ? "branch" : active === 1 ? "uml" : "linear"}
          />
        </div>
      </div>
    </figure>
  );
}
