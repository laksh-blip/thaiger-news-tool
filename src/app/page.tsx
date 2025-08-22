"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type RewriteSettings = {
  temperature: number;
  targetWordCount: number | null;
};

const defaultSettings: RewriteSettings = {
  temperature: 0.3,
  targetWordCount: null,
};

export default function Home() {
  const [competitorUrl, setCompetitorUrl] = useState("");
  const [rewrittenArticle, setRewrittenArticle] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [settings, setSettings] = useState<RewriteSettings>(() => {
    try {
      const saved = localStorage.getItem("thaiger_settings");
      return saved ? (JSON.parse(saved) as RewriteSettings) : defaultSettings;
    } catch {
      return defaultSettings;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("thaiger_settings", JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  const canRewrite = useMemo(() => competitorUrl.trim().length > 0 && !isLoading, [competitorUrl, isLoading]);

  const handleCopy = useCallback(async () => {
    if (!rewrittenArticle) return;
    await navigator.clipboard.writeText(rewrittenArticle);
  }, [rewrittenArticle]);

  const handleExport = useCallback(() => {
    if (!rewrittenArticle) return;
    const blob = new Blob([rewrittenArticle], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "thaiger-article.txt";
    a.click();
    URL.revokeObjectURL(url);
  }, [rewrittenArticle]);

  const handleExportToDocs = useCallback(async () => {
    if (!rewrittenArticle) return;
    
    try {
      const response = await fetch("https://thaiger.app.n8n.cloud/webhook/688a1713-72d3-492e-aa51-fd9da5e6a620", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          article: rewrittenArticle,
          sourceUrl: competitorUrl,
          timestamp: new Date().toISOString()
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Export to docs failed: ${response.status} ${response.statusText}`);
      }
      
      // Show success message or handle response as needed
      alert("Article successfully exported to docs!");
      
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to export to docs";
      alert(`Error: ${message}`);
    }
  }, [rewrittenArticle, competitorUrl]);

  const rewriteArticle = useCallback(async () => {
    setErrorMessage(null);
    setIsLoading(true);
    setRewrittenArticle("");
    
    try {
      const response = await fetch("https://thaiger.app.n8n.cloud/webhook/9b83a24a-f6a5-4f48-9d3f-58e49f50b35c", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: competitorUrl,
          settings: settings
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Webhook request failed: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Extract and format the article content from the response
      let articleText = '';
      
      if (data.article) {
        articleText = data.article;
      } else if (data.content) {
        articleText = data.content;
      } else if (data.text) {
        articleText = data.text;
      } else if (data.result && data.result.article) {
        articleText = data.result.article;
      } else if (data.result && data.result.content) {
        articleText = data.result.content;
      } else if (data.result && data.result.text) {
        articleText = data.result.text;
      } else if (typeof data === 'string') {
        articleText = data;
      } else {
        // If it's a complex object, try to find the main content
        // Look for common fields that might contain the article
        const possibleFields = ['article', 'content', 'text', 'body', 'summary', 'output'];
        for (const field of possibleFields) {
          if (data[field]) {
            articleText = data[field];
            break;
          }
        }
        
        // If still no content found, show formatted JSON for debugging
        if (!articleText) {
          articleText = `Response received but no article content found. Response structure:\n\n${JSON.stringify(data, null, 2)}`;
        }
      }
      
      // Keep the original formatting and line breaks as intended
      setRewrittenArticle(articleText);
      
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to connect to webhook";
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }, [competitorUrl, settings]);

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <div className="w-full bg-black text-white border-b border-black/10">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-md bg-yellow-400 text-black grid place-items-center font-bold text-lg">T</div>
            <div className="leading-tight">
              <div className="font-semibold text-lg">Thaiger News Tool</div>
              <div className="text-xs text-white/70">Internal Article Rewriting Assistant</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-secondary" onClick={() => setIsSettingsOpen(true)}>Settings</button>
            <button className="btn-secondary" onClick={() => setIsHelpOpen(true)}>Help</button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Panel - Input */}
          <section className="card p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold text-lg">Competitor Article URL</h2>
              <span className="text-xs text-black/50 bg-gray-100 px-2 py-1 rounded">Input</span>
            </div>
            <div className="relative">
              <input
                type="url"
                placeholder="https://example.com/news/story"
                className="w-full rounded-md border border-gray-300 px-3 py-2 pl-10 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400"
                value={competitorUrl}
                onChange={(e) => setCompetitorUrl(e.target.value)}
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                🔗
              </div>
            </div>
            <div className="mt-4">
              <button className="btn-primary w-full py-3" disabled={!canRewrite} onClick={rewriteArticle}>
                {isLoading ? "Rewriting..." : "Rewrite to Thaiger Style"}
              </button>
            </div>
            {errorMessage && (
              <p className="mt-3 text-sm text-red-600">{errorMessage}</p>
            )}
          </section>

          {/* Right Panel - Output */}
          <section className="card p-0 flex flex-col">
            <div className="px-4 pt-4 pb-2 bg-yellow-50/50 rounded-t-lg border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-semibold text-lg">Thaiger News Article</h2>
              <span className="text-xs text-black/60 bg-yellow-200 px-2 py-1 rounded">Output</span>
            </div>
            <textarea
              placeholder="Rewritten article will appear here..."
              className="min-h-[480px] flex-1 w-full resize-none p-4 rounded-b-lg outline-none border-0 focus:ring-0"
              value={rewrittenArticle}
              onChange={(e) => setRewrittenArticle(e.target.value)}
            />
            <div className="flex gap-2 p-4 border-t border-gray-200">
              <button className="btn-secondary" onClick={handleCopy} disabled={!rewrittenArticle}>
                📋 Copy Article
              </button>
              <button className="btn-secondary" onClick={handleExport} disabled={!rewrittenArticle}>
                💾 Export
              </button>
              <button className="btn-primary" onClick={handleExportToDocs} disabled={!rewrittenArticle}>
                📄 Export to Docs
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/40 grid place-items-center p-4 z-50" onClick={() => setIsSettingsOpen(false)}>
          <div className="card w-full max-w-md p-4 bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Settings</h3>
              <button className="btn-secondary px-2 py-1" onClick={() => setIsSettingsOpen(false)}>Close</button>
            </div>
            <div className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium">Creativity (temperature)</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={settings.temperature}
                  onChange={(e) => setSettings((s) => ({ ...s, temperature: parseFloat(e.target.value) }))}
                  className="w-full"
                />
                <span className="text-xs text-black/60">{settings.temperature.toFixed(2)}</span>
              </label>
              <label className="block">
                <span className="text-sm font-medium">Target word count (optional)</span>
                <input
                  type="number"
                  min={200}
                  placeholder="e.g. 600"
                  className="mt-1 w-full rounded-md border border-black/15 px-3 py-2"
                  value={settings.targetWordCount ?? ""}
                  onChange={(e) => setSettings((s) => ({ ...s, targetWordCount: e.target.value ? parseInt(e.target.value) : null }))}
                />
              </label>
            </div>
            <div className="mt-4 flex justify-end">
              <button className="btn-primary" onClick={() => setIsSettingsOpen(false)}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 bg-black/40 grid place-items-center p-4 z-50" onClick={() => setIsHelpOpen(false)}>
          <div className="card w-full max-w-md p-4 bg-white" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Help</h3>
              <button className="btn-secondary px-2 py-1" onClick={() => setIsHelpOpen(false)}>Close</button>
            </div>
            <ol className="list-decimal list-inside space-y-2 text-sm">
              <li>Paste a competitor article URL in the left panel.</li>
              <li>Click <span className="font-semibold">Rewrite to Thaiger Style</span>.</li>
              <li>Copy or export the output from the right panel.</li>
            </ol>
          </div>
        </div>
      )}
    </main>
  );
}
