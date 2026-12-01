#  CodeMeet

## AI-POWERED COLLABORATIVE TECHNICAL INTERVIEW PLATFORM

> **"Smarter Interviews, Better Developers."**

##  What is CodeMeet?

CodeMeet is an integrated platform for conducting, practicing, and evaluating technical interviews through real-time collaboration and AI-powered interview assistance .

##  Team : NAVAYUG

**CodeMeet** is developed by **Team NAVAYUG** with the vision of transforming the traditional technical interview experience through **real-time collaboration and Artificial Intelligence**.

## AI Mock Interview setup

The AI interview feature uses the existing CodeMeet cookie-based login, MongoDB, and a server-side Gemini API key.

1. Start MongoDB and configure `server/.env`:

   ```env
   MONGO_URI=<your MongoDB connection string>
   JWT_SECRET=<your JWT signing secret>
   CLIENT_URL=http://localhost:5173
   GEMINI_API_KEY=<your Gemini API key>
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```

   `GEMINI_MODEL` is optional. Keep the Gemini key on the server and never add real credentials to source control.
2. Set `client/.env` to the backend API URL if it is not already configured:

   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

3. In separate terminals, run `npm install` and `npm run dev` from `server/`, then `npm install` and `npm run dev` from `client/`.
4. Sign in, open **AI Interview**, upload a text-based PDF (up to 5 MB), optionally analyze it, configure the interview, submit answers, then end the session to view its report.

Protected API endpoints are mounted under `/api/resumes` and `/api/interviews`. Resume routes include upload, analysis, listing, retrieval, and deletion. Interview routes include creation/question generation, history/retrieval, answer evaluation, final report submission, and deletion.

Frontend checks: run `npm run lint` and `npm run build` from `client/`.

## Team-Members

01 - Rohit Singh
02 - Nand Gopal Sharma
---