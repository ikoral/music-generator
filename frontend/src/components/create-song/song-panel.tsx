"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import {
  Activity,
  AudioLines,
  AudioWaveform,
  Disc2,
  Disc3,
  Drum,
  Film,
  Guitar,
  HandMetal,
  Loader2,
  MicVocal,
  Music,
  PartyPopper,
  Piano,
  Plus,
  Popcorn,
  TreePalm,
  X,
} from "lucide-react";
import { Switch } from "../ui/switch";
import { Badge } from "../ui/badge";
import { cn } from "~/lib/utils";
import { toast } from "sonner";
import { generateSong, type GenerateRequest } from "~/actions/generation";

const inspirations = [
  {
    label: "pop",
    value: "pop",
    bgColor: "bg-orange-600",
    bgColorDark: "dark:bg-orange-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    icon: <PartyPopper />,
  },
  {
    label: "altr",
    value: "alternative",
    bgColor: "bg-blue-600",
    bgColorDark: "dark:bg-blue-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    icon: <Activity />,
  },
  {
    label: "Balld",
    value: "Acoustic ballad",
    bgColor: "bg-yellow-600",
    bgColorDark: "dark:bg-yellow-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    icon: <Guitar />,
  },
  {
    label: "Dnc",
    value: "Dance-pop",
    bgColor: "bg-purple-600",
    bgColorDark: "dark:bg-purple-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    icon: <Disc3 />,
  },
  {
    label: "mov",
    value: "Epic movie soundtrack",
    bgColor: "bg-sky-600",
    bgColorDark: "dark:bg-sky-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    icon: <Film />,
  },
  {
    label: "Sum",
    value: "Summer beach vibes",
    bgColor: "bg-lime-600",
    bgColorDark: "dark:bg-lime-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    icon: <TreePalm />,
  },
  {
    label: "Rock",
    value: "Driving rock anthem",
    bgColor: "bg-indigo-600",
    bgColorDark: "dark:bg-indigo-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    icon: <HandMetal />,
  },
  {
    label: "h-h",
    value: "hip hop",
    bgColor: "bg-zinc-600",
    bgColorDark: "dark:bg-zinc-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    icon: <MicVocal />,
  },
];
const styleTags = [
  {
    label: "Ind-rv",
    value: "Industrial rave",
    bgColor: "bg-pink-600",
    bgColorDark: "dark:bg-pink-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    hoverColor: "hover:bg-gray-700",
    icon: <AudioWaveform />,
  },
  {
    label: "Hv-bass",
    value: "Heavy bass",
    bgColor: "bg-blue-600",
    bgColorDark: "dark:bg-blue-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    hoverColor: "hover:bg-gray-700",
    icon: <Drum />,
  },
  {
    label: "Orch",
    value: "Orchestral",
    bgColor: "bg-green-600",
    bgColorDark: "dark:bg-green-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    hoverColor: "hover:bg-gray-700",
    icon: <Piano />,
  },
  {
    label: "E-beat",
    value: "Electronic beats",
    bgColor: "bg-yellow-600",
    bgColorDark: "dark:bg-yellow-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    hoverColor: "hover:bg-gray-700",
    icon: <AudioLines />,
  },
  {
    label: "Fy-gtr",
    value: "Funky guitar",
    bgColor: "bg-purple-600",
    bgColorDark: "dark:bg-purple-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    hoverColor: "hover:bg-gray-700",
    icon: <Guitar />,
  },
  {
    label: "So-voc",
    value: "Soulful vocals",
    bgColor: "bg-red-600",
    bgColorDark: "dark:bg-red-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    hoverColor: "hover:bg-gray-700",
    icon: <MicVocal />,
  },
  {
    label: "Ambt",
    value: "Ambient pads",
    bgColor: "bg-lime-600",
    bgColorDark: "dark:bg-lime-300",
    textColor: "text-white",
    textColorDark: "dark:text-black",
    hoverColor: "hover:bg-gray-700",
    icon: <Disc2 />,
  },
];

