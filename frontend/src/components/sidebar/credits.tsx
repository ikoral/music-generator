"use server";

import { getOptionalAuth } from "~/lib/auth-wrapper";
import { db } from "~/server/db";
import { cn } from "~/lib/utils";

interface CreditsProps {
  className?: string;
}

export async function Credits({ className }: CreditsProps) {
  const session = await getOptionalAuth();

  if (!session) return null;
  const user = await db.user.findUniqueOrThrow({
    where: {
      id: session.user.id,
    },
    select: {
      credits: true,
    },
  });

  return (
    <div className={cn("flex flex-col items-center justify-center", className)}>
      <p className="text-sm font-bold">{user.credits}</p>
      <p className="text-muted-foreground text-xs">credits</p>
    </div>
  );
}
