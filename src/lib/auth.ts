import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "riung_mentoring_session";

function getSecretKey() {
  const secret = process.env.JWT_SECRET || "riung-mentoring-monitor-secret-key";
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  userId: string;
  nrp: string;
  name: string;
  isAdmin: boolean;
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.userId !== "string" || typeof payload.nrp !== "string") {
      return null;
    }
    return {
      userId: payload.userId,
      nrp: payload.nrp,
      name: String(payload.name ?? ""),
      isAdmin: Boolean(payload.isAdmin),
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      nrp: true,
      email: true,
      name: true,
      jabatan: true,
      penempatan: true,
      role: true,
      isAdmin: true,
    },
  });

  return user;
}
