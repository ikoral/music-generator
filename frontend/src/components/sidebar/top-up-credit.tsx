"use client";

import { Button } from "../ui/button";
import { authClient } from "~/lib/auth-client";

export default function TopUpCredit() {
  const topUp = async () => {
    await authClient.checkout({
      products: [
        "93effa9e-9f2d-4c68-97f8-1bd20fe615ea",
        "9b851cd7-b1bd-42f3-987e-23141f7f8f28",
        "0f6899ad-2874-4cca-9440-ce7b8622e600",
      ],
    });
  };
  return (
    <Button
      variant="outline"
      size="sm"
      className="text-ncaliber1 cursor-pointer"
      onClick={topUp}
    >
      Top up
    </Button>
  );
}
