import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, CheckCheck, ListMusic, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PageShell } from "@/components/site";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { listGuests } from "@/lib/guests.functions";
import { addSong, addTimeline, deleteSong, deleteTimeline, listSongs, listTimeline, setCheckedIn, setGuestTable, type SongRow, type TimelineRow } from "@/lib/tools.functions";

export const Route = createFileRoute("/_authenticated/day")({
  head: () => ({ meta: [{ title: "Wedding day tools — Kalesma" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: DayPage,
});

const TABLES = 12;

function DayPage() {
  const { t } = useI18n();
  const d = t.day;
  const tl = useQuery({ queryKey: ["timeline"], queryFn: () => useServerFn(listTimeline)(), retry: false });
  return null;
}
