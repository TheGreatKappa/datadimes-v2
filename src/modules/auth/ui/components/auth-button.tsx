"use client";

import { UserCircleIcon, TrendingUpDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserButton, SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";

export const AuthButton = () => {
  return (
    <>
      <SignedIn>
        <UserButton
          appearance={{
            elements: {
              avatarBox: "focus:ring-0 focus:ring-offset-0 focus:outline-none",
              userButtonTrigger: "focus:ring-0 focus:outline-none",
            },
          }}
        >
          <UserButton.MenuItems>
            <UserButton.Link
              label="My Predictions"
              href="/predictions"
              labelIcon={<TrendingUpDownIcon className="size-4" />}
            />
            <UserButton.Action label="manageAccount" />
          </UserButton.MenuItems>
        </UserButton>
      </SignedIn>
      <SignedOut>
        <SignInButton mode="modal">
          <Button
            variant={"outline"}
            className="px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-500 border-blue-500/20 rounded-full shadow-none"
          >
            <UserCircleIcon />
            Sign in
          </Button>
        </SignInButton>
      </SignedOut>
    </>
  );
};
