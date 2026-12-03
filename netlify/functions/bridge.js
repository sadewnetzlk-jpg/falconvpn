export async function handler(event) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ success: false, msg: "Method Not Allowed" })
    };
  }

  try {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
    const body = JSON.parse(event.body || "{}");
    const baseUrl = process.env.XUI_BASE_URL || "https://172.237.80.83:2054/tZut2rTziDmxqRShCd";
    const username = process.env.XUI_USERNAME || body.username;
    const password = process.env.XUI_PASSWORD || body.password;

    if (!username || !password) {
      return {
        statusCode: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ success: false, msg: "Missing 3X-UI username or password" })
      };
    }

    const loginRes = await fetch(`${baseUrl}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ username, password }).toString()
    });

    const rawCookie = loginRes.headers.get("set-cookie") || "";
    const sessionCookie = rawCookie.split(";")[0];
    const loginData = await loginRes.json().catch(() => ({}));

    if (!loginRes.ok || !loginData.success || !sessionCookie) {
      return {
        statusCode: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ success: false, msg: loginData.msg || "3X-UI Login Failed" })
      };
    }

    const addRes = await fetch(`${baseUrl}/panel/api/inbounds/addClient`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Cookie": sessionCookie
      },
      body: JSON.stringify({
        id: Number(body.inboundId),
        settings: JSON.stringify({ clients: [body.client] })
      })
    });

    const text = await addRes.text();
    return {
      statusCode: addRes.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: text
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ success: false, msg: "3X-UI Direct Error: " + err.message })
    };
  }
}
