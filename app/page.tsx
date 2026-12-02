"use client";

import { Show } from "@clerk/nextjs";
import { LendLoopApp } from "@/components/LendLoopApp";
import { PublicLanding } from "@/components/PublicLanding";

export default function HomePage() {
  return (
    <>
      <Show when="signed-out">
        <PublicLanding />
      </Show>
      <Show when="signed-in">
        <LendLoopApp />
      </Show>
    </>
  );
}
