import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';
import { GoogleGenAI } from '@google/genai';
import { text } from 'stream/consumers';

const app = express();
const upload = multer(); // <-- wajib untuk handle file
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

//model gemini
const GEMINI_MODEL = "gemini-2.5-flash";

app.use(express.json());

//generate-text
app.post('/generate-text', async (req, res) => {
    const { prompt } = req.body;

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt
        });
        res.status(200).json({ result: response.text });

    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
});

//generate-from-image
app.post('/generate-from-image', upload.single("image"), async (req, res) => {
    const { prompt } = req.body; // <-- sudah benar, TANPA ()
    
    // Pastikan file ada
    if (!req.file) {
        return res.status(400).json({ message: "Image file is required" });
    }

    const base64Image = req.file.buffer.toString("base64");

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                { text: prompt },
                {
                    inlineData: {
                        data: base64Image,
                        mimeType: req.file.mimetype
                    }
                }
            ]
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
});

//generate-from-document
app.post('/generate-from-document', upload.single("document"), async (req, res) => {
    const { prompt } = req.body;

    if (!req.file) {
        return res.status(400).json({ message: "Document file is required" });
    }

    const base64Document = req.file.buffer.toString("base64");

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                {
                    text: prompt ?? "tolong buatkan ringkasan dari dokumen",
                    type: "text"
                },
                {
                    inlineData: {
                        data: base64Document,
                        mimeType: req.file.mimetype
                    }
                }
            ]
        });
        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
});

//generate-from-audio
app.post("/generate-from-audio", upload.single("audio"), async (req, res) => {
    const { prompt } = req.body;
    const base64Audio = req.file.buffer.toString("base64");

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                {text: prompt ?? "tolong buatkan transkip dari rekaman berikut.", type: "text"},
                {inlineData: {data: base64Audio, mimeType: req.file.mimetype}}
            ],
        })

        res.status(200).json({result: response.text})
    } catch (e) {
        console.log(e);
        res.status(500).json({message: e.message});
    }
})


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`server ready on http://localhost:${PORT}`));


