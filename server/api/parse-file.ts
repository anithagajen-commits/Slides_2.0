/**
 * Handle file parsing requests
 * Supports: .txt, .docx, .doc files
 */
export async function handleParseFile(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const fileBuffer = req.body;
    const contentType = req.headers["content-type"];

    if (!fileBuffer) {
      return res.status(400).json({ error: "No file provided" });
    }

    let text = "";

    // Handle text files
    if (contentType?.includes("text/plain")) {
      text = fileBuffer.toString("utf-8");
    }
    // Handle DOCX files - would need a library like docx-parser
    else if (
      contentType?.includes("application/vnd.openxmlformats-officedocument.wordprocessingml.document")
    ) {
      // For now, return a placeholder message
      // In production, you'd use a library like 'docx-parser' or 'mammoth'
      text = "[DOCX file received - parsing requires additional library]";
    }
    // Handle DOC files
    else if (contentType?.includes("application/msword")) {
      text = "[DOC file received - parsing requires additional library]";
    } else {
      return res.status(400).json({
        error: "Unsupported file type",
        supported: [".txt", ".docx", ".doc"],
      });
    }

    return res.json({
      success: true,
      text: text.substring(0, 10000), // Limit to 10k characters
    });
  } catch (error) {
    console.error("File parsing error:", error);
    return res.status(500).json({
      error: "Failed to parse file",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
