import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Home() {
  const [, navigate] = useLocation();
  const { user, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate("/presentations");
    }
  }, [loading, isAuthenticated, navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-black">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center max-w-md">
          <h1 className="text-4xl font-bold text-white mb-4">
            Presentation Creator
          </h1>
          <p className="text-slate-300 mb-8">
            Create professional presentations from voice, text, or files using AI.
            Generate up to 12 slides instantly.
          </p>

          <div className="space-y-4">
            <Button
              onClick={() => window.location.href = getLoginUrl()}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-6"
            >
              Sign In to Get Started
            </Button>

            <div className="text-slate-400 text-sm">
              <p className="mb-4">Features:</p>
              <ul className="space-y-2 text-left">
                <li>✓ Voice recording and transcription</li>
                <li>✓ Text input for detailed content</li>
                <li>✓ File upload (Word, text, email)</li>
                <li>✓ AI-powered slide generation</li>
                <li>✓ Full presentation editor</li>
                <li>✓ Share via email or SharePoint</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
