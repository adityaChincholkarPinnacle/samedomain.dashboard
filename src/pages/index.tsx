"use client";

import React from "react";
import type { GetServerSideProps } from "next";

type Props = {
  user: { id: string; email: string; name: string };
};

export const getServerSideProps: GetServerSideProps<Props> = async (ctx) => {
  try {
    const cookie = ctx.req.headers.cookie || "";
    const origin = process.env.CONTAINER_ORIGIN;
    if (!origin) {
      return {
        redirect: {
          destination: "/",
          permanent: false,
        },
      };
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
    return {
      redirect: {
        destination: process.env.CONTAINER_ORIGIN ? `${process.env.CONTAINER_ORIGIN}/` : "/",
        permanent: false,
      },
    };
  }
};

export default function DashboardPage({ user }: Props) {
  return (
    <div>
      <h1>Dashboard App Changes are done</h1>
      <h2>Welcome to the Newncndsksj Dashboard Page, {user.name}</h2>
    </div>
  );
}