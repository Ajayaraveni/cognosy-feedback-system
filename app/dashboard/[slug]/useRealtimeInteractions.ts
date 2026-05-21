"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import type { Interaction } from "./types";

type Handlers = {
  onInsert: (row: Interaction) => void;
  onUpdate: (row: Interaction) => void;
  onDelete: (id: string) => void;
};

/**
 * Subscribes to Supabase Realtime changes on `interactions` scoped to one client.
 *
 * Requires the `interactions` table to have Realtime enabled in Supabase
 * (Database → Replication → enable for `interactions`). If Realtime is off the
 * channel silently does nothing — the dashboard still works via server-action
 * revalidation, you just lose live push.
 */
export function useRealtimeInteractions(
  clientId: string,
  handlers: Handlers
) {
  useEffect(() => {
    if (!clientId) return;

    const channel = supabase
      .channel(`interactions:client:${clientId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "interactions",
          filter: `client_id=eq.${clientId}`,
        },
        (payload) => {
          handlers.onInsert(payload.new as Interaction);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "interactions",
          filter: `client_id=eq.${clientId}`,
        },
        (payload) => {
          handlers.onUpdate(payload.new as Interaction);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "interactions",
          filter: `client_id=eq.${clientId}`,
        },
        (payload) => {
          const old = payload.old as Partial<Interaction>;
          if (old?.id) handlers.onDelete(old.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
    // Handlers are intentionally not in deps — caller passes stable refs (we use refs internally elsewhere).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);
}
