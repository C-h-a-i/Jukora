export interface Subscription {
  status: "trial" | "pending" | "active" | "expired";
  trial_ends_at: string;
  paid_until: string | null;
  pending_until: string | null;
  notice: string | null;
}

export type AccessMode = "free" | "trial" | "pending" | "active" | "expired";
export interface Access {
  mode: AccessMode;
  canWrite: boolean;
  endsAt: Date | null;
  daysLeft: number;
  banner: "trial" | "trial-ending" | "renew-soon" | "pending" | null;
}

const DAY = 86400000;

/** `billing` false means FeeBook is free right now: everyone can edit and no plan banners show. */
export function getAccess(sub: Subscription | null, now = new Date(), billing = true): Access {
  if (!billing) return { mode: "free", canWrite: true, endsAt: null, daysLeft: 0, banner: null };
  if (!sub) return { mode: "expired", canWrite: false, endsAt: null, daysLeft: 0, banner: null };
  const t = now.getTime();
  const paid = sub.paid_until ? new Date(sub.paid_until) : null;
  const pending = sub.pending_until ? new Date(sub.pending_until) : null;
  const trial = new Date(sub.trial_ends_at);
  const left = (d: Date) => Math.max(0, Math.ceil((d.getTime() - t) / DAY));

  if (sub.status === "pending" && pending && pending.getTime() > t) {
    return { mode: "pending", canWrite: true, endsAt: pending, daysLeft: left(pending), banner: "pending" };
  }
  if (paid && paid.getTime() > t) {
    const d = left(paid);
    return { mode: "active", canWrite: true, endsAt: paid, daysLeft: d, banner: d <= 3 ? "renew-soon" : null };
  }
  if (sub.status === "trial" && trial.getTime() > t) {
    const d = left(trial);
    return { mode: "trial", canWrite: true, endsAt: trial, daysLeft: d, banner: d <= 2 ? "trial-ending" : "trial" };
  }
  return { mode: "expired", canWrite: false, endsAt: paid ?? trial, daysLeft: 0, banner: null };
}
