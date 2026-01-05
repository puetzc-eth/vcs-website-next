import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { hasRole, UserRole } from "@/lib/auth/roles";
import prisma from "@/lib/db";

// GET single page
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const page = await prisma.page.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, username: true } },
        lastEditor: { select: { id: true, name: true, username: true } },
      },
    });

    if (!page) {
      return NextResponse.json({ error: "Seite nicht gefunden" }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error) {
    console.error("Error fetching page:", error);
    return NextResponse.json(
      { error: "Fehler beim Laden der Seite" },
      { status: 500 }
    );
  }
}

// PUT update page
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const body = await request.json();

    // Check if page exists
    const existingPage = await prisma.page.findUnique({
      where: { id },
    });

    if (!existingPage) {
      return NextResponse.json({ error: "Seite nicht gefunden" }, { status: 404 });
    }

    // Find or create user for lastEditor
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

    // Check slug uniqueness if changed
    if (slug && slug !== existingPage.slug) {
      const slugExists = await prisma.page.findUnique({
        where: { slug },
      });

      if (slugExists) {
        return NextResponse.json(
          { error: "Eine Seite mit diesem Slug existiert bereits" },
          { status: 400 }
        );
      }
    }

    // Update page
    const page = await prisma.page.update({
      where: { id },
      data: {
        slug: slug || existingPage.slug,
        titleDe: titleDe || existingPage.titleDe,
        titleEn: titleEn !== undefined ? titleEn : existingPage.titleEn,
        contentDe: contentDe || existingPage.contentDe,
        contentEn: contentEn !== undefined ? contentEn : existingPage.contentEn,
        metaDescDe: metaDescDe !== undefined ? metaDescDe : existingPage.metaDescDe,
        metaDescEn: metaDescEn !== undefined ? metaDescEn : existingPage.metaDescEn,
        published: published !== undefined ? published : existingPage.published,
        publishedAt:
          published && !existingPage.published
            ? new Date()
            : existingPage.publishedAt,
        menuCategory: menuCategory !== undefined ? menuCategory : existingPage.menuCategory,
        menuOrder: menuOrder !== undefined ? menuOrder : existingPage.menuOrder,
        lastEditorId: user.id,
      },
    });

    return NextResponse.json(page);
  } catch (error) {
    console.error("Error updating page:", error);
    return NextResponse.json(
      { error: "Fehler beim Aktualisieren der Seite" },
      { status: 500 }
    );
  }
}

// DELETE page
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });
    }

    const role = (session.user.role as UserRole) ?? "guest";
    if (!hasRole(role, "admin")) {
      return NextResponse.json(
        { error: "Nur Admins können Seiten löschen" },
        { status: 403 }
      );
    }

    const { id } = await params;

    await prisma.page.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting page:", error);
    return NextResponse.json(
      { error: "Fehler beim Löschen der Seite" },
      { status: 500 }
    );
  }
}
