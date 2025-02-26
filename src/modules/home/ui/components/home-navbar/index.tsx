import { AuthButton } from "@/modules/auth/ui/components/auth-button";
import Link from "next/link";
import React from "react";

export const HomeNavbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white flex items-center px-2 pr-5 z-50">
      <div className="flex items-center gap-4 w-full">
        {/*Menu and logo*/}
        <div className="flex items-center flex-shrink-0">
          <Link href="/">
            <div className="p-4 flex items-center gap-1">
              <span
                role="img"
                aria-label="American Football"
                className="text-2xl"
              >
                🏈
              </span>
              <p className="text-xl font-semibold tracking-tight">DataDimes</p>
            </div>
          </Link>
        </div>

        <div className="flex-1 flex justify-center">
          <ul className="flex items-center space-x-2">
            {["Matches", "Leaderboard", "Predictions", "Data"].map(
              (item, index) => (
                <React.Fragment key={item}>
                  {index > 0 && <span className="text-gray-300">|</span>}
                  <li>
                    <Link
                      href={`/${item.toLowerCase()}`}
                      className="text-gray-600 hover:text-gray-900 px-3 py-2"
                    >
                      {item}
                    </Link>
                  </li>
                </React.Fragment>
              )
            )}
          </ul>
        </div>

        <div className="flex-shrink-0 items-center flex gap-4">
          <AuthButton />
        </div>
      </div>
    </nav>
  );
};
