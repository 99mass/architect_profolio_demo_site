import { createClient } from "@/lib/supabase/server";
import type { Project, CompanyProfile } from "@/lib/supabase/types";

/**
 * Fetch all projects from Supabase (server-side).
 */
export async function getProjects(): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching projects:", error.message);
    return [];
  }

  return data as Project[];
}

/**
 * Fetch a single project by slug (server-side).
 */
export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) {
    return null;
  }

  return data as Project;
}

/**
 * Fetch featured projects (server-side).
 */
export async function getFeaturedProjects(): Promise<Project[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("featured", true)
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) {
    console.error("Error fetching featured projects:", error.message);
    return [];
  }

  return data as Project[];
}

/**
 * Fetch company profile (server-side).
 */
export async function getCompanyProfile(): Promise<CompanyProfile | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("company_profile")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) {
    console.error("Error fetching company profile:", error.message);
    return null;
  }

  return data as CompanyProfile;
}
