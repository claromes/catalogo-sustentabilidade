export async function fetchResources(query, signal) {
  const response = await fetch(query ? `/api/recursos?${query}` : "/api/recursos", { signal });

  if (!response.ok) {
    throw new Error("Não foi possível carregar os recursos.");
  }

  return response.json();
}
