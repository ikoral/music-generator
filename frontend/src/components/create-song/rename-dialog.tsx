"use client";

import { useState } from "react";
import type { Track } from "./track-list";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";

export default function RenameDialog({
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
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] dark:border-neutral-600 dark:bg-neutral-900">
        <form onSubmit={handleRename}>
          <DialogHeader>
            <DialogTitle>Rename Song</DialogTitle>
            <DialogDescription>
              Enter a new title for your song and click save.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-1 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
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
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
