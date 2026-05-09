import { Button } from "@/components/ui/button";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex h-full w-full max-w-2xl flex-col items-center justify-center gap-[clamp(1rem,4vh,2.5rem)] overflow-hidden p-[clamp(1rem,4vw,2.5rem)]">
      <img
        src="/anomaly_detector_logo.png"
        alt="AnomalyLens logo"
        className="aspect-square w-auto max-h-[min(55vh,500px)] max-w-full shrink object-contain"
      />

      <div className="flex shrink-0 flex-col items-center gap-1 text-center">
        <h1 className="text-[clamp(2rem,7vw,3.5rem)] font-bold leading-tight tracking-tight">
          AnomalyLens
        </h1>
        <p className="text-muted-foreground text-[clamp(0.875rem,2.2vw,1.125rem)]">
          Prohibited Items Detector
        </p>
      </div>

      <Button
        size="lg"
        className="w-full max-w-sm shrink-0"
        onClick={() => navigate({ to: "/second" })}
      >
        Get Started
      </Button>
    </div>
  );
}

export const Route = createFileRoute("/")({
  component: HomePage,
});
