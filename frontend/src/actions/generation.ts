"use server";

import { revalidatePath } from "next/cache";
import { inngest } from "~/inngest/client";
import { getAuthenticatedSession } from "~/lib/auth-wrapper";
import { capitalizeFirstLetter } from "~/lib/utils";
import { db } from "~/server/db";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { env } from "~/env";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export interface GenerateRequest {
  prompt?: string;
  lyrics?: string;
  fullDescribedSong?: string;
  describedLyrics?: string;
  instrumental?: boolean;
}

export const generateSong = async (generateRequest: GenerateRequest) => {
  const session = await getAuthenticatedSession();

  await queueSong(generateRequest, 10, session.user.id);
  await queueSong(generateRequest, 15, session.user.id);

  revalidatePath("/dashboard/create-song");
};

async function queueSong(
  generateRequest: GenerateRequest,
  guidanceScale: number,
  userId: string,
) {
  let title = "Untitled";
  if (generateRequest.describedLyrics) title = generateRequest.describedLyrics;
  if (generateRequest.fullDescribedSong)
    title = generateRequest.fullDescribedSong;

  title = capitalizeFirstLetter(title);

  const song = await db.song.create({
    data: {
      userId: userId,
      title: title,
      prompt: generateRequest.prompt,
      lyrics: generateRequest.lyrics,
      fullDescribedSong: generateRequest.fullDescribedSong,
      describedLyrics: generateRequest.describedLyrics,
      instrumental: generateRequest.instrumental,
      guidanceScale: guidanceScale,
      audioDuration: 180,
    },
  });

  await inngest.send({
    name: "music/generate-song",
    data: {
      songId: song.id,
      userId: song.userId,
    },
  });
}

export async function getPlayUrl(songId: string) {
  const session = await getAuthenticatedSession();

  const song = await db.song.findUniqueOrThrow({
    where: {
      id: songId,
      OR: [{ userId: session.user.id }, { published: true }],
      s3Key: {
        not: null,
      },
    },
    select: { s3Key: true },
  });

  // TODO: Is this really correct please to increment listen count or
  // should we increment when user press the play button?
  await db.song.update({
    where: { id: songId },
    data: {
      listenCounts: {
        increment: 1,
      },
    },
  });

  return await getPresignedUrl(song.s3Key!);
}

export async function getPresignedUrl(s3Key: string) {
  const s3Client = new S3Client({
    forcePathStyle: true,
    region: env.AWS_REGION,
    credentials: {
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY_ID,
    },
    endpoint: env.MUSIC_GEN_BUCKET_ENDPOINT,
  });

  const command = new GetObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: s3Key,
  });

  return await getSignedUrl(s3Client, command, {
    expiresIn: 3600, // 1 hour
  });
}
