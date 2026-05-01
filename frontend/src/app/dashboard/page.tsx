import { requireAuth } from "~/lib/auth-wrapper";

export default async function OverviewPage() {
  //const session = await requireAuth();

  //const userId = session?.user?.id;

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>

      <div className="mt-6">
        <h2 className="text-xl font-semibold">Your songs</h2>
      </div>
    </div>
  );
}
