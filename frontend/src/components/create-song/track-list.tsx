"use client";

import {
  Download,
  Eye,
  HeadphoneOff,
  ListEnd,
  Loader2,
  MoreHorizontal,
  Music,
  Music4,
  PencilLine,
  Play,
  RefreshCcw,
  Search,
  Share,
  XCircle,
} from "lucide-react";
import { Input } from "../ui/input";
import { useState } from "react";
import { Button } from "../ui/button";
import Image from "next/image";
import { getPlayUrl } from "~/actions/generation";
import { Badge } from "../ui/badge";
import { renameSong, setPublishedStatus } from "~/actions/song";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
} from "../ui/dropdown-menu";
import { DropdownMenuTrigger } from "../ui/dropdown-menu";
import RenameDialog from "./rename-dialog";
import RenameSheet from "./rename-sheet";
import { useIsMobile } from "~/hooks/use-mobile";
import { useRouter } from "next/navigation";
import { usePlayerStore } from "~/stores/use-player-store";

export interface Track {
  id: string;
  title: string | null;
  createdAt: Date;
  instrumental: boolean;
  prompt: string | null;
  lyrics: string | null;
  describedLyrics: string | null;
  fullDescribedSong: string | null;
  thumbnailUrl: string | null;
  songUrl: string | null;
  status: string | null;
  createdBy: string | null;
  published: boolean;
}

