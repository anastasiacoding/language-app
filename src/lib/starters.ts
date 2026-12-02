import { supabase } from "./supabase";
import { track } from "./analytics";
import type { Starter } from "../data/starters";

/** Opens a classic in the reader: reuses the user's copy if they already have it, otherwise adds it. Returns the text id. */
export async function openStarter(st: Starter, where: string): Promise<string> {
  const { data: u } = await supabase.auth.getUser();
  const uid = u.user!.id;
  const { data: have } = await supabase.from("texts").select("id").eq("user_id", uid).eq("title", st.title).limit(1);
  if (have && have[0]) return have[0].id;
  const { data, error } = await supabase.from("texts").insert({ user_id: uid, title: st.title, source: st.source, content: st.content }).select("id").single();
  if (error) throw error;
  track("add_starter", where, st.slug);
  return data.id;
}
