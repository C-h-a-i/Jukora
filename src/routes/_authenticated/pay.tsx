import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Copy, QrCode } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AppShell, Card } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppData, useRefresh } from "@/lib/app-data";
import { PLAN_PRICE, UPI_ID, UPI_PAYEE_NAME, UPI_QR_URL } from "@/lib/config";

export const Route = createFileRoute("/_authenticated/pay")({
  head: () => ({ meta: [{ title: "Pay ₹199 — FeeBook" }] }),
  component: PayPage,
});

function PayPage() {
  const { data } = useAppData();
  const refresh = useRefresh();
  const navigate = useNavigate();
  const [utr, setUtr] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const upiLink = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_PAYEE_NAME)}&am=${PLAN_PRICE}&cu=INR&tn=FeeBook`;

  async function submit() {
    if (utr.trim().length < 6) { toast.error("Enter the UTR / transaction ID"); return; }
    if (!data) return;
    setBusy(true);
    let path: string | null = null;
    if (file) {
      path = `${data.userId}/${Date.now()}-${file.name.replace(/[^\w.]/g, "_")}`;
      const up = await supabase.storage.from("payment-proofs").upload(path, file);
      if (up.error) {
        setBusy(false);
        { toast.error("Screenshot upload failed. Try a smaller image or skip it."); return; }
      }
    }
    const { error } = await supabase.rpc("submit_subscription_payment", { _utr: utr.trim(), _screenshot_path: path ?? "" });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Thank you! You have full access while we verify.");
    await refresh();
    navigate({ to: "/settings" });
  }

  return (
    <AppShell title="Pay ₹199">
      <div className="space-y-4">
        <Card className="space-y-4 text-center">
          {UPI_QR_URL ? (
            <img src={UPI_QR_URL} alt="UPI QR code" className="mx-auto w-56 rounded-xl border" />
          ) : (
            <div className="mx-auto flex size-56 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-muted-foreground">
              <QrCode className="size-10" />
              <span className="text-xs">QR code coming soon</span>
            </div>
          )}
          <div>
            <p className="text-xs text-muted-foreground">UPI ID</p>
            <button
              className="inline-flex items-center gap-2 font-display text-lg font-bold"
              onClick={() => { navigator.clipboard.writeText(UPI_ID); toast.success("UPI ID copied"); }}
            >
              {UPI_ID} <Copy className="size-4 text-muted-foreground" />
            </button>
          </div>
          <p className="font-display text-3xl font-bold text-primary">₹{PLAN_PRICE}</p>
          <Button asChild variant="outline" className="w-full sm:hidden"><a href={upiLink}>Open UPI app</a></Button>
        </Card>
        <Card className="space-y-4">
          <p className="text-sm">Pay ₹199 using any UPI app, then enter the UTR / transaction ID below.</p>
          <div className="space-y-1.5">
            <Label htmlFor="utr">UTR / transaction ID</Label>
            <Input id="utr" value={utr} onChange={(e) => setUtr(e.target.value)} className="h-12" placeholder="e.g. 429812345678" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shot">Payment screenshot (optional)</Label>
            <Input id="shot" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>
          <Button size="lg" className="w-full" disabled={busy} onClick={submit}>{busy ? "Submitting…" : "Submit payment"}</Button>
        </Card>
      </div>
    </AppShell>
  );
}
