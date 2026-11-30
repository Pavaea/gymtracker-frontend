import { useEffect, useState } from "react";

export default function WakeHint({ waiting }: { waiting: boolean }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!waiting) return;
    const id = setTimeout(() => setSlow(true), 5000);
    return () => {
      clearTimeout(id);
      setSlow(false);
    };
  }, [waiting]);

  if (!slow) return null;
  return (
    <p role="status" className="text-center text-sm text-fg-secondary">
      The server is waking up. This can take up to two minutes.
    </p>
  );
}
