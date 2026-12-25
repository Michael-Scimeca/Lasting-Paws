import type { Buffer } from "node:buffer";

/**
 * Email to the workshop. Server only.
 *
 * Never throws and never blocks what it reports on: an order or an approval is
 * on disk before anyone is told about it, and the admin shows it either way.
 */
export async function emailWorkshop(
  subject: string,
  text: string,
  files: { name: string; buffer: Buffer }[] = [],
): Promise<{ sent: boolean; reason?: string }> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_NOTIFY_EMAIL;
  if (!key || !to) {
    return { sent: false, reason: "RESEND_API_KEY or ORDER_NOTIFY_EMAIL not set" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.ORDER_FROM_EMAIL || "orders@lastingpaws.example",
        to: [to],
        subject,
        text,
        attachments: files.map((f) => ({
          filename: f.name,
          content: f.buffer.toString("base64"),
        })),
      }),
    });
    return res.ok ? { sent: true } : { sent: false, reason: `Resend responded ${res.status}` };
  } catch (err) {
    console.error("[email] could not send", err);
    return { sent: false, reason: "send threw" };
  }
}
