import { Loader2 } from "lucide-react";
import { Suspense } from "react";
import SongPanel from "~/components/create-song/song-panel";
import TrackListFetcher from "~/components/create-song/track-list-fetcher";
import { requireAuth } from "~/lib/auth-wrapper";

export default async function CreatePage() {
  await requireAuth();

  return (
    <div className="mb-2 flex h-full flex-col md:mb-0 lg:flex-row">
      <SongPanel />
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        }
      >
        <TrackListFetcher />
      </Suspense>
    </div>
  );
}
