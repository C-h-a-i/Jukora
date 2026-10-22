import { createServerFn } from "@tanstack/react-start";
import { PLAN_PRICE } from "@/lib/config";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ADMIN_EMAIL } from "./config";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_mail/gmail/v1";

function b64Bytes(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
const b64 = (s: string) => b64Bytes(new TextEncoder().encode(s));
/** A safe email header value: line breaks and control characters removed (a name like "x\r\nBcc: y" can't add
 *  headers), then plain ASCII as-is, anything else UTF-8 encoded. */
const header = (raw: string) => {
  // eslint-disable-next-line no-control-regex
  const v = raw.replace(/[\u0000-\u001F\u007F]+/g, " ").trim();
  return /^[ -~]*$/.test(v) ? v : `=?UTF-8?B?${b64(v)}?=`;
};

/** Emails the user's latest payment screenshot to the FeeBook owner's Gmail. */
export const emailPaymentScreenshot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { path: string }) => {
    if (typeof input?.path !== "string" || !input.path) throw new Error("Missing screenshot");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (data.path.split("/")[0] !== userId) throw new Error("Forbidden");
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const gmailKey = process.env["GOOGLE_MAIL_API_KEY"];
    if (!lovableKey || !gmailKey) throw new Error("Email is not configured");

    // Only email for this user's own *pending* payment with this exact screenshot, and only once.
    // The database marks it as emailed atomically, so repeated calls can't spam the inbox.
    const claim = await supabase.rpc("claim_payment_email", { _path: data.path });
    if (claim.error) throw new Error("Could not check payment");
    if (!claim.data) return { sent: false };

    const [{ data: profile }, file] = await Promise.all([
      supabase.from("profiles").select("full_name,email").eq("id", userId).maybeSingle(),
      supabase.storage.from("payment-proofs").download(data.path),
    ]);
    if (file.error || !file.data) throw new Error("Could not read screenshot");
    const bytes = new Uint8Array(await file.data.arrayBuffer());
    const mime = file.data.type || "image/jpeg";
    const filename = data.path.split("/").pop() || "screenshot.jpg";
    const name = profile?.full_name || "(no name)";
    const email = profile?.email || "(no email)";

    const boundary = `fb_${crypto.randomUUID()}`;
    const body = [
      `New FeeBook payment of ₹${PLAN_PRICE} submitted.`,
      ``,
      `Name: ${name}`,
      `Email: ${email}`,
      `Time: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`,
      ``,
      `Approve or reject it from Settings → Admin in FeeBook.`,
    ].join("\r\n");
    const raw = [
      `To: ${ADMIN_EMAIL}`,
      `Subject: ${header(`FeeBook payment: ${name}`)}`,
      "MIME-Version: 1.0",
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      "",
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      b64(body),
      `--${boundary}`,
      `Content-Type: ${mime}; name="${filename}"`,
      `Content-Disposition: attachment; filename="${filename}"`,
      "Content-Transfer-Encoding: base64",
      "",
      b64Bytes(bytes).replace(/.{76}/g, "$&\r\n"),
      `--${boundary}--`,
    ].join("\r\n");
    const encoded = b64(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

    const res = await fetch(`${GATEWAY_URL}/users/me/messages/send`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": gmailKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: encoded }),
    });
    if (!res.ok) {
      const t = await res.text();
      console.error(`Gmail send failed [${res.status}]: ${t}`);
      throw new Error(`Email failed [${res.status}]`);
    }
    return { sent: true };
  });
