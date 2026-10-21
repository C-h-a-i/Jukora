import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Copy, ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AppShell, Card } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAppData, useRefresh } from "@/lib/app-data";
import { PLAN_PRICE, UPI_ID, UPI_PAYEE_NAME } from "@/lib/config";
import { upiLink as buildUpiLink } from "@/lib/format";
import { useServerFn } from "@tanstack/react-start";
import { emailPaymentScreenshot } from "@/lib/payment-email.functions";

export const Route = createFileRoute("/_authenticated/pay")({
  head: () => ({ meta: [{ title: `Pay ₹${PLAN_PRICE} — FeeBook` }] }),
  component: PayPage,
});

function PayPage() {
  const { data } = useAppData();
  const refresh = useRefresh();
  const navigate = useNavigate();
  const sendEmail = useServerFn(emailPaymentScreenshot);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  // One link for both the QR code and the button, with the price already filled in.
  const upiLink = buildUpiLink({ upiId: UPI_ID, name: UPI_PAYEE_NAME, amount: PLAN_PRICE, note: "FeeBook subscription" });
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => {
    QRCode.toDataURL(upiLink, { width: 480, margin: 1, errorCorrectionLevel: "M" })
      .then(setQr)
      .catch(() => setQr(null));
  }, [upiLink]);

  async function submit() {
    if (!file) { toast.error("Please add your payment screenshot"); return; }
    if (!data) return;
    setBusy(true);
    const path = `${data.userId}/${Date.now()}-${file.name.replace(/[^\w.]/g, "_")}`;
    const up = await supabase.storage.from("payment-proofs").upload(path, file);
    if (up.error) {
      setBusy(false);
      toast.error("Screenshot upload failed. Try a smaller image.");
      return;
    }
    const { error } = await supabase.rpc("submit_subscription_payment", { _utr: "", _screenshot_path: path });
    if (error) { setBusy(false); toast.error(error.message); return; }
    try { await sendEmail({ data: { path } }); } catch (e) { console.error(e); }
    setBusy(false);
    toast.success("Thank you! We will verify your payment soon.");
    await refresh();
    navigate({ to: "/settings" });
  }

  return (
    <AppShell title={`Pay ₹${PLAN_PRICE}`}>
      <div className="space-y-4">
        <Card className="space-y-4 text-center">
          {qr ? (
            <img src={qr} alt={`UPI QR code for ₹${PLAN_PRICE}`} className="mx-auto w-56 rounded-xl border bg-white p-2" />
          ) : (
            <div className="mx-auto size-56 animate-pulse rounded-xl bg-secondary" />
          )}
          <p className="text-xs text-muted-foreground">Scan with any UPI app. ₹{PLAN_PRICE} is filled in for you.</p>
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
          <p className="text-sm">Pay ₹{PLAN_PRICE} using any UPI app, then upload the payment screenshot below.</p>
          <div className="space-y-1.5">
            <Label htmlFor="shot">Payment screenshot</Label>
            <label
              htmlFor="shot"
              className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed bg-secondary/40 p-4 text-sm"
            >
              <ImagePlus className="size-6 shrink-0 text-primary" />
              <span className="min-w-0 truncate">{file ? file.name : "Tap to add your payment screenshot"}</span>
            </label>
            <input id="shot" type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>
          <Button size="lg" className="w-full" disabled={busy || !file} onClick={submit}>{busy ? "Submitting…" : "Submit payment"}</Button>
        </Card>
      </div>
    </AppShell>
  );
}
