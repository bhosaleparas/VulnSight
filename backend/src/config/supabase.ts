import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_PROJECT_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl) {
    throw new Error("SUPABASE_URL is missing");
}

if (!supabaseSecretKey) {
    throw new Error("SUPABASE_SECRET_KEY is missing");
}

export const supabase = createClient(
    supabaseUrl,
    supabaseSecretKey,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
            detectSessionInUrl: false
        }
    }
);

export const SUPABASE_BUCKET =
    process.env.SUPABASE_BUCKET_NAME || "VulnsightStorepackages";