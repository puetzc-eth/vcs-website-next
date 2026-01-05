import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/db";

// POST /api/events/[id]/register - Register for an event
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await request.json();
    const session = await getServerSession(authOptions);

    // Get the event
    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        _count: { select: { registrations: true } },
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event nicht gefunden" }, { status: 404 });
    }

    if (!event.published) {
      return NextResponse.json({ error: "Event nicht verfügbar" }, { status: 400 });
    }

    if (!event.requiresRegistration) {
      return NextResponse.json({ error: "Keine Anmeldung erforderlich" }, { status: 400 });
    }

    // Check registration deadline
    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      return NextResponse.json(
        { error: "Anmeldefrist abgelaufen" },
        { status: 400 }
      );
    }

    // Check if already registered
    const existingRegistration = await prisma.eventRegistration.findUnique({
      where: {
        eventId_email: {
          eventId: id,
          email: data.email,
        },
      },
    });

    if (existingRegistration) {
      return NextResponse.json(
        { error: "Du bist bereits für dieses Event angemeldet" },
        { status: 400 }
      );
    }

    // Determine status (waitlist if full)
    let status: "CONFIRMED" | "WAITLIST" = "CONFIRMED";
    if (event.maxParticipants && event._count.registrations >= event.maxParticipants) {
      status = "WAITLIST";
    }

    // Create registration
    const registration = await prisma.eventRegistration.create({
      data: {
        eventId: id,
        name: data.name,
        email: data.email,
        username: session?.user ? (session.user as any).username : null,
        dietaryRestrictions: data.dietaryRestrictions || null,
        comments: data.comments || null,
        status,
      },
    });

    return NextResponse.json({
      success: true,
      status,
      message: status === "WAITLIST" 
        ? "Du wurdest auf die Warteliste gesetzt" 
        : "Anmeldung erfolgreich!",
    }, { status: 201 });
  } catch (error) {
    console.error("Error registering for event:", error);
    return NextResponse.json(
      { error: "Anmeldung fehlgeschlagen" },
      { status: 500 }
    );
  }
}

// GET /api/events/[id]/register - Get registrations (admin only)
export async function GET(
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

    const registrations = await prisma.eventRegistration.findMany({
      where: { eventId: id },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(registrations);
  } catch (error) {
    console.error("Error fetching registrations:", error);
    return NextResponse.json(
      { error: "Failed to fetch registrations" },
      { status: 500 }
    );
  }
}

// DELETE /api/events/[id]/register - Cancel registration
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");
    const registrationId = searchParams.get("registrationId");
    
    const session = await getServerSession(authOptions);
    const isAdmin = session?.user && ["EDITOR", "ADMIN"].includes((session.user as any).role);

    if (registrationId && isAdmin) {
      // Admin can delete by registration ID
      await prisma.eventRegistration.delete({
        where: { id: registrationId },
      });
    } else if (email) {
      // Users can cancel their own registration by email
      await prisma.eventRegistration.delete({
        where: {
          eventId_email: {
            eventId: id,
            email,
          },
        },
      });
    } else {
      return NextResponse.json({ error: "Email oder Registration ID erforderlich" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error cancelling registration:", error);
    return NextResponse.json(
      { error: "Abmeldung fehlgeschlagen" },
      { status: 500 }
    );
  }
}
