// User roles for VCS website
export type UserRole = "admin" | "editor" | "member" | "guest";

// Specific users with admin access (by username)
const ADMIN_USERS = ["puetzc"];

// Map VSETH groups to VCS roles
// Adjust these group names based on actual VSETH group structure
const ROLE_MAPPINGS: Record<string, UserRole> = {
  // VCS Vorstand - full admin access
  "vcs-vorstand": "admin",
  "vcs-praesident": "admin",
  "vcs-admin": "admin",
  
  // VCS active members who can edit content
  "vcs-aktiv": "editor",
  "vcs-redaktion": "editor",
  
  // Regular VCS members
  "vcs-mitglied": "member",
  "vcs": "member",
};

// Fallback: Email domains that grant member access
const MEMBER_EMAIL_DOMAINS = ["ethz.ch", "student.ethz.ch"];

/**
 * Determine user role based on VSETH groups and email
 */
export function getUserRole(groups: string[] = [], email?: string | null, username?: string | null): UserRole {
  // Check if user is in admin list
  if (username && ADMIN_USERS.includes(username.toLowerCase())) {
    return "admin";
  }
  
  // Check groups for role mappings (highest role wins)
  const roles: UserRole[] = [];
  
  for (const group of groups) {
    const normalizedGroup = group.toLowerCase();
    
    // Check direct mapping
    if (ROLE_MAPPINGS[normalizedGroup]) {
      roles.push(ROLE_MAPPINGS[normalizedGroup]);
    }
    
    // Check if group contains key patterns
    for (const [pattern, role] of Object.entries(ROLE_MAPPINGS)) {
      if (normalizedGroup.includes(pattern)) {
        roles.push(role);
      }
    }
  }
  
  // Return highest role
  if (roles.includes("admin")) return "admin";
  if (roles.includes("editor")) return "editor";
  if (roles.includes("member")) return "member";
  
  // Fallback: Check if ETH email → grant member access
  if (email) {
    const domain = email.split("@")[1]?.toLowerCase();
    if (domain && MEMBER_EMAIL_DOMAINS.includes(domain)) {
      return "member";
    }
  }
  
  return "guest";
}

/**
 * Check if user has at least the required role
 */
export function hasRole(userRole: UserRole, requiredRole: UserRole): boolean {
  const roleHierarchy: Record<UserRole, number> = {
    admin: 4,
    editor: 3,
    member: 2,
    guest: 1,
  };
  
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
}

/**
 * Check if user can perform specific actions
 */
export const permissions = {
  canEditContent: (role: UserRole) => hasRole(role, "editor"),
  canManageUsers: (role: UserRole) => hasRole(role, "admin"),
  canAccessAdmin: (role: UserRole) => hasRole(role, "editor"),
  canViewMemberContent: (role: UserRole) => hasRole(role, "member"),
};
