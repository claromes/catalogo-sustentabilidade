export async function fetchResources(query, signal) {
  const response = await fetch(query ? `/api/recursos?${query}` : "/api/recursos", { signal });

  if (!response.ok) {
    throw new Error("Não foi possível carregar os recursos.");
  }

  return response.json();
}

export async function fetchResource(id, signal) {
  const response = await fetch(`/api/recursos/${encodeURIComponent(id)}`, { signal });

  if (response.status === 404 || response.status === 422) {
    throw new Error("Recurso não encontrado.");
  }
  if (!response.ok) {
    throw new Error("Não foi possível carregar o recurso. Tente recarregar a página.");
  }

  return response.json();
}
