# Multi-Agent Project Tracker (Next.js + Tailwind)

## Deploy
1. Push this repo to GitHub.
2. Connect repo to Vercel.
3. (Optional) Set environment variable `MONGODB_URI` in Vercel for persistent storage (MongoDB Atlas free tier).
4. Deploy — Vercel will install dependencies and publish.

## Notes
- If `MONGODB_URI` is not provided, the app runs in demo/mock mode (in-memory).
- API routes implement lightweight agent logic (assignment suggestion, naive escalation checks).
