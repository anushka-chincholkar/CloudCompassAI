import express from "express";
import { createServer as createViteServer } from "vite";
import { Resend } from 'resend';
import dotenv from 'dotenv';
import { marked } from 'marked';

dotenv.config();

let resendClient: Resend | null = null;

function getResendClient() {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY is not defined in environment variables.");
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.post("/api/send-report", async (req, res) => {
    const { email, report, projectName } = req.body;

    if (!email || !report) {
      return res.status(400).json({ error: "Email and report content are required" });
    }

    try {
      const resend = getResendClient();
      const htmlReport = await marked.parse(report);
      
      const { data, error } = await resend.emails.send({
        from: 'Cloud Compass <onboarding@resend.dev>',
        to: [email],
        subject: `Cloud Plan Report: ${projectName || 'Your Project'}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #18181b; line-height: 1.6;">
            <h1 style="color: #18181b; border-bottom: 2px solid #e4e4e7; padding-bottom: 10px;">Cloud Plan Report</h1>
            <p>Here is your generated cloud strategy report from Cloud Compass.</p>
            <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; border: 1px solid #e4e4e7;">
              ${htmlReport}
            </div>
            <hr style="border: 0; border-top: 1px solid #e4e4e7; margin: 30px 0;" />
            <p style="font-size: 12px; color: #71717a; text-align: center;">
              © 2026 Cloud Compass AI. All rights reserved.
            </p>
          </div>
        `,
      });

      if (error) {
        console.error("Resend error:", error);
        return res.status(500).json({ error: error.message });
      }

      res.json({ success: true, data });
    } catch (err) {
      console.error("Server error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve static files from dist
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
