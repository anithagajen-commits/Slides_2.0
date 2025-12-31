import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { TextInput } from "@/components/TextInput";
import { FileUploader } from "@/components/FileUploader";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";

export default function CreatePresentation() {
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("text");
  const [isLoading, setIsLoading] = useState(false);
  const createMutation = trpc.presentations.create.useMutation();

  const handleVoiceCapture = async (blob: Blob) => {
    setIsLoading(true);
    try {
      // Create presentation first
      const presentation = await createMutation.mutateAsync({
        title: `Presentation - ${new Date().toLocaleDateString()}`,
        inputType: "voice",
        inputContent: "[Processing voice...]",
      });

      // Upload audio to server for transcription
      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: blob,
        headers: {
          "Content-Type": "audio/webm",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to transcribe audio");
      }

      const { text } = await response.json();

      // Generate slides from transcribed text
      const genMutation = trpc.generation.generatePresentation.useMutation();
      await new Promise((resolve, reject) => {
        genMutation.mutate(
          {
            presentationId: presentation.id,
            content: text,
            contentType: "voice",
          },
          {
            onSuccess: resolve,
            onError: reject,
          }
        );
      });

      toast.success("Presentation created from voice!");
      navigate(`/presentations/${presentation.id}`);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to process voice. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTextSubmit = async (content: string) => {
    setIsLoading(true);
    try {
      // Create presentation first
      const presentation = await createMutation.mutateAsync({
        title: `Presentation - ${new Date().toLocaleDateString()}`,
        inputType: "text",
        inputContent: content,
      });

      // Generate slides from text
      const genMutation = trpc.generation.generatePresentation.useMutation();
      await new Promise((resolve, reject) => {
        genMutation.mutate(
          {
            presentationId: presentation.id,
            content: content,
            contentType: "text",
          },
          {
            onSuccess: resolve,
            onError: reject,
          }
        );
      });

      toast.success("Presentation created!");
      navigate(`/presentations/${presentation.id}`);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to create presentation. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = async (file: File, content: string) => {
    setIsLoading(true);
    try {
      // Create presentation first
      const presentation = await createMutation.mutateAsync({
        title: `Presentation - ${new Date().toLocaleDateString()}`,
        inputType: "file",
        inputContent: content,
      });

      // Upload file to server
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/parse-file", {
        method: "POST",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to parse file");
      }

      const { text } = await response.json();

      // Generate slides from parsed content
      const genMutation = trpc.generation.generatePresentation.useMutation();
      await new Promise((resolve, reject) => {
        genMutation.mutate(
          {
            presentationId: presentation.id,
            content: text,
            contentType: "file",
          },
          {
            onSuccess: resolve,
            onError: reject,
          }
        );
      });

      toast.success("Presentation created from file!");
      navigate(`/presentations/${presentation.id}`);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to process file. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/presentations")}
            className="text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-3xl font-bold text-white">Create New Presentation</h1>
        </div>

        {/* Input Method Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-slate-800 border border-slate-700">
            <TabsTrigger value="text" className="data-[state=active]:bg-emerald-600">
              Text
            </TabsTrigger>
            <TabsTrigger value="voice" className="data-[state=active]:bg-emerald-600">
              Voice
            </TabsTrigger>
            <TabsTrigger value="file" className="data-[state=active]:bg-emerald-600">
              File
            </TabsTrigger>
          </TabsList>

          <div className="mt-8">
            <TabsContent value="text">
              <TextInput
                onSubmit={handleTextSubmit}
                isLoading={isLoading}
              />
            </TabsContent>

            <TabsContent value="voice">
              <VoiceRecorder
                onAudioCapture={handleVoiceCapture}
                isLoading={isLoading}
              />
            </TabsContent>

            <TabsContent value="file">
              <FileUploader
                onFileSelect={handleFileSelect}
                isLoading={isLoading}
              />
            </TabsContent>
          </div>
        </Tabs>

        {/* Info Section */}
        <div className="mt-12 p-6 bg-slate-900 rounded-lg border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-4">Tips for Best Results</h3>
          <ul className="space-y-2 text-slate-300 text-sm">
            <li>• <strong>Text:</strong> Be detailed and include all key points you want covered</li>
            <li>• <strong>Voice:</strong> Speak clearly and naturally, as if explaining to a colleague</li>
            <li>• <strong>File:</strong> Upload meeting minutes or notes in Word or text format</li>
            <li>• Presentations will be generated with a maximum of 12 slides</li>
            <li>• You can edit and customize all slides after generation</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
