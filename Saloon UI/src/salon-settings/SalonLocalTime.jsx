import React, { useEffect, useState } from "react";

export default function SalonLocalTime({ timezone }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!timezone) return;
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [timezone]);

  if (!timezone) return null;
  try {
    return (
      <small className="text-body-secondary">
        Salon local time <time>{new Intl.DateTimeFormat(undefined, {
          timeZone: timezone, hour: "numeric", minute: "2-digit", second: "2-digit", timeZoneName: "short",
        }).format(now)}</time>
      </small>
    );
  } catch {
    return null;
  }
}
