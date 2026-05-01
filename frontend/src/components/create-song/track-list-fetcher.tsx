"use server";

import { getPresignedUrl } from "~/actions/generation";
import { requireAuth } from "~/lib/auth-wrapper";
import { db } from "~/server/db";
import TrackList from "./track-list";

export default async function TrackListFetcher() {
  const session = await requireAuth();

  const songs = await db.song.findMany({
    where: { userId: session?.user?.id },
    include: {
      user: {
        select: { name: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // TODO: What if user has more than 100 songs?
  // We should consider performance in the future batching or pagination needed?
  // We might get all songs above from db and then each time send 50 songs for presigned url
  // User might have quota for max song in his account, the should have max 50 - 100 songs in his account.
  // Without deleting songs, user might have 100 songs in his account and then he can't create new songs.

  const songsWithThumbnails = await Promise.all(
    songs.map(async (song) => {
      const thumbnailUrl = song.thumbnailS3Key
        ? await getPresignedUrl(song.thumbnailS3Key)
        : null;

      return {
        id: song.id,
        title: song.title,
        createdAt: song.createdAt,
        instrumental: song.instrumental,
        prompt: song.prompt,
        lyrics: song.lyrics,
        describedLyrics: song.describedLyrics,
        fullDescribedSong: song.fullDescribedSong,
        thumbnailUrl,
        songUrl: null,
        status: song.status,
        createdBy: song.user?.name,
        published: song.published,
      };
    }),
  );

  console.log(songs);

  return <TrackList tracks={songsWithThumbnails} />;
}
