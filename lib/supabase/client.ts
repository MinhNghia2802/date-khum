"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "./config";

export function createClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase chưa được cấu hình. Hãy bổ sung biến môi trường.");
  }
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
