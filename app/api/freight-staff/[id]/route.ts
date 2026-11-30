export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const res = await fetch(
      `${process.env.BACKEND_URL}/api/v1/freight_staff/${encodeURIComponent(id)}`,
      { cache: "no-store", signal: request.signal }
    )

    const data = await res.json()
    return Response.json(data, { status: res.status })
  } catch (error) {
    console.error("GET freight-staff/[id] error:", error)
    return Response.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const body = await request.json()
    const res = await fetch(
      `${process.env.BACKEND_URL}/api/v1/freight_staff/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: request.signal,
      }
    )

    const data = await res.json()
    return Response.json(data, { status: res.status })
  } catch (error) {
    console.error("PUT freight-staff/[id] error:", error)
    return Response.json({ error: "Internal server error" }, { status: 500 })
  }
}
