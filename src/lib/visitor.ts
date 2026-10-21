/** A random ID kept in this browser, used only to count one profile view per visitor per day. */
const KEY = "feebook.visitor";

export function visitorId(): string | null {
  try {
    let id = localStorage.getItem(KEY);
    if (!id || !/^[A-Za-z0-9-]{16,64}$/.test(id)) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return null; // storage blocked: don't count
  }
}
