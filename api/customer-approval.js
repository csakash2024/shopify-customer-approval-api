export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const authorization = req.headers.authorization || "";

  if (authorization !== `Bearer ${process.env.APPROVAL_API_KEY}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const email = String(req.query.email || "")
    .trim()
    .toLowerCase();

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  const response = await fetch(
    `${process.env.SUPABASE_URL}/rest/v1/customer_approvals?select=status&email=eq.${encodeURIComponent(email)}`,
    {
      method: "GET",
      headers: {
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json"
      }
    }
  );

  if (!response.ok) {
  const errorText = await response.text();

  console.error("Supabase error:", errorText);

  return res.status(500).json({
    error: "Database error",
    details: errorText
  });
}
  const rows = await response.json();

  if (rows.length === 0) {
    return res.status(200).json({
      status: "PENDING"
    });
  }

  return res.status(200).json({
    status: rows[0].status
  });
}// JavaScript Document