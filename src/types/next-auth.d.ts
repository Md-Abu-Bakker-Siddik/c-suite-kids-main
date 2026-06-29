import { User as PrismaUser, Role } from "@prisma/client";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: PrismaUser['id'];
      name: PrismaUser['name'];
      email: PrismaUser['email'];
      image: PrismaUser['image'];
      role: Role;
    };
  }

  interface User {
    id: string;
    role: Role;
  }
}
