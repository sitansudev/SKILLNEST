import { withAuth } from "next-auth/middleware";

// Coarse gate; every page and action also re-checks the user server-side.
export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      if (!token) return false;
      if (req.nextUrl.pathname.startsWith("/admin")) return token.role === "ADMIN";
      return true;
    },
  },
});

export const config = { matcher: ["/dashboard/:path*", "/admin/:path*"] };
