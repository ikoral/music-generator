import { Button } from "~/components/ui/button";
import { Textarea } from "../ui/textarea";
import { Label } from "~/components/ui/label";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";
import type { Track } from "./track-list";
import { useState } from "react";

export default function RenameSheet({
  track,
  onClose,
  onRename,
}: {
  track: Track;
  onClose: () => void;
  onRename: (trackId: string, newTitle: string) => void;
}) {
  const [newTitle, setNewTitle] = useState(track.title ?? "");

  const handleRename = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newTitle.trim()) {
      onRename(track.id, newTitle);
    }
    onClose();
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Sheet open={true} onOpenChange={onClose}>
        <SheetContent side="top">
          <form onSubmit={handleRename}>
            <SheetHeader>
              <SheetTitle>Rename Song</SheetTitle>
              <SheetDescription>
                Enter a new title for your song and click save.
              </SheetDescription>
            </SheetHeader>
            <div className="grid flex-1 auto-rows-min gap-6 px-4">
              <div className="grid gap-3">
                <Label htmlFor="title">Name</Label>
                <Textarea
                  id="title"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  maxLength={250}
                  className="col-span-3 mb-2 w-full resize-none pr-6"
                  onClear={(e) => {
                    e.preventDefault();
                    setNewTitle("");
                  }}
                />
              </div>
            </div>
            <SheetFooter>
              <Button type="submit">Save changes</Button>
              <SheetClose asChild>
                <Button variant="outline">Cancel</Button>
              </SheetClose>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
