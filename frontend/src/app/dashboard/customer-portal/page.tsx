import CustomerPortalRedirect from "~/components/customer-portal/customer-portal-redirect";
import { requireAuth } from "~/lib/auth-wrapper";

export default async function CustomerPortalPage() {
  const session = await requireAuth();

  return <CustomerPortalRedirect />;
}
