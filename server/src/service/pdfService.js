const fs = require("fs");
const { PDFParse } = require("pdf-parse");

/**
 * Extracts plain text from a PDF buffer or file path
 * @param {Buffer|string} input - PDF buffer or path to file
 * @returns {Promise<{ text: string, numPages: number, wordCount: number }>}
 */
const extractTextFromPDF = async (input) => {
    let buffer;
    if (typeof input === "string") {
        buffer = await fs.promises.readFile(input);
    } else if (Buffer.isBuffer(input)) {
        buffer = input;
    } else {
        throw new Error("Invalid input provided to PDF parser");
    }

    let parser;
    try {
        parser = new PDFParse({ data: buffer });
        const result = await parser.getText();
        const rawText = result?.text || "";
        const cleanText = rawText
            .replace(/\r\n/g, "\n")
            .replace(/[ \t]+/g, " ")
            .trim();

        if (!cleanText || cleanText.length < 30) {
            throw new Error(
                "Unable to extract readable text. The uploaded PDF appears to be scanned, image-only, or empty. Please upload a PDF with selectable text."
            );
        }

        const words = cleanText.split(/\s+/).filter(Boolean);

        return {
            text: cleanText,
            numPages: result?.total || 1,
            wordCount: words.length,
        };
    } catch (error) {
        if (error.message && error.message.includes("Unable to extract")) {
            throw error;
        }
        throw new Error(`Failed to parse PDF document: ${error.message}`);
    } finally {
        if (parser && typeof parser.destroy === "function") {
            try {
                await parser.destroy();
            } catch {
                // ignore destructor error
            }
        }
    }
};

module.exports = { extractTextFromPDF };
