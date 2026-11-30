// The backend serves this folder, so the API is on the SAME origin: leave API_BASE empty.
// Only if the frontend is hosted somewhere else (VS Code Live Server on :5500, Hostinger, Netlify),
// set it to the backend URL, e.g. "http://localhost:8000" or "https://shortlist-api.onrender.com".
// For Supabase auth when frontend is hosted separately, set SUPABASE_URL and SUPABASE_ANON_KEY here
// (otherwise they are read automatically from /api/health when configured on the server).
window.SHORTLIST = {
  API_BASE: "",
  APP_NAME: "Shortlist",
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
};
