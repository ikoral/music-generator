import { Eraser } from "lucide-react";
import * as React from "react";

import { cn } from "~/lib/utils";
import { Button } from "./button";

function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea"> & {
  onClear?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <div className="relative">
      <textarea
        data-slot="textarea"
        className={cn(
          "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className,
        )}
        {...props}
      />
      <Button
        disabled={!props.value?.toString().trim()}
        variant="ghost"
        size="icon"
        className="text-ncaliber1 absolute top-1 right-1 cursor-pointer"
        onClick={props.onClear}
      >
        <Eraser />
      </Button>
    </div>
  );
}

export { Textarea };
