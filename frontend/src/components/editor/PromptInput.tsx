import { useState } from "react";
import { ScanLine, ArrowUpRight, LoaderCircle } from "lucide-react";

export default function PromptInput({
  onGenerate,
  loading,
}: {
  onGenerate: (prompt: string) => void;
  loading: boolean;
}) {
  const [prompt, setPrompt] = useState("");

  const submit = () => {
    if (!prompt.trim() || loading) return;

    onGenerate(prompt.trim());
  };

  return (
    <div className="prompt-input-panel" aria-busy={loading}>
      <div className="prompt-input-heading">
        <ScanLine size={17} aria-hidden="true" />
        <h2 id="studio-prompt-heading">Describe your idea</h2>
      </div>

      <textarea
        aria-labelledby="studio-prompt-heading"
        aria-describedby="studio-prompt-hint"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Example: Map how an order moves from checkout to shipping, including what happens if payment fails."
        rows={4}
      />

      <button className="generate-button" onClick={submit} disabled={!prompt.trim() || loading}>
        {loading ? "Generating..." : "Generate diagram"}
        {loading ? (
          <LoaderCircle className="editor-spin" size={17} aria-hidden="true" />
        ) : (
          <ArrowUpRight size={17} aria-hidden="true" />
        )}
      </button>

      <span className="prompt-hint" id="studio-prompt-hint">
        AI generation is connected to the DesignMind backend.
      </span>
    </div>
  );
}
