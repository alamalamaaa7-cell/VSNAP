import { withAuth } from "next-auth/middleware";

export default withAuth({
  callbacks: {
    authorized: ({ token }) =>
      token?.role === "ADMIN" && token.email === "lamzy103@gmail.com"
  },
  pages: { signIn: "/" }
});

export const config = {
  matcher: ["/admin/:path*"]
};