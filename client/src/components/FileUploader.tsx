import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, File, X } from "lucide-react";

interface FileUploaderProps {
  onFileSelect: (file: File, content: string) => void;
  acceptedFormats?: string[];
  isLoading?: boolean;
}

export function FileUploader({
  onFileSelect,
  acceptedFormats = [".docx", ".txt", ".doc"],
  isLoading,
}: FileUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setIsProcessing(true);

    try {
      let content = "";

      if (file.name.endsWith(".txt")) {
        content = await file.text();
      } else if (file.name.endsWith(".docx") || file.name.endsWith(".doc")) {
        // For DOCX files, we would need a library like docx-parser
        // For now, we'll show a message that it will be processed server-side
        content = `[File: ${file.name}] - Will be processed by server`;
      }

      setFileContent(content);
      onFileSelect(file, content);
    } catch (error) {
      console.error("Error reading file:", error);
      alert("Error reading file. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setFileContent("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-4 p-6 bg-slate-900 rounded-lg border border-slate-700">
      <h3 className="text-lg font-semibold text-white">Upload Meeting Minutes or Email</h3>

      {!selectedFile ? (
        <div className="flex flex-col gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptedFormats.join(",")}
            onChange={handleFileChange}
            disabled={isLoading || isProcessing}
            className="hidden"
          />

          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || isProcessing}
            className="gap-2 bg-blue-600 hover:bg-blue-700 w-full"
          >
            <Upload className="w-4 h-4" />
            {isProcessing ? "Processing..." : "Choose File"}
          </Button>

          <p className="text-sm text-slate-400">
            Supported formats: {acceptedFormats.join(", ")}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between p-3 bg-slate-800 rounded border border-slate-600">
            <div className="flex items-center gap-2">
              <File className="w-4 h-4 text-blue-400" />
              <span className="text-sm text-white truncate">{selectedFile.name}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFile}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {fileContent && (
            <div className="p-3 bg-slate-800 rounded border border-slate-600 max-h-40 overflow-y-auto">
              <p className="text-xs text-slate-300 whitespace-pre-wrap">
                {fileContent.substring(0, 200)}
                {fileContent.length > 200 ? "..." : ""}
              </p>
            </div>
          )}

          <p className="text-xs text-slate-400">
            File ready to process. Continue to generate presentation.
          </p>
        </div>
      )}
    </div>
  );
}
