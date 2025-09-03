"use client";

import React from "react";
import type { GetServerSideProps } from "next";

type Props = {
  user?: { id: string; email: string; name: string };
};

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  try {
    const cookie = ctx.req.headers.cookie || "";
    const origin = process.env.CONTAINER_ORIGIN;
    if (!origin) {
      // Avoid redirecting to self and causing loops if misconfigured
      return { props: {} };
    }

    const res = await fetch(`${origin}/api/auth/verify`, {
      method: "GET",
      headers: {
        // forward the cookie from the incoming request
        Cookie: cookie,
      },
    });

    if (res.status !== 200) {
      return {
        redirect: {
          destination: `${origin}/`, // parent login/home
          permanent: false,
        },
      };
    }

    const data = (await res.json()) as { user: Props["user"]; message: string };
    return { props: { user: data.user } };
  } catch (e) {
    // On error, avoid redirecting to "/" without a known origin
    const origin = process.env.CONTAINER_ORIGIN;
    if (origin) {
      return {
        redirect: {
          destination: `${origin}/`,
          permanent: false,
        },
      };
    }
    return { props: {} };
  }
};

export default function DashboardPage({ user }: Props) {
  if (!user) {
    return (
      <div style={{ padding: 24 }}>
        <h1>Dashboard</h1>
        <p>
          This microfrontend expects to be loaded via the Container application. Please set
          CONTAINER_ORIGIN in the dashboard deployment environment to the Container URL and access
          this page through the Container.
        </p>
      </div>
    );
  }
  return (
    <div>
      <h1>Dashboard App Changes are done</h1>
      <h2>Welcome to the Newncndsksj Dashboard Page, {user.name}</h2>
    </div>
  );
}