import express from "express";
import { exec } from "child_process";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());

// 🔒 Rate limit (important for VPS safety)
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20
});
app.use(limiter);

// 🔐 Simple API key auth
function auth(req, res, next) {
  const key = req.headers["x-api-key"];
  if (key !== process.env.API_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}
app.get('/',(req, res)=>{
    res.send('open code setup running successfully')
})
// 🚀 OpenCode endpoint
app.post("/ai", auth, (req, res) => {
  const prompt = req.body.prompt;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt required" });
  }

  // ⚠️ sanitize basic
  const safePrompt = prompt.replace(/"/g, '\\"');

  exec(`opencode run "${safePrompt}"`, (err, stdout, stderr) => {
    if (err) {
      return res.status(500).json({
        error: stderr || err.message
      });
    }

    res.json({
      result: stdout.trim()
    });
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 OpenCode API running on port ${PORT}`);
});