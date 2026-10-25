import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Camera, Check, Copy, Download, ExternalLink, Loader2, MessageCircle, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/pending-database";
import { AppShell, Card } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormField as Field } from "@/components/FormField";
import { canonicalArea } from "@/lib/areas";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { PlacePicker } from "@/components/PlacePicker";
import { PageSkeleton } from "@/components/PageSkeleton";
import { useAppData } from "@/lib/app-data";
import { PROFILE_KEY, pageUrl, useTutorProfile } from "@/lib/tutor-profile";
import { cleanPhone, isValidPhone, rupees } from "@/lib/format";
import { downloadBlob, renderOgImage, renderPoster, type PosterInput } from "@/lib/poster";
import { useT } from "@/lib/i18n";
import {
  BATCH_OPTIONS,
  BOARD_OPTIONS,
  CLASS_OPTIONS,
  EMPTY_PROFILE,
  LANGUAGE_OPTIONS,
  MAX_STRENGTHS,
  MODE_OPTIONS,
  SLUG_RE,
  STRENGTH_OPTIONS,
  SUBJECT_SUGGESTIONS,
  cleanSlug,
  missingForPublish,
  profileCompleteness,
  suggestSlug,
  academicYear,
  feeRange,
  type Retention,
  photoPathFromUrl,
  type TutorProfile,
} from "@/lib/profile";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "My public page — Jukora" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { data } = useAppData();
  const { t } = useT();
  const pf = t.pf;
  const qc = useQueryClient();
  const q = useTutorProfile();
  const ret = useQuery({
    queryKey: ["my-retention"],
    queryFn: async () => {
      const { data: r, error } = await supabase.rpc("get_my_retention");
      if (error) throw error;
      return r as unknown as Retention;
    },
  });
  const [p, setP] = useState<TutorProfile>(EMPTY_PROFILE);
  const [name, setName] = useState("");
  const [otherSubject, setOtherSubject] = useState("");
  const [slugState, setSlugState] = useState<"idle" | "checking" | "ok" | "taken" | "invalid">("idle");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const loaded = useRef(false);

  // Fill the form once: saved profile, or sensible defaults from what Jukora already knows.
  useEffect(() => {
    if (loaded.current || q.isLoading || !data) return;
    loaded.current = true;
    const fullName = data.profile?.full_name ?? "";
    setName(fullName);
    if (q.data) {
      setP({ ...EMPTY_PROFILE, ...q.data });
    } else {
      const subjects = [...new Set(data.students.flatMap((s) => s.subjects))].slice(0, 6);
      setP({
        ...EMPTY_PROFILE,
        subjects,
        slug: suggestSlug(fullName, subjects[0]),
        batch_size: data.profile?.user_type === "centre" ? "large" : "",
        modes: data.profile?.user_type === "centre" ? ["centre"] : [],
      });
    }
  }, [q.isLoading, q.data, data]);

  // Check the link is free (debounced).
  useEffect(() => {
    const slug = p.slug ?? "";
    if (!slug || !SLUG_RE.test(slug) || q.data?.slug === slug) {
      setSlugState(!slug ? "idle" : !SLUG_RE.test(slug) ? "invalid" : "ok");
      return undefined;
    }
    setSlugState("checking");
    const id = setTimeout(async () => {
      const { data: free } = await supabase.rpc("is_slug_available", { _slug: slug });
      setSlugState(free ? "ok" : "taken");
    }, 400);
    return () => clearTimeout(id);
  }, [p.slug, q.data?.slug]);

  const set = <K extends keyof TutorProfile>(k: K, v: TutorProfile[K]) => setP((x) => ({ ...x, [k]: v }));
  const toggle = (k: "subjects" | "classes" | "boards" | "languages" | "modes" | "strengths", v: string, max = 99) =>
    setP((x) => {
      const has = x[k].includes(v);
      if (!has && x[k].length >= max) return x;
      return { ...x, [k]: has ? x[k].filter((y) => y !== v) : [...x[k], v] };
    });
  const num = (v: string) => (v.trim() === "" ? null : Math.max(0, Math.round(Number(v.replace(/\D/g, "")) || 0)));

  const missing = useMemo(() => missingForPublish(p, name), [p, name]);
  const completeness = profileCompleteness(p);
  const isLive = !!q.data?.published;

  async function save(publish?: boolean) {
    if (!data) return;
    if (slugState === "taken") {
      toast.error(pf.linkTaken);
      return;
    }
    if (p.slug && !SLUG_RE.test(p.slug)) {
      toast.error(pf.linkInvalid);
      return;
    }
    const wantPublished = publish ?? p.published;
    if (wantPublished && missing.length) {
      toast.error(`${pf.toPublishAdd} ${missing.map((m) => pf.missing[m]).join(", ")}`);
      return;
    }
    setSaving(true);
    if (name.trim() !== (data.profile?.full_name ?? "")) {
      await supabase.from("profiles").update({ full_name: name.trim() }).eq("id", data.userId);
    }
    // og_image_url is managed by refreshOgImage(), never sent from the form (avoids overwriting a newer one).
    const { og_image_url: _og, ...form0 } = p;
    // "₹2,500 to ₹1,500" was typed the wrong way round: store it as 1,500 – 2,500.
    const form =
      form0.fee_from !== null && form0.fee_to !== null && form0.fee_to < form0.fee_from
        ? { ...form0, fee_from: form0.fee_to, fee_to: form0.fee_from }
        : form0;
    // Area: use the list's spelling, and link it to the list when it's one of our areas (typed, not picked).
    form.area = canonicalArea(form.area);
    form.society = form.area;
    if (form.area && !form.society_id) {
      const { data: hit } = await supabase.rpc("find_societies", { _q: form.area, _limit: 1 });
      const top = (hit as { id: string; name: string }[] | null)?.[0];
      if (top && top.name === form.area) form.society_id = top.id;
    }
    if (!form.area) form.society_id = null;
    const row = { ...form, user_id: data.userId, published: wantPublished, updated_at: new Date().toISOString() };
    const { error } = await supabase.from("tutor_profiles").upsert(row, { onConflict: "user_id" });
    setSaving(false);
    if (error) {
      toast.error(error.message.includes("tutor_profiles_slug_key") ? pf.linkTaken : pf.saveFailed);
      return;
    }
    // The saved photo changed: delete the old file so replaced photos don't linger.
    if (q.data?.photo_url && q.data.photo_url !== row.photo_url) removePhotoFile(q.data.photo_url);
    setP({ ...row, og_image_url: q.data?.og_image_url ?? null });
    qc.setQueryData(PROFILE_KEY, { ...row, og_image_url: q.data?.og_image_url ?? null });
    if (wantPublished) void refreshOgImage(row);
    qc.invalidateQueries({ queryKey: ["app"] });
    if (publish === true) toast.success(pf.published);
    else if (publish === false) toast(pf.unpublished);
    else toast.success(pf.savedToast);
  }

  const SUPA = import.meta.env["VITE_SUPABASE_URL"] as string;
  // Remove a photo file from storage (only ever our own bucket). Best effort: a leftover file is harmless.
  const removePhotoFile = (url: string | null | undefined) => {
    const path = photoPathFromUrl(url, SUPA);
    if (path) void supabase.storage.from("profile-photos").remove([path]);
  };

  // What goes on the link preview and posters.
  function posterInput(x: TutorProfile): PosterInput {
    const fee = feeRange(x.fee_from, x.fee_to, rupees, pf.from);
    const stay = x.show_retention ? ret.data?.avg_stay_months : null;
    return {
      name: name.trim() || "Tutor",
      headline: x.headline,
      subjects: x.subjects.slice(0, 4).join(" · "),
      classes: x.classes.map((c) => pf.classLabels[c] ?? c).join(", "),
      area: x.area,
      fee: fee ? `${fee} ${pf.perMonth}` : null,
      badge: stay != null ? t.results.stays(stay) : null,
      url: `https://jukora.in/t/${x.slug}`,
      photoUrl: x.photo_url,
      scanLine: pf.posterScan,
    };
  }

  // Redraw the WhatsApp link-preview image after saving a live page. Best effort: if it fails,
  // the page falls back to the photo or the default Jukora image.
  async function refreshOgImage(x: TutorProfile) {
    const key = data?.profile?.photo_key;
    if (!key || !x.slug || !data) return;
    try {
      const blob = await renderOgImage(posterInput(x));
      const path = `${key}/og-${Date.now()}.png`;
      const up = await supabase.storage.from("profile-photos").upload(path, blob, { contentType: "image/png" });
      if (up.error) return;
      const url = supabase.storage.from("profile-photos").getPublicUrl(path).data.publicUrl;
      const { error } = await supabase.from("tutor_profiles").update({ og_image_url: url }).eq("user_id", data.userId);
      if (error) {
        void supabase.storage.from("profile-photos").remove([path]);
        return;
      }
      const old = qc.getQueryData<TutorProfile | null>(PROFILE_KEY)?.og_image_url;
      if (old && old !== url) removePhotoFile(old);
      qc.setQueryData<TutorProfile | null>(PROFILE_KEY, (d) => (d ? { ...d, og_image_url: url } : d));
    } catch {
      // ignore
    }
  }

  const [posterBusy, setPosterBusy] = useState<null | "a4" | "square">(null);
  async function downloadPoster(format: "a4" | "square") {
    if (!p.slug) return;
    setPosterBusy(format);
    try {
      const blob = await renderPoster(posterInput(p), format);
      downloadBlob(blob, `jukora-${p.slug}-${format}.png`);
    } catch {
      toast.error(pf.posterFailed);
    } finally {
      setPosterBusy(null);
    }
  }

  async function uploadPhoto(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    const key = data?.profile?.photo_key;
    if (!f || !key) return;
    if (f.size > 3 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(f.type)) {
      toast.error(pf.photoFailed);
      return;
    }
    setUploading(true);
    // Folder = the tutor's random photo key, so the public URL doesn't reveal their account ID.
    const path = `${key}/photo-${Date.now()}.${f.type.split("/")[1]}`;
    const up = await supabase.storage.from("profile-photos").upload(path, f, { contentType: f.type });
    setUploading(false);
    if (up.error) {
      toast.error(pf.photoFailed);
      return;
    }
    const newUrl = supabase.storage.from("profile-photos").getPublicUrl(path).data.publicUrl;
    if (!photoPathFromUrl(newUrl, SUPA)) {
      toast.error(pf.photoFailed);
      return;
    }
    // A previous upload that was never saved is no longer needed.
    if (p.photo_url && p.photo_url !== q.data?.photo_url) removePhotoFile(p.photo_url);
    set("photo_url", newUrl);
  }

  const url = p.slug ? pageUrl(p.slug) : "";

  return (
    <AppShell title={pf.editorTitle}>
      {q.isLoading || !data ? (
<PageSkeleton blocks={[140, 90, 260, 200]} />
      ) : (
        <div className="space-y-4 pb-24">
          {/* Status + share */}
          <Card className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-bold">{isLive ? pf.live : pf.draft}</p>
                <p className="text-sm text-muted-foreground">{pf.complete(completeness)}</p>
              </div>
              <Switch
                checked={isLive}
                disabled={saving}
                onCheckedChange={(v) => save(v)}
                aria-label={pf.publishLabel}
              />
            </div>
            <Progress value={completeness} aria-label={t.gh.complete(completeness)} />
            {completeness < 80 && <p className="text-sm text-muted-foreground">{pf.completeTip}</p>}
            {!isLive && missing.length > 0 && (
              <p className="text-sm text-warning-foreground">
                {pf.toPublishAdd} {missing.map((m) => pf.missing[m]).join(", ")}
              </p>
            )}
            {isLive && url && (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(url);
                    toast.success(pf.linkCopied);
                  }}
                >
                  <Copy /> {pf.copyLink}
                </Button>
                <Button asChild variant="whatsapp" size="sm" className="order-first col-span-2">
                  <a href={`https://wa.me/?text=${encodeURIComponent(pf.shareText(url))}`} target="_blank" rel="noreferrer">
                    <MessageCircle /> {pf.shareWa}
                  </a>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link to="/t/$slug" params={{ slug: p.slug! }} target="_blank">
                    <ExternalLink /> {pf.viewPage}
                  </Link>
                </Button>
              </div>
            )}
          </Card>

          {isLive && p.slug && (
            <Card className="space-y-3">
              <p className="font-bold">{pf.posterTitle}</p>
              <p className="text-sm text-muted-foreground">{pf.posterHelp}</p>
              <div className="grid grid-cols-2 gap-2">
                {(["a4", "square"] as const).map((f) => (
                  <Button key={f} variant="outline" className="h-11" disabled={!!posterBusy} onClick={() => downloadPoster(f)}>
                    {posterBusy === f ? <Loader2 className="animate-spin" /> : <Download />} {f === "a4" ? pf.posterA4 : pf.posterSquare}
                  </Button>
                ))}
              </div>
            </Card>
          )}

          {/* Link */}
          <Section title={pf.linkTitle}>
            {/* The input inside has no outline of its own, so the whole field shows keyboard focus. */}
            <div className="flex items-center overflow-hidden rounded-md border bg-card focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
              <span className="shrink-0 bg-secondary px-3 py-3 text-sm text-muted-foreground">jukora.in/t/</span>
              <input
                value={p.slug ?? ""}
                onChange={(e) => set("slug", cleanSlug(e.target.value) || null)}
                className="h-11 min-w-0 flex-1 bg-transparent px-2 outline-none"
                autoCapitalize="none"
                aria-label={pf.linkTitle}
              />
              <span className="px-3">
                {slugState === "checking" && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
                {slugState === "ok" && <Check className="size-4 text-success" />}
                {(slugState === "taken" || slugState === "invalid") && <X className="size-4 text-destructive" />}
              </span>
            </div>
            <p className={`text-sm ${slugState === "taken" || slugState === "invalid" ? "text-destructive" : "text-muted-foreground"}`}>
              {slugState === "taken" ? pf.linkTaken : slugState === "invalid" ? pf.linkInvalid : slugState === "ok" ? pf.linkOk : pf.linkHelp}
            </p>
          </Section>

          {/* About */}
          <Section title={pf.secAbout}>
            <div className="flex items-center gap-4">
              <div className="size-20 shrink-0 overflow-hidden rounded-full border bg-secondary">
                {p.photo_url ? (
                  <img src={p.photo_url} alt="" width={80} height={80} decoding="async" className="size-full object-cover" />
                ) : (
                  <div className="flex size-full items-center justify-center font-display text-2xl font-bold text-primary">
                    {(name || "?").slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm" disabled={uploading}>
                  <label className="cursor-pointer">
                    {uploading ? <Loader2 className="animate-spin" /> : <Camera />} {p.photo_url ? pf.changePhoto : pf.uploadPhoto}
                    <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={uploadPhoto} />
                  </label>
                </Button>
                {p.photo_url && (
                  <Button variant="ghost" size="sm" onClick={() => set("photo_url", null)}>
                    {pf.removePhoto}
                  </Button>
                )}
              </div>
            </div>
            <Field label={t.yourName}>
              <Input value={name} onChange={(e) => setName(e.target.value)} className="h-11" maxLength={60} />
            </Field>
            <Field label={pf.headline}>
              <Input value={p.headline} onChange={(e) => set("headline", e.target.value)} placeholder={pf.headlinePh} className="h-11" maxLength={120} />
            </Field>
            <Field label={pf.bio}>
              <Textarea value={p.bio} onChange={(e) => set("bio", e.target.value)} placeholder={pf.bioPh} rows={4} maxLength={1500} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={pf.experience}>
                <Input inputMode="numeric" value={p.experience_years ?? ""} onChange={(e) => set("experience_years", num(e.target.value))} className="h-11" />
              </Field>
              <Field label={pf.qualifications}>
                <Input value={p.qualifications} onChange={(e) => set("qualifications", e.target.value)} placeholder={pf.qualificationsPh} className="h-11" maxLength={300} />
              </Field>
            </div>
          </Section>

          {/* Teaching */}
          <Section title={pf.secTeach}>
            <Field label={pf.subjects}>
              <Chips
                options={[...new Set([...SUBJECT_SUGGESTIONS, ...p.subjects])]}
                selected={p.subjects}
                onToggle={(v) => toggle("subjects", v, 20)}
              />
              <div className="flex gap-2 pt-1">
                <Input value={otherSubject} onChange={(e) => setOtherSubject(e.target.value)} placeholder={pf.otherSubject} className="h-10" maxLength={40} />
                <Button
                  variant="outline"
                  onClick={() => {
                    const v = otherSubject.trim();
                    if (v && !p.subjects.includes(v)) toggle("subjects", v, 20);
                    setOtherSubject("");
                  }}
                >
                  {t.add}
                </Button>
              </div>
            </Field>
            <Field label={pf.classes}>
              <Chips options={[...CLASS_OPTIONS]} labels={pf.classLabels} selected={p.classes} onToggle={(v) => toggle("classes", v)} />
            </Field>
            <Field label={pf.boards}>
              <Chips options={[...BOARD_OPTIONS]} labels={pf.boardLabels} selected={p.boards} onToggle={(v) => toggle("boards", v)} />
            </Field>
            <Field label={pf.languages}>
              <Chips options={[...LANGUAGE_OPTIONS]} labels={pf.langLabels} selected={p.languages} onToggle={(v) => toggle("languages", v)} />
            </Field>
          </Section>

          {/* Strengths: the differentiator */}
          <Section title={pf.secStrengths}>
            <p className="text-sm text-muted-foreground">{pf.strengthsHelp(MAX_STRENGTHS)}</p>
            <p className="text-sm font-semibold text-primary" aria-live="polite">
              {pf.strengthsPicked(p.strengths.length, MAX_STRENGTHS)}
            </p>
            <div className="grid gap-2">
              {STRENGTH_OPTIONS.map((k) => {
                const on = p.strengths.includes(k);
                const full = !on && p.strengths.length >= MAX_STRENGTHS;
                const [title, desc] = pf.strengthLabels[k] ?? [k, ""];
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={full}
                    onClick={() => toggle("strengths", k, MAX_STRENGTHS)}
                    aria-pressed={on}
                    className={`flex items-start gap-3 rounded-xl border-2 p-3 text-left transition ${on ? "border-primary bg-primary-soft" : "border-border bg-card"} ${full ? "opacity-50" : ""}`}
                  >
                    {/* A tick box, so it's clear several can be chosen. */}
                    <span
                      className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 ${on ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/50"}`}
                      aria-hidden
                    >
                      {on && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                    <span>
                      <span className="block font-semibold">{title}</span>
                      <span className="block text-sm text-muted-foreground">{desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <Field label={pf.strengthsNote}>
              <Textarea value={p.strengths_note} onChange={(e) => set("strengths_note", e.target.value)} placeholder={pf.strengthsNotePh} rows={3} maxLength={600} />
            </Field>
          </Section>

          {/* Where and when */}
          <Section title={pf.secWhere}>
            <Field label={pf.modes}>
              <Chips options={[...MODE_OPTIONS]} labels={pf.modeLabels} selected={p.modes} onToggle={(v) => toggle("modes", v)} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              {/* One area box: picks from the shared area list (search uses it for "Based in …" and for
                  being near that area's schools). Any other area can still be typed. */}
              <Field label={pf.area}>
                <PlacePicker
                  kind="society"
                  compact
                  commitTyped
                  placeholder={pf.areaPh}
                  value={p.area ? { kind: "society", id: p.society_id, name: p.area } : null}
                  onChange={(v) => {
                    const name = (v?.name ?? "").slice(0, 80);
                    setP((x) => ({ ...x, area: name, society: name, society_id: v?.id ?? null }));
                  }}
                />
              </Field>
              <Field label={pf.city}>
                <Input value={p.city} onChange={(e) => set("city", e.target.value)} className="h-11" maxLength={60} />
              </Field>
            </div>
            <Field label={pf.timings}>
              <Input value={p.timings} onChange={(e) => set("timings", e.target.value)} placeholder={pf.timingsPh} className="h-11" maxLength={200} />
            </Field>
            <Field label={pf.batch}>
              <Chips
                options={[...BATCH_OPTIONS]}
                labels={pf.batchLabels}
                selected={p.batch_size ? [p.batch_size] : []}
                onToggle={(v) => set("batch_size", p.batch_size === v ? "" : v)}
              />
            </Field>
          </Section>

          {/* Fees */}
          <Section title={pf.secFees}>
            <div className="grid grid-cols-2 gap-3">
              <Field label={pf.feeFrom}>
                <Input inputMode="numeric" value={p.fee_from ?? ""} onChange={(e) => set("fee_from", num(e.target.value))} placeholder="1500" className="h-11" />
              </Field>
              <Field label={pf.feeTo}>
                <Input inputMode="numeric" value={p.fee_to ?? ""} onChange={(e) => set("fee_to", num(e.target.value))} placeholder="2500" className="h-11" />
              </Field>
            </div>
            <Field label={pf.feeNote}>
              <Input value={p.fee_note} onChange={(e) => set("fee_note", e.target.value)} placeholder={pf.feeNotePh} className="h-11" maxLength={200} />
            </Field>
          </Section>

          {/* Results */}
          <Section title={pf.secResults}>
            <Textarea value={p.achievements} onChange={(e) => set("achievements", e.target.value)} placeholder={pf.achievementsPh} rows={3} maxLength={800} />
          </Section>

          {/* Local trust */}
          <Section title={pf.secLocal}>
            <Toggle label={pf.showSchools} checked={p.show_schools} onChange={(v) => set("show_schools", v)} />
            <Toggle label={pf.showSocieties} checked={p.show_societies} onChange={(v) => set("show_societies", v)} />
            <p className="text-sm text-muted-foreground">{pf.localHelp}</p>
          </Section>

          {/* Retention: computed by Jukora, not editable */}
          <Section title={pf.retention.secTitle}>
            <Toggle label={pf.retention.show} checked={p.show_retention} onChange={(v) => set("show_retention", v)} />
            <p className="text-sm text-muted-foreground">{pf.retention.help}</p>
            <div className="space-y-1 rounded-xl bg-secondary p-3 text-sm">
              <p className="font-semibold">{pf.retention.yourNumbers}</p>
              <p>{ret.data?.avg_stay_months != null ? pf.retention.avgStay(ret.data.avg_stay_months) : pf.retention.avgPending}</p>
              <p>
                {ret.data?.reenrol_pct != null
                  ? pf.retention.reenrol(ret.data.reenrol_pct, academicYear(ret.data.reenrol_year))
                  : pf.retention.reenrolPending}
              </p>
            </div>
          </Section>

          {/* Enquiries */}
          <Section title={pf.secEnquiry}>
            <Field label={pf.enquiryPhone}>
              <div className="flex">
                <span className="flex items-center rounded-l-md border border-r-0 bg-secondary px-3 text-sm">+91</span>
                <Input
                  inputMode="numeric"
                  maxLength={20}
                  value={p.enquiry_phone ?? ""}
                  onChange={(e) => {
                    const c = cleanPhone(e.target.value);
                    set("enquiry_phone", c || null);
                  }}
                  placeholder="98765 43210"
                  className={`h-11 rounded-l-none ${p.enquiry_phone && !isValidPhone(p.enquiry_phone) ? "border-destructive" : ""}`}
                />
              </div>
            </Field>
            <p className="text-sm text-muted-foreground">{pf.enquiryHelp}</p>
          </Section>

          <div className="fixed inset-x-0 bottom-16 z-20 border-t bg-background/95 p-3 backdrop-blur">
            <div className="mx-auto max-w-xl">
              <Button size="lg" className="w-full" disabled={saving} onClick={() => save()}>
                {saving ? t.saving : pf.saveChanges}
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="space-y-3">
      <h2 className="font-bold">{title}</h2>
      {children}
    </Card>
  );
}


function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span className="text-sm">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

function Chips({
  options,
  selected,
  onToggle,
  labels,
}: {
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
  labels?: Record<string, string>;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o);
        return (
          <button
            key={o}
            type="button"
            onClick={() => onToggle(o)}
            aria-pressed={on}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${on ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}
          >
            {labels?.[o] ?? o}
          </button>
        );
      })}
    </div>
  );
}
