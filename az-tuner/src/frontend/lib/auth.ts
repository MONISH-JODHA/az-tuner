import { NextAuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import { prisma } from "./prisma"

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },

  callbacks: {
    async signIn({ user, account, profile }) {
      if (!user.email) return false;

      try {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email },
        });

        if (!existingUser) {
          await prisma.user.create({
            data: {
              email: user.email,
              name: user.name || '',
              role: 'user', // Default role
              emailVerified: true // Google verified
            }
          });
          console.log(`Created new user: ${user.email}`);
        }

        // Process Pending Invites
        const pendingInvites = await prisma.organizationInvite.findMany({
            where: { email: user.email }
        });

        if (pendingInvites.length > 0) {
            console.log(`Found ${pendingInvites.length} pending invites for ${user.email}`);
            
            for (const invite of pendingInvites) {
                const targetUserId = existingUser?.id || (await prisma.user.findUnique({ where: { email: user.email } }))!.id;
                
                // Check if already member
                const existingMember = await prisma.organizationMember.findUnique({
                    where: {
                        userId_organizationId: {
                            userId: targetUserId,
                            organizationId: invite.organizationId
                        }
                    }
                });

                if (!existingMember) {
                     await prisma.organizationMember.create({
                        data: {
                            userId: targetUserId,
                            organizationId: invite.organizationId,
                            role: invite.role
                        }
                     });
                     console.log(`Auto-joined org ${invite.organizationId}`);
                }
                
                // Cleanup invite
                await prisma.organizationInvite.delete({ where: { id: invite.id } });
            }
        }

        return true;
      } catch (error) {
        console.error('Error in signIn callback:', error);
        return false;
      }
    },
    async jwt({ token, account, profile }) {
      if (account) {
        token.accessToken = account.access_token;
        token.id = profile?.sub || token.sub;
      }
      
      // Fetch user role from database
      if (token.email) {
        try {
          const user = await prisma.user.findUnique({
            where: { email: token.email },
            select: { id: true, role: true }
          });
          
          if (user) {
            token.userId = user.id;
            token.role = user.role;
          } else {
            // Default to 'user' role if not found in database
            token.role = 'user';
          }
        } catch (error) {
          console.error('Error fetching user from database:', error);
          token.role = 'user';
        }
      }
      
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.userId || token.id;
        (session.user as any).role = token.role || 'user';
      }
      return session;
    },
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  debug: process.env.NODE_ENV === 'development',
}