export default function SongPanel() {
  const [mode, setMode] = useState<"simple" | "custom">("simple");
  const [description, setDescription] = useState("");
  const [instrumental, setInstrumental] = useState(false);
  const [lyricsMode, setLyricsMode] = useState<"auto" | "write">("write");
  const [lyrics, setLyrics] = useState("");
  const [styles, setStyles] = useState("");
  const [loading, setLoading] = useState(false);

  const handleInspirationClick = (inspiration: {
    label: string;
    value: string;
    bgColor: string;
  }) => {
    const currentTags = description
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s);

    if (!currentTags.includes(inspiration.value)) {
      if (description.trim() === "") {
        setDescription(inspiration.value);
      } else {
        setDescription((prev) => `${prev}, ${inspiration.value}`);
      }
    }
  };

  const handleStyleTagClick = (styleTag: {
    label: string;
    value: string;
    bgColor: string;
  }) => {
    const currentTags = styles
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s);

    if (!currentTags.includes(styleTag.value)) {
      if (styles.trim() === "") {
        setStyles(styleTag.value);
      } else {
        setStyles((prev) => `${prev}, ${styleTag.value}`);
      }
    }
  };

  const handleCreateSong = async () => {
    /** Some validations before creating the song */
    if (mode === "simple" && !description.trim()) {
      toast.error("Please describe your song before creating it.");
      return;
    }

    if (mode === "custom" && !styles.trim()) {
      toast.error("Please add some styles to your song.");
      return;
    }

    if (mode === "custom" && lyricsMode === "write" && !lyrics.trim()) {
      toast.error("Please write your lyrics before creating your song.");
      return;
    }

    if (mode === "custom" && lyricsMode === "auto" && !description.trim()) {
      toast.error("Please describe your lyrics before creating it.");
      return;
    }

    /** Create the song */

    let requestBody: GenerateRequest;

    if (mode === "simple") {
      requestBody = {
        fullDescribedSong: description,
        instrumental,
      };
    } else {
      const prompt = styles;
      if (lyricsMode === "write") {
        requestBody = {
          prompt,
          lyrics,
          instrumental,
        };
      } else {
        requestBody = {
          prompt,
          describedLyrics: lyrics,
          instrumental,
        };
      }
    }

    try {
      setLoading(true);
      await generateSong(requestBody);
      setDescription("");
      setStyles("");
      setLyrics("");
      toast.info("Song creation queue request sent");
    } catch (error) {
      console.error(error);
      toast.error("Failed to create song");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-muted/30 flex w-full flex-col border-r lg:w-80">
      <div className="flex-1 overflow-y-auto p-4">
        <Tabs
          value={mode}
          onValueChange={(value) => setMode(value as "simple" | "custom")}
        >
          <TabsList className="w-full">
            <TabsTrigger value="simple">Simple</TabsTrigger>
            <TabsTrigger value="custom">Custom</TabsTrigger>
          </TabsList>
          <TabsContent value="simple" className="mt-4 space-y-6 md:mt-6">
            {/* Description */}
            <div className="flex flex-col gap-3">
              <Label htmlFor="description" className="text-sm font-medium">
                Describe your song
              </Label>

              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A touching rock pop song, perfect for focusing and relaxing."
                className="min-h-[120px] resize-none pr-6"
                id="description"
                onClear={() => setDescription("")}
              />
            </div>

            {/* Lyrics button and instrumentals toggle */}
            <div className="flex items-center justify-between gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMode("custom")}
              >
                <Plus className="mr-2" />
                {/* TODO: Add a tooltip to the button, only for pro users */}
                More options
              </Button>

              <div className="flex items-center gap-2">
                <Label htmlFor="instrumental" className="text-sm font-medium">
                  Instrumental
                </Label>
                <Switch
                  id="instrumental"
                  checked={instrumental}
                  onCheckedChange={setInstrumental}
                />
              </div>
            </div>

            {/* Music style and genre selection */}
            <div className="flex flex-col gap-3">
              <Label htmlFor="style" className="text-sm font-medium">
                Inspiration
              </Label>
              <div className="w-full whitespace-nowrap">
                <div className="flex flex-wrap gap-2 pb-2">
                  {inspirations.map((inspiration) => (
                    <Button
                      key={inspiration.label}
                      variant="outline"
                      size="sm"
                      className={`h-7 flex-shrink-0 rounded-md text-sm ${inspiration.bgColor} ${inspiration.textColor} ${inspiration.bgColorDark} ${inspiration.textColorDark} cursor-pointer dark:hover:bg-neutral-100`}
                      onClick={() => handleInspirationClick(inspiration)}
                    >
                      {inspiration.icon && (
                        <span className="mr-1">{inspiration.icon}</span>
                      )}
                      {inspiration.label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="custom" className="mt-4 space-y-6 md:mt-6">
            {/* Lyrics */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="lyrics-textarea"
                  className="text-sm font-medium"
                >
                  Lyrics mode
                </Label>
                <div className="border-input flex items-center gap-1 rounded-md border border-b-2">
                  <Button
                    onClick={() => {
                      setLyricsMode("auto");
                      setLyrics("");
                    }}
                    variant={lyricsMode == "auto" ? "default" : "outline"}
                    size="sm"
                    className={cn(
                      "h-7 rounded-r-none text-xs",
                      lyricsMode != "auto" && "text-muted-foreground",
                    )}
                  >
                    Auto
                  </Button>
                  <Button
                    onClick={() => {
                      setLyricsMode("write");
                      setLyrics("");
                    }}
                    variant={lyricsMode == "write" ? "default" : "outline"}
                    size="sm"
                    className={cn(
                      "h-7 rounded-l-none text-xs",
                      lyricsMode != "write" && "text-muted-foreground",
                    )}
                  >
                    Write
                  </Button>
                </div>
              </div>

              {/* TODO: For the manual write lyrics we can add a popover or dialog from shadcn/ui and  show see the example. */}
              <Textarea
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                placeholder={
                  lyricsMode == "auto"
                    ? "Describe your lyrics! (e.g. 'A touching rock pop song about love.')"
                    : "Write your own lyrics here..."
                }
                className="min-h-[120px] resize-none pr-6"
                id="lyrics-textarea"
                onClear={() => setLyrics("")}
              />
            </div>

            {/* Instrumental toggle */}
            <div className="flex items-center justify-end gap-2">
              <Label htmlFor="instrumental" className="text-sm font-medium">
                Instrumental
              </Label>
              <Switch
                id="instrumental"
                checked={instrumental}
                onCheckedChange={setInstrumental}
              />
            </div>

            {/* Styles */}
            <div className="flex flex-col gap-3">
              <Label htmlFor="styles" className="text-sm font-medium">
                Styles
              </Label>
              <Textarea
                value={styles}
                onChange={(e) => setStyles(e.target.value)}
                placeholder="Enter style tags (e.g. 'rock, pop, acoustic')"
                className="min-h-[60px] resize-none pr-6"
                id="styles-textarea"
                onClear={() => setStyles("")}
              />
              <div className="flex flex-wrap gap-2 pb-2">
                {styleTags.map((tag) => (
                  <Badge
                    key={tag.label}
                    variant="outline"
                    className={`h-7 cursor-pointer dark:hover:bg-neutral-100 ${tag.bgColor} ${tag.textColor} ${tag.bgColorDark} ${tag.textColorDark} ${tag.hoverColor} text-sm`}
                    onClick={() => handleStyleTagClick(tag)}
                  >
                    {tag.icon}
                    {tag.label}
                  </Badge>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <div className="border-t p-4">
        <Button
          onClick={handleCreateSong}
          disabled={loading}
          size="sm"
          className={`w-full cursor-pointer bg-gradient-to-r from-neutral-500 to-neutral-700 font-medium text-white hover:from-neutral-600 hover:to-neutral-800 dark:bg-linear-to-r dark:from-green-400 dark:via-emerald-600 dark:to-teal-700 dark:hover:from-green-500 dark:hover:via-emerald-700 dark:hover:to-teal-800`}
        >
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Music />
          )}
          {loading ? "Creating..." : "Create a song"}
        </Button>
      </div>
    </div>
  );
}
