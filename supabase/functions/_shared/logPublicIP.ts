export async function logPublicIP() {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    if (!res.ok) {
      console.error("❌ Failed to fetch public IP:", res.status, res.statusText);
      return;
    }
    const data = await res.json();
    console.log("🌍 Outgoing public IP detected:", data.ip);
    return data.ip;
  } catch (err) {
    console.error("❌ Error fetching public IP:", err);
    return null;
  }
}