import { useState, type ReactNode } from "react";
import { PageStatus } from "../components/PageStatus";
import { SectionHeader } from "../components/SectionHeader";
import { useReminders, useSaveReminders } from "../hooks/useReminders";
import { getErrorMessage } from "../lib/errors";
import { isInstalled, isIOS, useInstallPrompt } from "../lib/install";
import { pushSupported, remindersConfigured } from "../lib/push";
import { isSoundEnabled, setSoundEnabled } from "../lib/sound";
import { getTheme, setTheme, THEMES, type Theme } from "../lib/theme";

const IOS_STEPS = "In Safari, tap Share, then “Add to Home Screen”.";

function Setting({ title, description, children }: { title: string; description?: ReactNode; children?: ReactNode }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-hairline px-4 py-5 md:px-6">
      <div className="min-w-52 flex-1">
        <h3 className="text-base font-medium text-ink">{title}</h3>
        {description && <p className="mt-0.5 max-w-md text-sm text-ink-soft">{description}</p>}
      </div>
      {children}
    </section>
  );
}

interface SwitchProps {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

function Switch({ label, checked, disabled, onChange }: SwitchProps) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex h-11 w-14 shrink-0 items-center disabled:opacity-60"
    >
      <span className={`h-8 w-14 rounded-full p-1 transition-colors ${checked ? "bg-good" : "bg-ink-soft"}`}>
        <span
          className={`block h-6 w-6 rounded-full bg-paper transition-transform ${checked ? "translate-x-6" : ""}`}
        />
      </span>
    </button>
  );
}

export function SettingsPage() {
  const [theme, setThemeState] = useState(getTheme);
  const [soundOn, setSoundOn] = useState(isSoundEnabled);
  const install = useInstallPrompt();

  function changeTheme(next: Theme) {
    setTheme(next);
    setThemeState(next);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <SectionHeader title="Settings" />

      <Setting title="Appearance">
        <div className="flex gap-1.5">
          {THEMES.map((t) => (
            <button key={t} onClick={() => changeTheme(t)} aria-pressed={theme === t} className="chip capitalize">
              {t}
            </button>
          ))}
        </div>
      </Setting>

      <Setting title="Sound effects">
        <Switch
          label="Sound effects"
          checked={soundOn}
          onChange={(on) => {
            setSoundEnabled(on);
            setSoundOn(on);
          }}
        />
      </Setting>

      {remindersConfigured && <ReminderSetting />}

      {!isInstalled() && (install || isIOS()) && (
        <Setting
          title="Add to your home screen"
          description={install ? "Opens full screen, like any other app." : IOS_STEPS}
        >
          {install && (
            <button onClick={install} className="btn-primary">
              Install
            </button>
          )}
        </Setting>
      )}

      <p className="px-4 py-5 text-sm text-ink-soft md:px-6">Momentum {__APP_VERSION__}</p>
    </div>
  );
}

function ReminderSetting() {
  const { data, isLoading, error } = useReminders();
  const save = useSaveReminders();

  if (!pushSupported()) {
    return (
      <Setting
        title="Daily reminder"
        description={
          isIOS()
            ? `Reminders work once Momentum is on your home screen. ${IOS_STEPS}`
            : "This browser doesn't support notifications."
        }
      />
    );
  }
  if (isLoading || error || !data) return <PageStatus error={error} />;

  const on = data.enabled && data.onThisDevice;

  return (
    <Setting
      title="Daily reminder"
      description={
        save.error ? (
          <span role="alert" className="text-accent">
            {getErrorMessage(save.error)}
          </span>
        ) : data.enabled && !data.onThisDevice ? (
          "On for another device. Switch it on here to get it on this one too."
        ) : (
          "One nudge a day, and only if you still have habits to do."
        )
      }
    >
      <div className="flex items-center gap-4">
        {on && (
          <input
            // Remounts with the saved time, so typing isn't interrupted by saving.
            key={data.time}
            type="time"
            aria-label="Reminder time"
            defaultValue={data.time}
            onBlur={(e) => {
              const time = e.target.value;
              if (time && time !== data.time) save.mutate({ enabled: true, time });
            }}
            className="field w-auto"
          />
        )}
        <Switch
          label="Daily reminder"
          checked={on}
          disabled={save.isPending}
          onChange={(enabled) => save.mutate({ enabled, time: data.time })}
        />
      </div>
    </Setting>
  );
}
