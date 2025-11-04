import { NextResponse } from "next/server";
import { searchPeople } from "@/app/api/people/search_people";

export async function POST(req) {
  try {
    const body = await req.json();
    const data = await searchPeople(body);
    return NextResponse.json(data);
  } catch (err) {
    console.error("Error in /api/people/search:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
