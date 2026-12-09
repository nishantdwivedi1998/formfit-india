/**
 * Runs tasks with a small concurrency limit so a big batch doesn't exhaust
 * memory on phones. Stops picking up new work once the signal is aborted.
 */
export async function runQueue<T>(
  items: T[],
  task: (item: T, signal: AbortSignal) => Promise<void>,
  opts: { concurrency?: number; signal: AbortSignal },
): Promise<void> {
  const limit = Math.max(1, opts.concurrency ?? 1);
  let index = 0;
  const next = async (): Promise<void> => {
    while (index < items.length && !opts.signal.aborted) {
      const item = items[index++];
      await task(item, opts.signal);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, next));
}
