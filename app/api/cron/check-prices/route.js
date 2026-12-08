import { NextResponse } from "next/server";

export async function POST(request) {
    try {
        const authHeader = request.headers.get("authorization");
        const cronSecret = process.env.CRON_SECRET;

        if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
    } catch (error) {
        
    }
}

export async function GET() {
    return NextResponse.json({
        message: "Price check endpoint is working. Use POST to trigger."
    })
}