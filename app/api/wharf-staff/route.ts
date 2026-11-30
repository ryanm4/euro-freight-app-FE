export async function GET() {
  try {
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/wharf`, {
      cache: "no-store",
    })

    const data = await res.json()
    return Response.json(data, { status: res.status })
  } catch (error) {
    console.error("GET wharf-staff error:", error)
    return Response.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/wharf`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: request.signal,
    })

    const data = await res.json()
    return Response.json(data, { status: res.status })
  } catch (error) {
    console.error("POST wharf-staff error:", error)
    return Response.json({ error: "Internal server error" }, { status: 500 })
  }
}
