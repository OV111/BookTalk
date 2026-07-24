import { NextResponse } from "next/server";
import { connectToDatabase } from "@/database/mongoose";

export async function GET() {
  console.log("🔍 Testing DB connection...");
  try {
    const mongoose = await connectToDatabase();
    console.log("✅ Connected to DB, readyState:", mongoose.connection.readyState);

    // Try to insert a document into a test collection
    const TestModel = mongoose.models.Test || mongoose.model("Test", new mongoose.Schema({ name: String, date: Date }));
    const doc = await TestModel.create({ name: "test-" + Date.now(), date: new Date() });
    console.log("✅ Test document inserted:", doc.toObject());

    // Clean up (optional)
    await TestModel.deleteMany({});

    return NextResponse.json({ success: true, message: "Connection and insert worked!" });
  } catch (error) {
    console.error("❌ Database test failed:", error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}