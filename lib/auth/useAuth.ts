"use client";

import { useSession } from "next-auth/react";
import { UserRole, hasRole, permissions } from "@/lib/auth/roles";

export function useAuth() {
  const { data: session, status } = useSession();
  
  const user = session?.user;
  const role = (user?.role as UserRole) ?? "guest";
  const isLoading = status === "loading";
  const isAuthenticated = status === "authenticated";
  
  return {
    user,
    role,
    isLoading,
    isAuthenticated,
    
    // Role checks
    isAdmin: role === "admin",
    isEditor: hasRole(role, "editor"),
    isMember: hasRole(role, "member"),
    
    // Permission checks
    canEditContent: permissions.canEditContent(role),
    canManageUsers: permissions.canManageUsers(role),
    canAccessAdmin: permissions.canAccessAdmin(role),
    canViewMemberContent: permissions.canViewMemberContent(role),
    
    // Helper function for custom role checks
    hasRole: (requiredRole: UserRole) => hasRole(role, requiredRole),
  };
}
