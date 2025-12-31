import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Save, Share2, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function PresentationEditor({ params }: { params: { id: string } }) {
  const id = params.id;
  const [, navigate] = useLocation();
  const presentationId = id ? parseInt(id) : null;

  const { data, isLoading } = trpc.presentations.get.useQuery(
    { id: presentationId! },
    { enabled: !!presentationId }
  );

  const [title, setTitle] = useState("");
  const [editingSlideId, setEditingSlideId] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState("");

  const updateMutation = trpc.presentations.update.useMutation();
  const updateSlideMutation = trpc.slides.update.useMutation();

  const handleSavePresentation = async () => {
    if (!presentationId) return;

    try {
      await updateMutation.mutateAsync({
        id: presentationId,
        title,
      });
      toast.success("Presentation saved");
    } catch (error) {
      toast.error("Failed to save presentation");
    }
  };

  const handleSaveSlide = async (slideId: number) => {
    try {
      await updateSlideMutation.mutateAsync({
        id: slideId,
        content: editingContent,
      });
      setEditingSlideId(null);
      toast.success("Slide saved");
    } catch (error) {
      toast.error("Failed to save slide");
    }
  };

  const handleShare = () => {
    if (!presentationId) return;
    navigate(`/presentations/${presentationId}/share`);
  };

  const handleDownload = async () => {
    if (!presentationId) return;
    // This will be implemented to generate PPTX file
    toast.info("Download feature coming soon");
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-black">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!data?.presentation) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Presentation not found</h1>
          <Button onClick={() => navigate("/")} className="bg-emerald-600 hover:bg-emerald-700">
            Back to Presentations
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="text-slate-400 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-bold text-white">Edit Presentation</h1>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleDownload}
              variant="outline"
              className="gap-2 border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              <Download className="w-4 h-4" />
              Download
            </Button>
            <Button
              onClick={handleShare}
              className="gap-2 bg-blue-600 hover:bg-blue-700"
            >
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          </div>
        </div>

        {/* Presentation Title */}
        <Card className="bg-slate-900 border-slate-700 mb-8">
          <CardHeader>
            <CardTitle className="text-white">Presentation Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-300">Title</label>
              <Input
                value={title || data.presentation.title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2 bg-slate-800 border-slate-600 text-white"
              />
            </div>

            <Button
              onClick={handleSavePresentation}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </Button>
          </CardContent>
        </Card>

        {/* Slides */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white">Slides ({data.slides.length})</h2>

          {data.slides.map((slide, index) => (
            <Card
              key={slide.id}
              className="bg-slate-900 border-slate-700"
            >
              <CardHeader>
                <CardTitle className="text-white">
                  Slide {index + 1}: {slide.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {editingSlideId === slide.id ? (
                  <>
                    <Textarea
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      className="min-h-32 bg-slate-800 border-slate-600 text-white"
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleSaveSlide(slide.id)}
                        className="gap-2 bg-emerald-600 hover:bg-emerald-700"
                      >
                        <Save className="w-4 h-4" />
                        Save
                      </Button>
                      <Button
                        onClick={() => setEditingSlideId(null)}
                        variant="outline"
                        className="border-slate-600 text-slate-300 hover:bg-slate-800"
                      >
                        Cancel
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-slate-300 whitespace-pre-wrap">
                      {slide.content}
                    </p>
                    <Button
                      onClick={() => {
                        setEditingSlideId(slide.id);
                        setEditingContent(slide.content || "");
                      }}
                      variant="outline"
                      className="border-slate-600 text-slate-300 hover:bg-slate-800"
                    >
                      Edit
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
