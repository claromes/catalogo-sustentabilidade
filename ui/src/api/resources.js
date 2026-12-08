export async function fetchResources(signal) {
  const response = await fetch("/api/recursos", { signal });

  if (!response.ok) {
    throw new Error("Não foi possível carregar os recursos.");
  }

  return response.json();
}
