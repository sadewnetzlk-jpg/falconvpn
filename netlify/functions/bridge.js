export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST, OPTIONS"
      },
      body: ""
    };
  }
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ success: false, msg: "Method Not Allowed" })
    };
  }
  try {
    const body = JSON.parse(event.body || "{}");
    const targetUrl = process.env.BRIDGE_ENDPOINT || "https://vpn.sauronzznet.dpdns.org:2053/api-bridge";
    const payload = {
      ...body,
      username: process.env.XUI_USERNAME || body.username,
      password: process.env.XUI_PASSWORD || body.password
    };
    const res = await fetch(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const text = await res.text();
    return {
      statusCode: res.status,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      body: text
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ success: false, msg: "Bridge Proxy Error: " + err.message })
    };
  }
}
