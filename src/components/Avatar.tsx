import React, { useState } from "react";

interface AvatarProps {
  src: string;
  alt: string;
  name: string;
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  name,
  className = "w-9 h-9 rounded-full",
}) => {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(" ")
    .filter((p) => p && !p.startsWith("Prof.") && !p.startsWith("Dr."))
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  if (failed || !src) {
    return (
      <div
        aria-label={alt}
        className={`${className} bg-primary-fixed text-on-primary-fixed font-display font-bold text-xs flex items-center justify-center shrink-0`}
      >
        {initials || "SS"}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover shrink-0`}
    />
  );
};
