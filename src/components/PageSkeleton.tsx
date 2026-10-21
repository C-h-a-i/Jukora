/** Grey placeholder blocks shown while a screen loads (calmer than a spinner on slow networks). */
export function PageSkeleton({ blocks = [112, 72, 160] }: { blocks?: number[] }) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      {blocks.map((h, i) => (
        <div key={i} className="animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" style={{ height: h }} />
      ))}
    </div>
  );
}
