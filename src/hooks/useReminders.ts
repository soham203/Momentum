import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../context/AuthProvider";
import { getDeviceSubscription, remindersConfigured, subscribeDevice, unsubscribeDevice } from "../lib/push";
import { supabase } from "../lib/supabaseClient";

interface ReminderSettings {
  enabled: boolean;
  remind_at: string; // HH:MM:SS
  timezone: string;
}

const currentTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export function useReminders() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["reminders", user?.id],
    enabled: remindersConfigured && !!user,
    queryFn: async () => {
      const [{ data, error }, subscription] = await Promise.all([
        supabase
          .from("reminder_settings")
          .select("enabled, remind_at, timezone")
          .eq("user_id", user!.id)
          .maybeSingle<ReminderSettings>(),
        getDeviceSubscription(),
      ]);
      if (error) throw error;
      return {
        enabled: data?.enabled ?? false,
        time: data?.remind_at.slice(0, 5) ?? "20:00",
        timezone: data?.timezone ?? null,
        onThisDevice: !!subscription,
      };
    },
  });
}

export function useSaveReminders() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ enabled, time }: { enabled: boolean; time: string }) => {
      if (enabled) await subscribeDevice(user!.id);
      const { error } = await supabase
        .from("reminder_settings")
        .upsert({ user_id: user!.id, enabled, remind_at: time, timezone: currentTimezone() });
      if (error) throw error;
      if (!enabled) await unsubscribeDevice();
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["reminders", user?.id] }),
  });
}

/** Keeps reminders at the right local time after travelling. */
export function useReminderTimezoneSync() {
  const { user } = useAuth();
  const { data } = useReminders();
  const savedTimezone = data?.enabled ? data.timezone : null;

  useEffect(() => {
    const timezone = currentTimezone();
    if (!user || !savedTimezone || savedTimezone === timezone) return;
    supabase
      .from("reminder_settings")
      .update({ timezone })
      .eq("user_id", user.id)
      .then(({ error }) => {
        if (error) console.error("Couldn't update reminder time zone:", error);
      });
  }, [user, savedTimezone]);
}
