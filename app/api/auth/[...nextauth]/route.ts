import NextAuth from "next-auth";
import type { NextAuthOptions } from "next-auth";
import KeycloakProvider from "next-auth/providers/keycloak";
import { getUserRole, UserRole } from "@/lib/auth/roles";

export const authOptions: NextAuthOptions = {
  providers: [
    KeycloakProvider({
      id: "vseth", // Custom ID for callback URL: /api/auth/callback/vseth
      name: "VSETH",
      clientId: process.env.VSETH_CLIENT_ID!,
      clientSecret: process.env.VSETH_CLIENT_SECRET!,
      issuer: process.env.VSETH_ISSUER,
      authorization: {
        params: {
          scope: "openid profile email roles",
        },
      },
      profile(profile) {
        const groups = profile.groups ?? [];
        // VSETH roles might come from roles claim
        const vsethRoles = profile.roles ?? profile.realm_access?.roles ?? [];
        const allGroups = [...groups, ...vsethRoles];
        const username = profile.preferred_username;
        const role = getUserRole(allGroups, profile.email, username);
        
        return {
          id: profile.sub,
          name: profile.name ?? profile.preferred_username,
          email: profile.email,
          image: profile.picture ?? null,
          // Custom fields from VSETH
          username: username,
          groups: allGroups,
          role: role,
        };
      },
    }),
  ],
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  callbacks: {
    async jwt({ token, user, account }) {
      // Initial sign in
      if (account && user) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.accessTokenExpires = account.expires_at ? account.expires_at * 1000 : 0;
        token.id = user.id;
        token.username = (user as { username?: string }).username;
        token.groups = (user as { groups?: string[] }).groups ?? [];
        token.role = ((user as { role?: UserRole }).role ?? "guest") as UserRole;
      }

      // Return previous token if the access token has not expired yet
      if (Date.now() < (token.accessTokenExpires as number)) {
        return token;
      }

      // Access token has expired, try to refresh it
      return refreshAccessToken(token);
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.id as string;
        (session.user as { username?: string }).username = token.username as string;
        (session.user as { groups?: string[] }).groups = token.groups as string[];
        (session.user as { role?: string }).role = token.role as string;
        (session as { accessToken?: string }).accessToken = token.accessToken as string;
      }
      return session;
    },
  },
  events: {
    async signOut({ token }) {
      // Logout from Keycloak as well
      if (token.accessToken) {
        const issuer = process.env.VSETH_ISSUER;
        const logoutUrl = `${issuer}/protocol/openid-connect/logout`;
        try {
          await fetch(logoutUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
              client_id: process.env.VSETH_CLIENT_ID!,
              client_secret: process.env.VSETH_CLIENT_SECRET!,
              refresh_token: token.refreshToken as string,
            }),
          });
        } catch (error) {
          console.error("Error logging out from Keycloak:", error);
        }
      }
    },
  },
};

async function refreshAccessToken(token: Record<string, unknown>) {
  try {
    const issuer = process.env.VSETH_ISSUER;
    const url = `${issuer}/protocol/openid-connect/token`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        client_id: process.env.VSETH_CLIENT_ID!,
        client_secret: process.env.VSETH_CLIENT_SECRET!,
        grant_type: "refresh_token",
        refresh_token: token.refreshToken as string,
      }),
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      throw refreshedTokens;
    }

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
    };
  } catch (error) {
    console.error("Error refreshing access token:", error);
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