export default function TrackList({ tracks }: { tracks: Track[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadingTrackId, setLoadingTrackId] = useState<string | null>(null);
  const [editingTrack, setEditingTrack] = useState<Track | null>(null);
  const isMobile = useIsMobile();
  const router = useRouter();
  const setTrack = usePlayerStore((state) => state.setTrack);

  const handleTrackSelect = async (track: Track) => {
    if (loadingTrackId) return;
    setLoadingTrackId(track.id);
    const playUrl = await getPlayUrl(track.id);
    setLoadingTrackId(null);

    setTrack({
      id: track.id,
      title: track.title,
      url: playUrl,
      artwork: track.thumbnailUrl,
      prompt: track.prompt,
      createdByUserName: track.createdBy,
    });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const filteredTracks = tracks.filter(
    (track) =>
      track.title?.toLocaleLowerCase().includes(searchQuery.toLowerCase()) ??
      track.prompt?.toLocaleLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-scroll">
      <div className="flex-1 p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="relative max-w-md flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
            <Input
              placeholder="Search songs..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <Button
            disabled={isRefreshing}
            variant="outline"
            size="sm"
            onClick={handleRefresh}
          >
            {isRefreshing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCcw className="mr-2h-4 w-4" />
            )}
            Refresh
          </Button>
        </div>

        {/* Track list */}
        <div className="space-y-0.5">
          {filteredTracks.length > 0 ? (
            filteredTracks.map((track) => {
              switch (track.status) {
                case "failed":
                  return (
                    <div
                      key={track.id}
                      className="flex cursor-not-allowed items-center gap-3 rounded-lg p-2"
                    >
                      <div className="bg-destructive/10 dark:bg-destructive/20 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md">
                        <XCircle className="text-destructive h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-destructive truncate text-sm font-medium">
                          Generation failed
                        </h3>
                        <p className="text-muted-foreground truncate text-xs">
                          Please try again.
                        </p>
                      </div>
                    </div>
                  );

                case "no credits":
                  return (
                    <div
                      key={track.id}
                      className="flex cursor-not-allowed items-center gap-3 rounded-lg p-2"
                    >
                      <div className="bg-destructive/10 dark:bg-destructive/20 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md">
                        <XCircle className="text-destructive h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-destructive truncate text-sm font-medium">
                          Not enough credits
                        </h3>
                        <p className="text-muted-foreground truncate text-xs">
                          Please top up more credits.
                        </p>
                      </div>
                    </div>
                  );

                case "queued":
                case "processing":
                  return (
                    <div
                      key={track.id}
                      className="flex cursor-not-allowed items-center gap-3 rounded-lg p-2"
                    >
                      <div className="bg-muted flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md">
                        {track.status === "queued" ? (
                          <ListEnd className="text-muted-foreground h-5 w-5 animate-[bounce_2s_ease-in-out_infinite]" />
                        ) : (
                          <Loader2 className="text-muted-foreground h-5 w-5 animate-spin" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-muted-foreground truncate text-sm font-medium">
                          {track.status === "queued"
                            ? "Queued..."
                            : "Processing song..."}
                        </h3>
                        <p className="text-muted-foreground truncate text-xs">
                          Refresh to check the status.
                        </p>
                      </div>
                    </div>
                  );

                default:
                  return (
                    <div
                      key={track.id}
                      className="hover:bg-muted/50 flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors"
                      onClick={() => handleTrackSelect(track)}
                    >
                      {/* Thumbnail */}
                      <div className="group relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-md">
                        {track.thumbnailUrl ? (
                          <Image
                            src={track.thumbnailUrl}
                            alt="Song thumbnail"
                            sizes="100px"
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="bg-muted flex h-full w-full items-center justify-center">
                            <Music className="text-muted-foreground h-5 w-5" />
                          </div>
                        )}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
                          {loadingTrackId === track.id ? (
                            <Loader2 className="h-5 w-5 animate-spin text-white" />
                          ) : (
                            <Play className="h-5 w-5 fill-white text-white" />
                          )}
                        </div>
                        {track.published && (
                          <div className="absolute right-0 bottom-0 flex items-center gap-1 rounded-tl-sm rounded-br-sm bg-gray-900 p-[0.5px] dark:bg-gray-100">
                            <Eye className="h-4 w-4 text-white dark:text-gray-900" />
                          </div>
                        )}
                      </div>

                      {/* Track info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="min-w-0 flex-1 truncate text-sm font-medium">
                            {track.title}
                          </h3>
                          {track.instrumental && (
                            <Badge variant="outline">Inst</Badge>
                          )}
                        </div>
                        <p className="text-muted-foreground flex items-center gap-1 truncate text-xs">
                          {track.prompt}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Button
                          onClick={async (e) => {
                            e.stopPropagation();
                            await setPublishedStatus(
                              track.id,
                              !track.published,
                            );
                          }}
                          variant="outline"
                          size="icon"
                          className={`cursor-pointer`}
                          title={track.published ? "Unpublish" : "Publish"}
                        >
                          {track.published ? (
                            <HeadphoneOff className="h-4 w-4" />
                          ) : (
                            <Share className="h-4 w-4" />
                          )}
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem
                              onClick={async (e) => {
                                e.stopPropagation();
                                const playUrl = await getPlayUrl(track.id);
                                window.open(playUrl, "_blank");
                              }}
                            >
                              <Download className="mr-1 h-4 w-4" /> Download
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={async (e) => {
                                e.stopPropagation();
                                setEditingTrack(track);
                              }}
                            >
                              <PencilLine className="mr-1 h-4 w-4" /> Rename
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  );
              }
            })
          ) : (
            <div className="flex flex-col items-center justify-center pt-10 text-center md:pt-20">
              <Music4 className="text-muted-foreground h-12 w-12" />
              <p className="text-muted-foreground text-lg font-medium">
                No songs found
              </p>
              {searchQuery ? (
                <p className="text-muted-foreground text-sm">
                  No songs found for &quot;{searchQuery}&quot;
                </p>
              ) : (
                <p className="text-muted-foreground mt-1 text-sm">
                  Create your first song to get started.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {editingTrack && !isMobile && (
        <RenameDialog
          track={editingTrack}
          onClose={() => setEditingTrack(null)}
          onRename={async (trackId, newTitle) => {
            await renameSong(trackId, newTitle);
          }}
        />
      )}

      {editingTrack && isMobile && (
        <RenameSheet
          track={editingTrack}
          onClose={() => setEditingTrack(null)}
          onRename={async (trackId, newTitle) => {
            await renameSong(trackId, newTitle);
          }}
        />
      )}
    </div>
  );
}
