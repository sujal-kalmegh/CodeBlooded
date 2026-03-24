import { NextRequest, NextResponse } from "next/server"
import twilio from "twilio"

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

    // Clean and validate phone number
    let cleanPhone = phone.replace(/\D/g, "")
    
    // Add country code if not present (default to India +91)
    if (cleanPhone.length === 10) {
      cleanPhone = `+91${cleanPhone}`
    } else if (!cleanPhone.startsWith("+")) {
      cleanPhone = `+${cleanPhone}`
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

    const accountSid = process.env.TWILIO_ACCOUNT_SID
    const authToken = process.env.TWILIO_AUTH_TOKEN
    const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER

    if (!accountSid || !authToken || !twilioPhoneNumber) {
      console.warn("Twilio credentials not configured. SMS not sent.")
      // Return success even without credentials for development
      return NextResponse.json({
        success: true,
        message: "SMS would be sent (Twilio not configured)",
        smsContent: message,
      })
    }

    const client = twilio(accountSid, authToken)

    const result = await client.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: cleanPhone,
    })

    return NextResponse.json({
      success: true,
      message: "SMS sent successfully",
      sid: result.sid,
    })
  } catch (error) {
    console.error("Twilio SMS error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to send SMS" },
      { status: 500 }
    )
  }
}
