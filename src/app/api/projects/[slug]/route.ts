import { NextResponse } from "next/server";
import { getProjectBySlugFromDb, getSessions } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const project = getProjectBySlugFromDb(slug);

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const sessions = getSessions({ search: slug.replace(/-/g, " ") }).filter(
      (session) => session.projectName.toLowerCase() === project.name.toLowerCase()
    );

    const promptVolume = sessions.reduce((sum, session) => sum + (session.promptCount ?? 0), 0);
    const lessonCount = sessions.reduce((sum, session) => sum + (session.lessonCount ?? 0), 0);
    const activeCount = sessions.filter((session) => session.status === "active").length;

    return NextResponse.json({
      ...project,
      intelligence: {
        sessionCount: sessions.length,
        activeCount,
        lessonCount,
        promptVolume,
        hotSessions: sessions.slice(0, 3),
      },
    });
  } catch (error) {
    console.error("[API] project detail GET error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
