import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface TextInputProps {
  onSubmit: (content: string) => void;
  isLoading?: boolean;
  placeholder?: string;
}

export function TextInput({
  onSubmit,
  isLoading,
  placeholder = "Describe what you want to present. Include key points, topics, and any specific details...",
}: TextInputProps) {
  const [content, setContent] = useState("");
  const [charCount, setCharCount] = useState(0);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setContent(text);
    setCharCount(text.length);
  };

  const handleSubmit = () => {
    if (content.trim()) {
      onSubmit(content);
    }
  };

  const isValid = content.trim().length > 0;

  return (
    <div className="flex flex-col gap-4 p-6 bg-slate-900 rounded-lg border border-slate-700">
      <h3 className="text-lg font-semibold text-white">Write Your Content</h3>

      <div className="flex flex-col gap-2">
        <Textarea
          value={content}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={isLoading}
          className="min-h-40 bg-slate-800 border-slate-600 text-white placeholder-slate-500 focus:border-emerald-500 focus:ring-emerald-500"
        />

        <div className="flex justify-between items-center text-xs text-slate-400">
          <span>{charCount} characters</span>
          <span>Minimum 10 characters required</span>
        </div>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!isValid || isLoading}
        className="bg-emerald-600 hover:bg-emerald-700 w-full"
      >
        {isLoading ? "Processing..." : "Generate Presentation"}
      </Button>

      <p className="text-sm text-slate-400">
        Be as detailed as possible. Include main topics, key points, and any specific information you want covered in the presentation.
      </p>
    </div>
  );
}
