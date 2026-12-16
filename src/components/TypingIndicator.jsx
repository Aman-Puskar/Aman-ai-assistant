import { useEffect, useState } from "react";

export default function TypingIndicator() {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const startedAt = Date.now();
    const updateElapsed = () => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    };
    const interval = setInterval(updateElapsed, 1000);
    return () => clearInterval(interval);
  }, []);

  const elapsedLabel = elapsedSeconds < 60
    ? `${elapsedSeconds}s`
    : `${Math.floor(elapsedSeconds / 60)}m ${elapsedSeconds % 60}s`;

  return (
    <div className="row bot loading-row">
      <div className="avatar">AP</div>
      <div className="content">
        <div className="loader-line" role="status" aria-label={`Loading, ${elapsedLabel}`}>
          <span className="dots"><i /><i /><i /></span>
          <span className="loader-time" aria-hidden="true">{elapsedLabel}</span>
        </div>
      </div>
    </div>
  );
}
