// Backward-compatible proxy: /api/mistakes → /api/lessons
// Keeps old endpoints working while everything migrates to /api/lessons.

import { NextRequest } from "next/server";
import { GET as lessonsGET, POST as lessonsPOST, PATCH as lessonsPATCH, DELETE as lessonsDELETE } from "../lessons/route";

export async function GET(request: NextRequest) {
  return lessonsGET(request);
}

export async function POST(request: NextRequest) {
  return lessonsPOST(request);
}

export async function PATCH(request: NextRequest) {
  return lessonsPATCH(request);
}

export async function DELETE(request: NextRequest) {
  return lessonsDELETE(request);
}
