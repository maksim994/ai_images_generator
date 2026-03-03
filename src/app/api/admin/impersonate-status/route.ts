import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/session";
import { cookies } from "next/headers";

const IMPERSONATE_COOKIE = "impersonate_user_id";

export async function GET(request: NextRequest) {
  if (!(await isAdmin(request))) {
    return NextResponse.json({ isImpersonating: false });
  }

  const cookieStore = await cookies();
  const impersonateUserId = cookieStore.get(IMPERSONATE_COOKIE)?.value;

  if (!impersonateUserId) {
    return NextResponse.json({ isImpersonating: false });
  }

  const user = await prisma.user.findUnique({
    where: { id: impersonateUserId },
  });

  if (!user) {
    return NextResponse.json({ isImpersonating: false });
  }

  return NextResponse.json({
    isImpersonating: true,
    impersonateUser: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  });
}
