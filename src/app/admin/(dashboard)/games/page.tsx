import { createSupabaseServerClient } from "@/lib/supabase/server";
import { GamesManager } from "@/components/admin/GamesManager";
import type { Game } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminGamesPage() {
  const supabase = await createSupabaseServerClient();
  let games: Game[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("games")
      .select("*")
      .order("sort_order", { ascending: true });
    games = (data || []) as Game[];
  }
  return <GamesManager initialGames={games} />;
}
