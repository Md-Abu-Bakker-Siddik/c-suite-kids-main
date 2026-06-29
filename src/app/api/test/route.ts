import { getGlobalProgress } from "@/actions/queries";
import { NextResponse } from "next/server";

export async function GET(){
    const progress = await getGlobalProgress()
    return NextResponse.json({ progress });
}