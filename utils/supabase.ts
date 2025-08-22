// fresh-project/utils/supabase.ts

import { createClient } from "npm:@supabase/supabase-js@2";
import "https://deno.land/std@0.208.0/dotenv/load.ts";

/**
 * --- Supabase Setup ---
 *
 * To use this utility, you need to create a `.env` file in the root of your project
 * and add your Supabase project's URL and anon key.
 *
 * .env file content:
 * SUPABASE_URL=your-supabase-project-url
 * SUPABASE_ANON_KEY=your-supabase-anon-key
 *
 * You can find these values in your Supabase project's API settings.
 */

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");

if (!supabaseUrl || !supabaseAnonKey) {
  // It's better to throw an error to fail fast if the credentials are not set.
  // This prevents runtime errors in parts of the app that depend on Supabase.
  throw new Error(
    "Missing Supabase credentials. Please check your .env file.",
  );
}

// Create and export the Supabase client.
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
