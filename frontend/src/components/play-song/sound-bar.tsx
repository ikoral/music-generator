"use client";

import {
  Download,
  Loader2,
  MoreVertical,
  Music2,
  Pause,
  Play,
  Volume2,
  X,
} from "lucide-react";
import { usePlayerStore } from "~/stores/use-player-store";
import Image from "next/image";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { useEffect, useRef, useState } from "react";
import { Slider } from "../ui/slider";
import { useIsMobile } from "~/hooks/use-mobile";
import { useDeviceType } from "~/hooks/use-device-type";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

export default function SoundBar() {
  const { track } = usePlayerStore();
  const deviceType = useDeviceType();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [volume, setVolume] = useState([50]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Only iOS has strict volume restrictions
  const allowWebVolumeControl = deviceType !== "ios";

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);

    const updateDuration = () => {
      if (!isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const handleTrackEnd = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("ended", handleTrackEnd);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("ended", handleTrackEnd);
    };
  }, [track]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track?.url) return;

    // Reset state immediately
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setIsLoading(true);

    // Pause and reset any current audio
    audio.pause();
    audio.currentTime = 0;

    // Set new source
    audio.src = track.url;
    audio.load();

    // Set initial volume
    const initialVolume = volume[0]! / 100;
    audio.volume = initialVolume;

    // Create a flag to track if this effect is still current
    let isCurrent = true;

    // Wait for audio to be ready before attempting to play
    const attemptPlay = () => {
      if (!isCurrent || !audio) return;

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            // Only update state if this effect hasn't been superseded
            if (isCurrent) {
              setIsPlaying(true);
              setIsLoading(false);
              console.log("Audio started playing:", track.title);
            }
          })
          .catch((error) => {
            // Only log error if it's not an abort (which is expected when switching tracks)
            if (error.name !== "AbortError" && isCurrent) {
              console.error("Audio playback failed:", error);
            }
            if (isCurrent) {
              setIsPlaying(false);
              setIsLoading(false);
            }
          });
      }
    };

    // Multiple events can indicate audio is ready
    const handleCanPlay = () => {
      if (isCurrent) {
        console.log("Audio can play, attempting to start:", track.title);
        clearTimeout(loadingTimeout);
        attemptPlay();
      }
    };

    const handleLoadedData = () => {
      if (isCurrent) {
        console.log("Audio data loaded, attempting to start:", track.title);
        clearTimeout(loadingTimeout);
        attemptPlay();
      }
    };

    const handleError = (e: Event) => {
      if (isCurrent) {
        const errorTarget = e.target as HTMLAudioElement;
        console.error("Audio loading error:", errorTarget.error);
        clearTimeout(loadingTimeout);
        setIsPlaying(false);
        setIsLoading(false);
      }
    };

    // Fallback timeout to prevent infinite loading (3 seconds)
    const loadingTimeout = setTimeout(() => {
      if (isCurrent) {
        console.log(
          "Loading timeout reached, attempting to play anyway:",
          track.title,
        );
        attemptPlay();
      }
    }, 3000);

    // Add event listeners for different ready states
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("loadeddata", handleLoadedData);
    audio.addEventListener("error", handleError);

    // Cleanup function
    return () => {
      isCurrent = false;
      clearTimeout(loadingTimeout);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("loadeddata", handleLoadedData);
      audio.removeEventListener("error", handleError);
      if (audio) {
        audio.pause();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]); // Only depend on track changes!

  // Volume control effect (desktop + Android)
  useEffect(() => {
    if (audioRef.current && allowWebVolumeControl) {
      const targetVolume = volume[0]! / 100;
      audioRef.current.volume = targetVolume;
      console.log(
        `Volume set to: ${volume[0]}% (${targetVolume}) - Device: ${deviceType}`,
      );
    }
  }, [volume, allowWebVolumeControl, deviceType]);

  const togglePlay = async () => {
    if (!track?.url || !audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch (error) {
        // Only log non-abort errors
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("Audio playback failed:", error);
        }
        setIsPlaying(false);
      }
    }
  };

  const handleSeek = (value: number[]) => {
    if (audioRef.current && value[0] !== undefined) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const clearTrack = () => {
    // Stop audio if playing
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    // Clear from store
    usePlayerStore.getState().clearTrack();
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  if (!track) return null;

  return (
    <div className="px-4 pb-2">
      <Card
        className={`relative w-full shrink-0 border-t bg-gradient-to-br from-neutral-50 to-neutral-200 py-0 backdrop-blur dark:from-neutral-700 dark:to-neutral-900`}
      >
        <div className="space-y-2 p-3">
          <div className="flex items-center justify-between">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-purple-500 to-pink-500">
                {track?.artwork ? (
                  <Image
                    src={track.artwork}
                    alt={"Song artwork"}
                    width={40}
                    height={40}
                    className="h-full w-full rounded-md object-cover"
                  />
                ) : (
                  <Music2 className="h-4 w-4 text-white" />
                )}
              </div>

              <div className="max-w-24 min-w-0 flex-1 md:max-w-full">
                <p className="truncate text-sm font-medium">
                  {track?.title ?? "Untitled"}
                </p>
                <p className="text-muted-foreground truncate text-xs">
                  {track?.createdByUserName}
                </p>
              </div>
            </div>

            {/* Centered controls */}
            <div className="absolute left-1/2 -translate-x-1/2">
              <Button
                variant="ghost"
                size="icon"
                onClick={togglePlay}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
            </div>

            {/* Additional controls */}
            <div className="flex items-center gap-1">
              {allowWebVolumeControl ? (
                <div className="flex items-center gap-2">
                  <Volume2 className="h-4 w-4" />
                  <Slider
                    value={[volume[0] ?? 50]}
                    onValueChange={setVolume}
                    max={100}
                    min={0}
                    step={1}
                    className="w-16 md:w-24"
                    trackClassName="bg-neutral-400 dark:bg-neutral-600"
                    rangeClassName="bg-neutral-800 dark:bg-neutral-300"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <Volume2 className="text-muted-foreground h-4 w-4" />
                  <span className="text-muted-foreground text-xs">
                    Use device
                  </span>
                </div>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => {
                      if (track.url) {
                        window.open(track.url, "_blank");
                      }
                    }}
                  >
                    <Download className="mr-1 h-4 w-4" />
                    Download
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Progress bar  */}
          <div className="flex items-center gap-1">
            <span className="text-muted-foreground w-8 text-right text-[10px]">
              {formatTime(currentTime)}
            </span>
            <Slider
              className="flex-1 cursor-pointer"
              value={[currentTime]}
              onValueChange={handleSeek}
              max={duration ?? 100}
              min={0}
              step={1}
            />
            <span className="text-muted-foreground w-8 text-left text-[10px]">
              {formatTime(duration)}
            </span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={clearTrack}
          className="absolute top-0 right-0 h-6 w-6"
        >
          <X className="h-4 w-4" />
        </Button>
        {track?.url && (
          <audio
            ref={audioRef}
            src={track.url}
            preload="metadata"
            playsInline
            controls={false}
            muted={false}
            crossOrigin="anonymous"
          />
        )}
      </Card>
    </div>
  );
}
