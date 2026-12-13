import { useState, useEffect } from "react";

/**
 * Custom hook to debounce any fast-changing value.
 * Used for search input rate-limiting to prevent unnecessary REST API requests.
 */
export function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
<<<<<<< HEAD
}
=======
}
>>>>>>> origin/main
