/// <reference lib="dom" />

declare const process: { env: Record<string, string | undefined> };

type VercelRequest = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
};
type VercelResponse = {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
};

type FirebaseAccount = { localId?: string; email?: string; emailVerified?: boolean };
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "https://nkgkuwhumjgohgfdzflh.supabase.co";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FIREBASE_API_KEY = process.env.VITE_FIREBASE_API_KEY || "AIzaSyCYZF_WWCMR3KDIevQyrMUU7FSmV5d7oXw";
const BUCKET = "verification-documents";
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "application/pdf"]);

function send(res: VercelResponse, status: number, body: unknown) {
  res.status(status).json(body);
}
function header(req: VercelRequest, name: string): string | undefined {
  const value = req.headers[name] ?? req.headers[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value;
}
function bearer(req: VercelRequest): string | null {
  const value = header(req, "authorization");
  return value?.startsWith("Bearer ") ? value.slice(7) : null;
}

async function verifyUser(req: VercelRequest): Promise<FirebaseAccount | null> {
  const token = bearer(req);
  if (!token) return null;
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_API_KEY)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: token }),
  });
  if (!response.ok) return null;
  const data = await response.json() as { users?: FirebaseAccount[] };
  return data.users?.[0]?.localId ? data.users[0] : null;
}

async function supabaseRequest(path: string, init: RequestInit = {}) {
  if (!SERVICE_ROLE_KEY) throw new Error("KYC service is not configured");
  const headers = new Headers(init.headers);
  headers.set("apikey", SERVICE_ROLE_KEY);
  headers.set("Authorization", `Bearer ${SERVICE_ROLE_KEY}`);
  return fetch(`${SUPABASE_URL}${path}`, { ...init, headers });
}

function queryValue(req: VercelRequest, key: string): string {
  const value = req.query?.[key];
  return Array.isArray(value) ? value[0] || "" : value || "";
}
function rawBytes(body: unknown): Uint8Array | null {
  if (body instanceof Uint8Array) return body;
  if (body instanceof ArrayBuffer) return new Uint8Array(body);
  if (typeof body === "string") return new TextEncoder().encode(body);
  return null;
}
function safeName(value: string): string {
  return value.slice(0, 150).toLowerCase().replace(/[^a-z0-9._-]+/g, "-") || "document";
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, X-File-Name");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    return send(res, 204, {});
  }
  if (!SERVICE_ROLE_KEY) return send(res, 500, { error: "KYC service is not configured" });
  try {
    const account = await verifyUser(req);
    if (!account?.localId) return send(res, 401, { error: "Please sign in again to continue KYC verification." });

    if (req.method === "GET") {
      const response = await supabaseRequest(`/rest/v1/profiles?select=kyc_status,kyc_submitted_at,kyc_reviewed_at,kyc_rejection_reason,country&clerk_user_id=eq.${encodeURIComponent(account.localId)}&limit=1`);
      if (!response.ok) return send(res, 502, { error: "Unable to read your verification status." });
      const rows = await response.json() as Array<Record<string, unknown>>;
      return send(res, 200, { profile: rows[0] ?? null });
    }

    if (req.method !== "POST") {
      res.setHeader("Allow", "GET, POST, OPTIONS");
      return send(res, 405, { error: "Method not allowed" });
    }

    const action = queryValue(req, "action");
    if (action === "upload") {
      const kind = queryValue(req, "kind");
      if (!["id-front", "id-back", "selfie", "address-proof"].includes(kind)) return send(res, 400, { error: "Invalid document type." });
      const bytes = rawBytes(req.body);
      const contentType = (header(req, "content-type") || "").split(";")[0].trim().toLowerCase();
      if (!bytes?.byteLength) return send(res, 400, { error: "The selected document is empty or could not be read." });
      if (bytes.byteLength > MAX_FILE_BYTES) return send(res, 413, { error: "Each KYC document must be 4MB or smaller. Please use a smaller image or PDF." });
      if (!ALLOWED_TYPES.has(contentType)) return send(res, 415, { error: "KYC documents must be JPG, PNG, or PDF files." });
      const name = safeName(header(req, "x-file-name") || "document");
      const path = `${account.localId}/${kind}/${crypto.randomUUID()}-${name}`;
      const uploadBody = new ArrayBuffer(bytes.byteLength);
      new Uint8Array(uploadBody).set(bytes);
      const response = await supabaseRequest(`/storage/v1/object/${BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`, {
        method: "POST",
        headers: { "Content-Type": contentType, "x-upsert": "false" },
        body: uploadBody,
      });
      if (!response.ok) {
        const detail = await response.text();
        console.error("KYC storage upload failed", response.status, detail);
        return send(res, 502, { error: "Secure document upload failed. Please retry this document." });
      }
      return send(res, 200, { path });
    }

    if (action === "submit") {
      const body = (req.body || {}) as {
        personal?: Record<string, string>;
        docType?: string;
        addressDocType?: string;
        documentUrls?: Record<string, string>;
      };
      const personal = body.personal || {};
      const urls = body.documentUrls || {};
      const requiredPersonal = ["fullName", "cnic", "dob", "phone"];
      if (requiredPersonal.some((key) => !String(personal[key] || "").trim())) return send(res, 400, { error: "Please complete your name, ID number, date of birth, and phone number." });
      if (!urls.docFront || !urls.selfie || !urls.addressDoc || (body.docType !== "passport" && !urls.docBack)) {
        return send(res, 400, { error: "Please upload all required identity, selfie, and address documents." });
      }
      const ownedPrefix = `${account.localId}/`;
      if (Object.values(urls).some((path) => typeof path !== "string" || !path.startsWith(ownedPrefix))) {
        return send(res, 400, { error: "One or more uploaded documents do not belong to this account." });
      }
      const profile = {
        clerk_user_id: account.localId,
        email: account.email || "",
        full_name: personal.fullName.trim(),
        father_name: personal.fatherName || null,
        cnic: personal.cnic.trim(),
        dob: personal.dob,
        phone: personal.phone.trim(),
        address: personal.address || null,
        city: personal.city || null,
        country: personal.country || null,
        occupation: personal.occupation || null,
        source_of_funds: personal.sourceOfFunds || null,
        doc_type: body.docType || "cnic",
        address_doc_type: body.addressDocType || null,
        document_urls: urls,
        kyc_status: "pending_review",
        kyc_submitted_at: new Date().toISOString(),
        kyc_reviewed_at: null,
        kyc_rejection_reason: null,
        updated_at: new Date().toISOString(),
      };
      const response = await supabaseRequest("/rest/v1/profiles?on_conflict=clerk_user_id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=representation" },
        body: JSON.stringify(profile),
      });
      if (!response.ok) {
        const detail = await response.text();
        console.error("KYC profile submission failed", response.status, detail);
        return send(res, 502, { error: "Your documents uploaded, but the application could not be submitted. Please retry." });
      }
      const rows = await response.json() as Array<Record<string, unknown>>;
      return send(res, 200, { profile: rows[0] ?? { kyc_status: "pending_review" } });
    }

    return send(res, 400, { error: "Unknown KYC action." });
  } catch (error) {
    console.error("KYC API error", error);
    return send(res, 500, { error: error instanceof Error ? error.message : "KYC request failed" });
  }
}
