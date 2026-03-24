import { NextRequest, NextResponse } from "next/server"

interface SMSRequestBody {
  phone: string
  studentName: string
  outTime?: string
  returnTime?: string
  type: "approved" | "rejected"
}

export async function POST(request: NextRequest) {
  try {
    const body: SMSRequestBody = await request.json()
    const { phone, studentName, outTime, returnTime, type } = body

    if (!phone || !studentName || !type) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Validate phone number (10 digits)
    const cleanPhone = phone.replace(/\D/g, "")
    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { error: "Invalid phone number" },
        { status: 400 }
      )
    }

    let message: string

    if (type === "approved") {
      const formattedOutTime = outTime
        ? new Date(outTime).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })
        : "N/A"
      const formattedReturnTime = returnTime
        ? new Date(returnTime).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })
        : "N/A"

      message = `HostelSync: Your ward ${studentName} has been granted a gate pass. Out: ${formattedOutTime}, Return: ${formattedReturnTime}. -Warden`
    } else {
      message = `HostelSync: Gate pass request by your ward ${studentName} was not approved. Contact warden for details.`
    }

    const apiKey = process.env.FAST2SMS_API_KEY

    if (!apiKey) {
      console.warn("FAST2SMS_API_KEY not configured. SMS not sent.")
      // Return success even without API key for development
      return NextResponse.json({
        success: true,
        message: "SMS would be sent (API key not configured)",
        smsContent: message,
      })
    }

    // Call Fast2SMS API
    const response = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        route: "q",
        message,
        language: "english",
        flash: 0,
        numbers: cleanPhone,
      }),
    })

    const result = await response.json()

    if (!response.ok || result.return === false) {
      console.error("Fast2SMS error:", result)
      return NextResponse.json(
        { error: result.message || "Failed to send SMS" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "SMS sent successfully",
    })
  } catch (error) {
    console.error("SMS API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
