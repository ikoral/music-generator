"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedSession } from "~/lib/auth-wrapper";
import { db } from "~/server/db";

export async function setPublishedStatus(songId: string, published: boolean) {
  const session = await getAuthenticatedSession();

  await db.song.update({
    where: { id: songId, userId: session.user.id },
    data: {
      published,
    },
  });

  revalidatePath("/dashboard/create-song");
}

export async function renameSong(songId: string, newTitle: string) {
  const session = await getAuthenticatedSession();

  await db.song.update({
    where: { id: songId, userId: session.user.id },
    data: {
      title: newTitle,
    },
  });

  revalidatePath("/dashboard/create-song");
}

export async function toggleLikeSong(songId: string) {
  const session = await getAuthenticatedSession();

  const existingLike = await db.like.findUnique({
    where: {
      songId_userId: {
        userId: session.user.id,
        songId,
      },
    },
  });

  if (existingLike) {
    await db.like.delete({
      where: {
        songId_userId: {
          userId: session.user.id,
          songId,
        },
      },
    });
  } else {
    await db.like.create({
      data: {
        userId: session.user.id,
        songId,
      },
    });
  }

  revalidatePath("/dashboard/discover-song");
}
