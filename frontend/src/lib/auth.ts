import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db } from "~/server/db";
import { env } from "~/env";
import {
  polar,
  checkout,
  portal,
  usage,
  webhooks,
} from "@polar-sh/better-auth";
import { Polar } from "@polar-sh/sdk";

const polarClient = new Polar({
  accessToken: env.POLAR_ACCESS_TOKEN,
  server: "sandbox",
});

export const auth = betterAuth({
  database: prismaAdapter(db, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  trustedOrigins: ["https://musicgenfe.share.zrok.io"],
  plugins: [
    polar({
      client: polarClient,
      createCustomerOnSignUp: true,
      use: [
        checkout({
          products: [
            {
              productId: "93effa9e-9f2d-4c68-97f8-1bd20fe615ea",
              slug: "core", // Custom slug for easy reference in Checkout URL, e.g. /checkout/pro
            },
            {
              productId: "9b851cd7-b1bd-42f3-987e-23141f7f8f28",
              slug: "turbo", // Custom slug for easy reference in Checkout URL, e.g. /checkout/pro
            },
            {
              productId: "0f6899ad-2874-4cca-9440-ce7b8622e600",
              slug: "ultra", // Custom slug for easy reference in Checkout URL, e.g. /checkout/pro
            },
          ],
          successUrl: "/dashboard",
          authenticatedUsersOnly: true,
        }),
        portal(),
        webhooks({
          secret: env.POLAR_WEBHOOK_SECRET,
          onOrderPaid: async (order) => {
            const externalCustomerId = order.data.customer.externalId;

            if (!externalCustomerId) {
              console.error("No external customer ID found");
              throw new Error("No external customer ID found");
            }

            const productId = order.data.product.id;

            let creditsToAdd = 0;

            switch (productId) {
              case "93effa9e-9f2d-4c68-97f8-1bd20fe615ea":
                creditsToAdd = 10;
                break;
              case "9b851cd7-b1bd-42f3-987e-23141f7f8f28":
                creditsToAdd = 25;
                break;
              case "0f6899ad-2874-4cca-9440-ce7b8622e600":
                creditsToAdd = 50;
                break;
              default:
                console.error("Invalid product ID");
                throw new Error("Invalid product ID");
            }

            await db.user.update({
              where: {
                id: externalCustomerId,
              },
              data: {
                credits: {
                  increment: creditsToAdd,
                },
              },
            });
          },
        }),
      ],
    }),
  ],
});
