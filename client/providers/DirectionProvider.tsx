import React, { createContext, ReactNode } from "react";

// Create direction context that matches Radix UI's @radix-ui/react-direction
const DirectionContext = createContext<"ltr" | "rtl" | undefined>(undefined);

// Export the context for Radix UI internal usage
export const useDirection = (): "ltr" | "rtl" => {
  const context = React.useContext(DirectionContext);
  return context || "ltr";
};

interface DirectionProviderProps {
  children: ReactNode;
  dir?: "ltr" | "rtl";
}

// Main provider component
export function DirectionProvider({
  children,
  dir = "ltr",
}: DirectionProviderProps) {
  // Set the direction on the document root
  React.useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = "en";
  }, [dir]);

  return (
    <DirectionContext.Provider value={dir}>
      {children}
    </DirectionContext.Provider>
  );
}
