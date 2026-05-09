import { useState, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { UploadCloud, ImageIcon, X } from "lucide-react";
import { BoundingBox } from "@/types/response/bounding-box";
import { Detection } from "@/types/response/detection";
import { AnalysisResult } from "@/types/response/analysis-result";
import { ModelName } from "@/types/model-names";
import DetectionCanvas from "@/components/DetectionCanvas";

function SecondPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setIsLoading] = useState(false);

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const loadFile = (file: File) => {
    const url = URL.createObjectURL(file);
    setFile(file);
    setPreview(url);
    setResults(null);
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    loadFile(file);
  };

  const analyzeImage = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    setResults(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`http://localhost:8000/analyze`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error(`Server Error: ${response.status}`);
      const data: AnalysisResult = await response.json();
      console.log(data);
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown Error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) loadFile(file);
  };

  const clearImage = () => {
    setFile(null);
    setPreview(null);
    setResults(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="flex h-full flex-col gap-4 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold">Analyze Image</h1>
        <p className="text-muted-foreground text-sm">
          Upload an image to scan for prohibited items
        </p>
      </div>

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        hidden
      />

      {!preview ? (
        <div
          onClick={handleButtonClick}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-1 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed transition-colors ${
            dragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/40"
          }`}
        >
          <div className="bg-muted flex h-14 w-14 items-center justify-center rounded-full">
            <UploadCloud className="text-muted-foreground h-7 w-7" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">Click or drag & drop an image</p>
            <p className="text-muted-foreground text-xs">
              PNG, JPG, WEBP supported
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-4 overflow-hidden">
          <div className="bg-muted/20 relative flex-1 overflow-hidden rounded-xl border">
            {results ? (
              <DetectionCanvas
                imageURL={preview}
                detections={results.detections}
              />
            ) : (
              <img
                src={preview}
                alt="Uploaded preview"
                className="h-full w-full object-contain"
              />
            )}
            <button
              onClick={clearImage}
              className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="bg-muted/20 rounded-xl border p-4">
            {error ? (
              <p className="text-destructive text-sm">{error}</p>
            ) : loading ? (
              <p className="text-muted-foreground text-sm">Analyzing…</p>
            ) : results ? (
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs">Detections</p>
                    <p className="font-semibold">{results.detection_count}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Model</p>
                    <p className="font-semibold">{results.model_used}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs">Inference</p>
                    <p className="font-semibold">
                      {results.inference_time_ms.toFixed(0)} ms
                    </p>
                  </div>
                </div>

                {results.detections.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    {results.detections.map((d, i) => (
                      <div
                        key={i}
                        className="bg-background flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                      >
                        <span className="font-medium">{d.class}</span>
                        <span className="text-muted-foreground text-xs">
                          {(d.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-muted-foreground flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                <p className="text-sm">
                  Results will appear here after analysis
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <Button
        className="w-full"
        onClick={analyzeImage}
        disabled={!file || loading}
      >
        {loading ? "Analyzing…" : "Analyze Image"}
      </Button>
    </div>
  );
}

export const Route = createFileRoute("/second")({
  component: SecondPage,
});
