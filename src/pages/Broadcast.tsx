import { useState, type FormEvent } from "react";
import { BellRing, Send } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import { sendBroadcast, type BroadcastAudience, type BroadcastResult } from "../api/broadcast";

const audiences: { value: BroadcastAudience; label: string }[] = [
  { value: "clients", label: "All clients" },
  { value: "technicians", label: "All technicians" },
  { value: "free_technicians", label: "Free technicians" },
  { value: "free_clients", label: "Free clients" },
  { value: "all", label: "All users" },
];

export default function Broadcast() {
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState<BroadcastAudience>("clients");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BroadcastResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError(null);
    setResult(null);
    try {
      setResult(await sendBroadcast(message.trim(), audience));
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send notification");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="admin/communications"
        title="Send a notification"
        description="Write a message and deliver it as a push notification to an audience."
      />

      <form onSubmit={handleSubmit} className="card-shadow max-w-3xl space-y-6 rounded-sm border border-border bg-surface p-5 sm:p-7">
        <div className="flex items-start gap-3 rounded-sm border border-border bg-surface2 p-4">
          <BellRing size={18} className="mt-0.5 shrink-0 text-gold" />
          <p className="text-sm text-lo">Recipients receive this message as a push notification on devices with notifications enabled.</p>
        </div>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-hi">Recipient group</span>
          <select value={audience} onChange={(event) => setAudience(event.target.value as BroadcastAudience)} className="w-full rounded-sm border border-border bg-surface2 px-3 py-3 text-sm text-hi outline-none focus:border-gold">
            {audiences.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium text-hi">Message</span>
          <textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={500} rows={5} required placeholder="Type your notification message…" className="w-full resize-y rounded-sm border border-border bg-surface2 px-3 py-3 text-sm text-hi outline-none placeholder:text-faint focus:border-gold" />
          <span className="block text-right font-mono text-xs text-faint">{message.length}/500</span>
        </label>

        {error && <p role="alert" className="rounded-sm border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
        {result && <div role="status" className="rounded-sm border border-teal/30 bg-teal/10 p-3 text-sm text-hi">Delivered to {result.delivered} of {result.total} users.{result.withoutNotificationToken > 0 && ` ${result.withoutNotificationToken} have no registered device token.`}{result.failed > 0 && ` ${result.failed} could not be reached.`}</div>}

        <div className="flex justify-end border-t border-border pt-5">
          <button type="submit" disabled={sending || !message.trim()} className="inline-flex items-center gap-2 rounded-sm bg-gold px-5 py-3 text-sm font-semibold text-surface transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
            <Send size={15} />{sending ? "Sending…" : "Send notification"}
          </button>
        </div>
      </form>
    </div>
  );
}
