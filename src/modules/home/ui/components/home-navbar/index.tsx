"use client";

import { AuthButton } from "@/modules/auth/ui/components/auth-button";
import Link from "next/link";
import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";

export const HomeNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const navItems = ["Matches", "Predictions", "Standings", "Data"];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 h-16 bg-white flex items-center px-2 pr-5 z-50 shadow-sm">
        <div className="container mx-auto grid grid-cols-3 w-full">
          {/* Logo - Left column */}
          <div className="flex items-center">
            <Link href="/">
              <div className="p-4 flex items-center gap-1">
                <span
                  role="img"
                  aria-label="American Football"
                  className="text-2xl"
                >
                  🏈
                </span>
                <p className="text-xl font-semibold tracking-tight">
                  DataDimes
                </p>
              </div>
            </Link>
          </div>

          {/* Nav items - Middle column (hidden on mobile) */}
          <div className="hidden md:flex justify-center">
            <ul className="flex items-center space-x-2">
              {navItems.map((item, index) => {
                const href = `/${item.toLowerCase()}`;
                const isActive = pathname === href;

                return (
                  <React.Fragment key={item}>
                    {index > 0 && <span className="text-gray-300">|</span>}
                    <li>
                      {isActive ? (
                        <span className="text-gray-900 font-medium px-3 py-2 cursor-default">
                          {item}
                        </span>
                      ) : (
                        <Link
                          href={href}
                          className="text-gray-600 hover:text-gray-900 px-3 py-2"
                        >
                          {item}
                        </Link>
                      )}
                    </li>
                  </React.Fragment>
                );
              })}
            </ul>
          </div>

          {/* Auth button - Right column (hidden on mobile) */}
          <div className="hidden md:flex justify-end items-center">
            <AuthButton />
          </div>

          {/* Hamburger menu (visible only on mobile) */}
          <div className="col-span-2 flex md:hidden justify-end items-center">
            <button
              onClick={toggleMobileMenu}
              className="p-2 rounded-md text-gray-600 hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-white z-40 pt-16 md:hidden">
          <div className="container mx-auto p-4">
            <ul className="flex flex-col space-y-4">
              {navItems.map((item) => {
                const href = `/${item.toLowerCase()}`;
                const isActive = pathname === href;

                return (
                  <li key={item} className="border-b border-gray-100 pb-2">
                    {isActive ? (
                      <span className="text-gray-900 font-medium block px-3 py-2 text-lg cursor-default">
                        {item}
                      </span>
                    ) : (
                      <Link
                        href={href}
                        className="text-gray-600 hover:text-gray-900 block px-3 py-2 text-lg"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {item}
                      </Link>
                    )}
                  </li>
                );
              })}
              <li className="pt-4">
                <div className="px-3">
                  <AuthButton />
                </div>
              </li>
            </ul>
          </div>
        </div>
      )}
    </>
  );
};
