import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/db";

// GET /api/events/[id] - Get single event
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        author: { select: { name: true, username: true } },
        registrations: {
          orderBy: { createdAt: "desc" },
        },
        _count: { select: { registrations: true } },
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json(event);
  } catch (error) {
    console.error("Error fetching event:", error);
    return NextResponse.json(
      { error: "Failed to fetch event" },
      { status: 500 }
    );
  }
}

// PUT /api/events/[id] - Update event
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (!["EDITOR", "ADMIN"].includes(userRole)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const data = await request.json();
    const username = (session.user as any).username;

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

    // Check if new slug conflicts with another event
    if (data.slug) {
      const existingEvent = await prisma.event.findFirst({
        where: { slug: data.slug, id: { not: id } },
      });
      if (existingEvent) {
        return NextResponse.json(
          { error: "Ein Event mit diesem Slug existiert bereits" },
          { status: 400 }
        );
      }
    }

    const event = await prisma.event.update({
      where: { id },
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
        lastEditorId: user.id,
      },
    });

    return NextResponse.json(event);
  } catch (error) {
    console.error("Error updating event:", error);
    return NextResponse.json(
      { error: "Failed to update event" },
      { status: 500 }
    );
  }
}

// DELETE /api/events/[id] - Delete event
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (!["EDITOR", "ADMIN"].includes(userRole)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    await prisma.event.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting event:", error);
    return NextResponse.json(
      { error: "Failed to delete event" },
      { status: 500 }
    );
  }
}
