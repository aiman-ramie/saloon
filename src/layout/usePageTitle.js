import { useEffect } from "react";

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | SalonOS` : "SalonOS";
    return () => { document.title = "SalonOS"; };
  }, [title]);
}
