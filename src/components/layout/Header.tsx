import React from "react";
import { Badge } from "../ui/Badge";

interface HeaderProps {
  wsStatusSlot?: React.ReactNode;
}

export function Header({ wsStatusSlot }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-white py-4 shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="text-xl font-bold tracking-tight text-secondary">
            Annotation Activity Console
          </span>
          <span className="hidden sm:inline-block">
            <Badge variant="neutral" className="text-[10px] tracking-wider uppercase font-semibold">
              Ops Panel
            </Badge>
          </span>
        </div>
        <div className="flex items-center gap-4">
          {wsStatusSlot || (
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-gray-300 animate-pulse" />
              <span className="text-xs text-muted font-medium">Initializing...</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
