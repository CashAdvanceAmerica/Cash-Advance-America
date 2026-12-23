/** Small presentational helpers for the admin area (server components, no client JS). */
export const btn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors";
export const btnGold = `${btn} bg-gold-400 text-navy-950 hover:bg-gold-300`;
export const btnGhost = `${btn} border border-navy-900/15 text-navy-900 hover:bg-navy-900/10`;

export function LogoutButton() {
  return (
    <form action="/api/admin/logout" method="post">
      <button type="submit" className={btnGhost}>
        Sign out
      </button>
    </form>
  );
}

export function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass mx-auto max-w-lg rounded-2xl p-8">
      <h1 className="text-2xl font-semibold text-navy-900">{title}</h1>
      <div className="mt-3 text-silver-300">{children}</div>
    </div>
  );
}
