
import { useState } from "react";
import { Sparkles, ArrowUp } from "lucide-react";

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
    <div className="prompt-input-panel">
      <div className="prompt-input-heading">
        <Sparkles size={18} />
        <strong>Describe your idea</strong>
      </div>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Example: Create a user authentication system with login, API, database and JWT validation..."
        rows={4}
      />

      <button
        className="generate-button"
        onClick={submit}
        disabled={!prompt.trim() || loading}
      >
        {loading ? "Generating..." : "Generate diagram"}
        <ArrowUp size={17} />
      </button>

      <span className="prompt-hint">
        Currently using sample diagram data. AI generation will be connected later.
      </span>
    </div>
  );
}
