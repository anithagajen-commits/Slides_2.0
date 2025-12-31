import { transcribeAudio } from "../_core/voiceTranscription";
import { storagePut, storageGet } from "../storage";
import { nanoid } from "nanoid";

/**
 * Handle voice transcription requests
 * Expected: multipart form data with 'audio' field
 */
export async function handleTranscribe(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Get audio file from request
    const audioBuffer = req.body;

    if (!audioBuffer) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    // Upload audio to S3
    const audioKey = `audio/${nanoid()}.webm`;
    const { url: audioUrl } = await storagePut(audioKey, audioBuffer, "audio/webm");

    // Transcribe audio
    const result = await transcribeAudio({
      audioUrl,
      language: "en",
    });

    // Check if transcription was successful
    if ("error" in result) {
      return res.status(400).json({
        error: "Transcription failed",
        details: result.error,
      });
    }

    // Return transcribed text
    return res.json({
      success: true,
      text: result.text,
      language: result.language,
    });
  } catch (error) {
    console.error("Transcription error:", error);
    return res.status(500).json({
      error: "Failed to transcribe audio",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
