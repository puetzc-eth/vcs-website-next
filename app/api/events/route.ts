import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/db";

// GET /api/events - List all events
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const published = searchParams.get("published");
    const upcoming = searchParams.get("upcoming");
    const category = searchParams.get("category");

    const where: any = {};
    
    if (published === "true") {
      where.published = true;
    }
    
    if (upcoming === "true") {
      where.startDate = { gte: new Date() };
    }
    
    if (category) {
      where.category = category;
    }

    const events = await prisma.event.findMany({
      where,
      include: {
        author: { select: { name: true, username: true } },
        _count: { select: { registrations: true } },
      },
      orderBy: { startDate: "asc" },
    });

    return NextResponse.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}

// POST /api/events - Create new event
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (!["EDITOR", "ADMIN"].includes(userRole)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data = await request.json();
    const username = (session.user as any).username;

    // Validate required fields
    if (!data.slug || !data.titleDe || !data.descriptionDe || !data.startDate) {
      return NextResponse.json(
        { error: "Titel, Beschreibung, Slug und Startdatum sind erforderlich" },
        { status: 400 }
      );
    }

    // Find or create user
    let user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          username,
          email: session.user.email,
          name: session.user.name,
          role: userRole,
        },
      });
    }

    // Check if slug already exists
    const existingEvent = await prisma.event.findUnique({
      where: { slug: data.slug },
    });

    if (existingEvent) {
      return NextResponse.json(
        { error: "Ein Event mit diesem Slug existiert bereits" },
        { status: 400 }
      );
    }

    const event = await prisma.event.create({
      data: {
        slug: data.slug,
        titleDe: data.titleDe,
        titleEn: data.titleEn || null,
        descriptionDe: data.descriptionDe,
        descriptionEn: data.descriptionEn || null,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        location: data.location || null,
        isOnline: data.isOnline || false,
        requiresRegistration: data.requiresRegistration || false,
        maxParticipants: data.maxParticipants ? parseInt(data.maxParticipants) : null,
        registrationDeadline: data.registrationDeadline ? new Date(data.registrationDeadline) : null,
        registrationUrl: data.registrationUrl || null,
        imageUrl: data.imageUrl || null,
        published: data.published || false,
        featured: data.featured || false,
        category: data.category || "OTHER",
        authorId: user.id,
      },
    });

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to create event";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
