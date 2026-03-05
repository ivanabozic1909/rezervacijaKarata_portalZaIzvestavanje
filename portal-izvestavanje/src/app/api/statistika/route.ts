import { NextResponse } from "next/server";
import { db } from "@/db";
import { statistikaKoncerti, statistikaLokacije } from "@/db/schema";

export async function GET() {

  const koncerti = await db.select().from(statistikaKoncerti);

  const lokacije = await db.select().from(statistikaLokacije);

  return NextResponse.json({
    koncerti,
    lokacije
  });
}