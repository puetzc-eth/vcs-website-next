import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { hasRole, UserRole } from "@/lib/auth/roles";
import prisma from "@/lib/db";

// GET all pages
export async function GET() {
  try {
    const pages = await prisma.page.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        author: { select: { id: true, name: true, username: true } },
        lastEditor: { select: { id: true, name: true, username: true } },
      },
    });

    return NextResponse.json(pages);
  } catch (error) {
    console.error("Error fetching pages:", error);
    return NextResponse.json(
      { error: "Fehler beim Laden der Seiten" },
      { status: 500 }
    );
  }
}

// POST create new page
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });
    }

    const role = (session.user.role as UserRole) ?? "guest";
    if (!hasRole(role, "editor")) {
      return NextResponse.json(
        { error: "Keine Berechtigung" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      slug,
      titleDe,
      titleEn,
      contentDe,
      contentEn,
      metaDescDe,
      metaDescEn,
      published,
      menuCategory,
      menuOrder,
    } = body;

    // Validation
    if (!slug || !titleDe || !contentDe) {
      return NextResponse.json(
        { error: "Slug, Titel (DE) und Inhalt (DE) sind erforderlich" },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const existingPage = await prisma.page.findUnique({
      where: { slug },
    });

    if (existingPage) {
      return NextResponse.json(
        { error: "Eine Seite mit diesem Slug existiert bereits" },
        { status: 400 }
      );
    }

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { username: session.user.username as string },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          username: session.user.username as string,
          email: session.user.email || undefined,
          name: session.user.name || undefined,
          role: role === "admin" ? "ADMIN" : role === "editor" ? "EDITOR" : "MEMBER",
        },
      });
    }

    // Create page
    const page = await prisma.page.create({
      data: {
        slug,
        titleDe,
        titleEn: titleEn || null,
        contentDe,
        contentEn: contentEn || null,
        metaDescDe: metaDescDe || null,
        metaDescEn: metaDescEn || null,
        published: published || false,
        publishedAt: published ? new Date() : null,
        menuCategory: menuCategory || null,
        menuOrder: menuOrder || null,
        authorId: user.id,
      },
    });

    return NextResponse.json(page, { status: 201 });
  } catch (error) {
    console.error("Error creating page:", error);
    return NextResponse.json(
      { error: "Fehler beim Erstellen der Seite" },
      { status: 500 }
    );
  }
}
