import { useCallback, useContext, useEffect, useMemo, useState } from "react";

import { SearchParamsContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";

const useDynamicSearchParams =
  typeof window === "undefined"
    ? require("next/dist/server/app-render/dynamic-rendering")
        .useDynamicSearchParams
    : undefined;

export function useSearchParams() {
  useDynamicSearchParams?.("useSearchParams()");
  const dynamicSearchParams = useContext(SearchParamsContext);

  console.log(dynamicSearchParams?.toString())

  const [raw, setRaw] = useState(() =>
    useDynamicSearchParams
      ? dynamicSearchParams?.toString()
      : window.location.search,
  );

  useEffect(() => {
    const onPop = () => setRaw(window.location.search);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const params = useMemo(() => new URLSearchParams(raw), [raw]);

  const setParams = useCallback(
    (next: URLSearchParams | ((prev: URLSearchParams) => URLSearchParams)) => {
      const resolved =
        typeof next === "function" ? next(new URLSearchParams(raw)) : next;
      const qs = resolved.toString();
      const url = qs
        ? `${window.location.pathname}?${qs}`
        : window.location.pathname;
      window.history.pushState(null, "", url);
      setRaw(window.location.search); // sync state
    },
    [raw],
  );

  return [params, setParams] as const;
}
