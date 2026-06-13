import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { calcDashboardStats } from "@/lib/stats";

export const getDashboardStats = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await supabase.from("leads").select("*");
  if (error) throw new Error(error.message);
  return calcDashboardStats(data, new Date());
});
