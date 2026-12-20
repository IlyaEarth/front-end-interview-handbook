// deduplicate concurrent requests

function createRequestCache<K, V>(
  loader: (key: K) => Promise<V>
) {
  const values = new Map<K, V>();
  const pending = new Map<K, Promise<V>>();

  return (key: K) => {
    if (values.has(key)) {
      return Promise.resolve(values.get(key)!);
    }

    const existingPromise = pending.get(key);

    if (existingPromise) {
      return existingPromise;
    }

    const promise = loader(key)
      .then((value) => {
        values.set(key, value);
        pending.delete(key);

        return value;
      })
      .catch((error) => {
        pending.delete(key);
        throw error;
      });

    pending.set(key, promise);
    
    return promise;
  };
}
