import { useEffect, useState } from "react";

export default function useFetch(loader, dependencies = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });

  useEffect(() => {
    let mounted = true;
    setState((current) => ({ ...current, loading: true }));

    loader()
      .then((data) => mounted && setState({ data, loading: false, error: null }))
      .catch((error) => mounted && setState({ data: null, loading: false, error }));

    return () => {
      mounted = false;
    };
  }, dependencies);

  return state;
}
