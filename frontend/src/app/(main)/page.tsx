import Link from "next/link";
import { Button } from "~/components/ui/button";

export default async function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#2e026d] to-[#15162c] text-white">
      <p>Home</p>
      <Link href="/dashboard">
        <Button>Dashboard</Button>
      </Link>
    </main>
  );
}
