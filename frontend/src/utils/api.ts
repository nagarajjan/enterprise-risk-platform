const BASE_URL = "http://localhost:8000/api";

export async function fetchOverview() {
  const res = await fetch(`${BASE_URL}/risk/overview`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch risk overview");
  return res.json();
}

export async function fetchDomainRisk(domain: string) {
  const res = await fetch(`${BASE_URL}/risk/${domain}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch ${domain} risk details`);
  return res.json();
}

export async function fetchConfig() {
  const res = await fetch(`${BASE_URL}/config`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch parameter configurations");
  return res.json();
}

export async function updateConfig(payload: any) {
  const res = await fetch(`${BASE_URL}/config/update`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Failed to update parameter configurations");
  return res.json();
}

export async function fetchRules(domain?: string) {
  const url = domain ? `${BASE_URL}/config/rules?domain=${domain}` : `${BASE_URL}/config/rules`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch active calculation rules");
  return res.json();
}

export async function createRule(payload: any) {
  const res = await fetch(`${BASE_URL}/config/rules`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Failed to inject dynamic risk rule");
  }
  return res.json();
}

export async function deleteRule(ruleId: string) {
  const res = await fetch(`${BASE_URL}/config/rules/${ruleId}`, {
    method: "DELETE"
  });
  if (!res.ok) throw new Error("Failed to delete dynamic risk rule");
  return res.json();
}

export async function triggerSimulationTick() {
  const res = await fetch(`${BASE_URL}/simulation/tick`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to trigger simulation tick");
  return res.json();
}

export async function fetchLogs() {
  const res = await fetch(`${BASE_URL}/simulation/logs`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch running telemetry logs");
  return res.json();
}

export async function uploadJsonFile(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/config/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Failed to upload and import JSON data");
  }
  return res.json();
}

