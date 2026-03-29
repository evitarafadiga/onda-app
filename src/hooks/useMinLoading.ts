import { useState, useCallback } from "react";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Returns an `isLoading` flag and a `run()` wrapper.
 * Guarantees the flag stays `true` for at least `minMs` milliseconds,
 * even if the underlying async fn resolves faster.
 */
export function useMinLoading(minMs = 2000) {
  const [isLoading, setIsLoading] = useState(false);

  const run = useCallback(
    async <T>(asyncFn: () => Promise<T>): Promise<T> => {
      setIsLoading(true);
      try {
        const [result] = await Promise.all([asyncFn(), sleep(minMs)]);
        return result;
      } finally {
        setIsLoading(false);
      }
    },
    [minMs]
  );

  return { isLoading, run };
}
