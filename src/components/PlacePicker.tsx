import { useEffect, useId, useState } from "react";
import { Check, Loader2, MapPin, School } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useT } from "@/lib/i18n";

export type PlaceKind = "school" | "society";
export interface PlacePick {
  kind: PlaceKind;
  id: string | null; // null = typed by hand, not in the shared list
  name: string;
  slug?: string;
  area?: string;
}
interface Row {
  id: string;
  name: string;
  slug: string;
  area: string;
  is_placeholder: boolean;
}

/** Search box for a school or society from the shared list, with "use what I typed" as a fallback. */
export function PlacePicker({
  kind,
  value,
  onChange,
  placeholder,
  autoFocus,
  compact,
  commitTyped,
  id,
}: {
  /** Set by a form field so its visible label names this box. */
  id?: string;
  kind: PlaceKind;
  value: PlacePick | null;
  onChange: (p: PlacePick | null) => void;
  placeholder?: string;
  autoFocus?: boolean;
  compact?: boolean;
  /** In forms: whatever is typed is kept as free text, picking a suggestion links it to the list. */
  commitTyped?: boolean;
}) {
  const { t } = useT();
  const listId = useId();
  const [q, setQ] = useState(value?.name ?? "");
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  // Follow the value when it's set from outside (e.g. a suggestion was picked).
  useEffect(() => {
    if (value) setQ(value.name);
  }, [value?.name]); // eslint-disable-line react-hooks/exhaustive-deps

  const picked = !!value?.id && value.name === q.trim();

  useEffect(() => {
    const term = q.trim();
    if (!open || term.length < 2 || picked) {
      setRows([]);
      return undefined;
    }
    setLoading(true);
    const id = setTimeout(async () => {
      const fn = kind === "school" ? "find_schools" : "find_societies";
      // The database client loads with the first search, not with the homepage.
      const { supabase } = await import("@/integrations/supabase/client");
      const { data } = await supabase.rpc(fn, { _q: term, _limit: 6 });
      setRows((data as Row[] | null) ?? []);
      setLoading(false);
    }, 250);
    return () => clearTimeout(id);
  }, [q, kind, open, picked]);

  const Icon = kind === "school" ? School : MapPin;
  const typed = q.trim();
  const showList = open && typed.length >= 2 && !picked;

  return (
    <div className="relative">
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          autoFocus={autoFocus}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onChange={(e) => {
            const v = e.target.value;
            setQ(v);
            setOpen(true);
            if (commitTyped) onChange(v.trim() ? { kind, id: null, name: v.trim() } : null);
            else if (value) onChange(null);
          }}
          id={id}
          placeholder={placeholder}
          aria-label={id ? undefined : placeholder}
          className={`${compact ? "h-11" : "h-14 text-base"} pl-10 pr-10`}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          maxLength={100}
        />
        {loading && <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />}
        {!loading && picked && <Check className="absolute right-3 top-1/2 size-5 -translate-y-1/2 text-success" />}
      </div>
      {showList && (
        <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border-2 border-ink bg-card shadow-sticker">
          {rows.map((r) => (
            <li key={r.id} role="option" aria-selected={value?.id === r.id}>
              <button
                type="button"
                className="flex w-full items-start gap-3 px-3 py-3 text-left hover:bg-secondary focus:bg-secondary focus:outline-none"
                onClick={() => {
                  onChange({ kind, id: r.id, name: r.name, slug: r.slug, area: r.area });
                  setQ(r.name);
                  setOpen(false);
                }}
              >
                <Icon className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="min-w-0">
                  <span className="block font-medium">
                    {r.name}
                    {r.is_placeholder && (
                      <span className="ml-2 rounded bg-secondary px-1.5 py-0.5 text-xs text-muted-foreground">{t.find.placeholderTag}</span>
                    )}
                  </span>
                  {r.area && <span className="block text-sm text-muted-foreground">{r.area}</span>}
                </span>
              </button>
            </li>
          ))}
          {!loading && rows.length === 0 && <li className="px-3 pt-3 text-sm text-muted-foreground">{t.find.noneFound}</li>}
          <li>
            <button
              type="button"
              className="w-full px-3 py-3 text-left text-sm font-semibold text-primary hover:bg-secondary focus:bg-secondary focus:outline-none"
              onClick={() => {
                onChange({ kind, id: null, name: typed });
                setOpen(false);
              }}
            >
              {t.find.useTyped(typed)}
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
PlacePicker.displayName = "PlacePicker";
