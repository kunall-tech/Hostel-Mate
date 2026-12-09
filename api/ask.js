module.exports = async function handler(req, res) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (req.method === "GET") {
    return res.status(200).json({ configured: Boolean(apiKey) });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!apiKey) {
    return res.status(503).json({ configured: false, error: "GEMINI_API_KEY not configured on server" });
  }

  try {
    const { query, tone = "friendly", liveSnapshot = {}, allowedActions = [] } = req.body || {};
    if (!query || typeof query !== "string") {
      return res.status(400).json({ error: "Missing query" });
    }

    const systemInstruction = [
      "You are HostelMate, a friendly campus hostel assistant for Team Enthusiast.",
      `Respond in ${tone === "hinglish" ? "natural Hinglish (Hindi+English)" : tone === "concise" ? "concise bullet points" : "warm, conversational English"}.`,
      "STRICT GROUNDING RULE: Base every fact strictly on the LIVE_SNAPSHOT JSON. Never invent availability, nearest distances without route data, gate-pass permissions, or repair ETAs.",
      `Allowed JSON actions: ${JSON.stringify(allowedActions)}.`,
      "Return ONLY valid JSON matching: { \"action\": \"find_facility\" | \"track_request\" | \"prepare_gate_pass\" | \"prepare_complaint\" | \"answer\", \"facilityCategory\"?: \"cooler\"|\"laundry\"|\"space\", \"requestedBlock\"?: \"A\"|\"B\"|\"Mess\"|null, \"targetId\"?: string|null, \"reply\"?: string }.",
      "Prefer action=\"find_facility\" for cooler/water/laundry/wifi queries, action=\"track_request\" for HM-/GP- tracking queries, action=\"prepare_gate_pass\" when requesting an outing/gate pass, and action=\"prepare_complaint\" when reporting/joining an issue so the UI attaches verified live cards and confirmation previews."
    ].join("\n");

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const upstream = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [
          {
            role: "user",
            parts: [{ text: `RESIDENT QUERY: ${query}\n\nLIVE_SNAPSHOT:\n${JSON.stringify(liveSnapshot)}` }]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2
        }
      })
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: "Upstream model error" });
    }

    const payload = await upstream.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText);

    if (parsed.action && !allowedActions.includes(parsed.action) && parsed.action !== "answer") {
      parsed.action = "answer";
    }
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: "Failed to interpret query" });
  }
};
