import React, { useEffect, useState } from "react";

export interface CosmicParallaxBgProps {
  /**
   * Main heading text (displayed large in the center when showDefaultText is true)
   */
  head?: string;

  /**
   * Subtitle text (displayed below the heading when showDefaultText is true)
   * Comma-separated string that will be split into animated parts
   */
  text?: string;

  /**
   * Whether the star/text animations should loop
   * @default true
   */
  loop?: boolean;

  /**
   * Pause the cosmic starfield animation (WCAG 2.2.2)
   * @default false
   */
  paused?: boolean;

  /**
   * Whether to render the default centered head/subtitle text
   * Set false when passing custom hero content via children
   * @default true
   */
  showDefaultText?: boolean;

  /**
   * Optional custom foreground content rendered above the cosmic layers
   */
  children?: React.ReactNode;

  /**
   * Custom class name for additional styling
   */
  className?: string;
}

const generateStarBoxShadow = (count: number): string => {
  const shadows: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(Math.random() * 2000);
    const y = Math.floor(Math.random() * 2000);
    shadows.push(`${x}px ${y}px #FFF`);
  }
  return shadows.join(", ");
};

/**
 * A cosmic parallax background component with 3 animated star layers,
 * luminous curved horizon glow, and planetary Earth silhouette.
 */
const CosmicParallaxBg: React.FC<CosmicParallaxBgProps> = ({
  head = "",
  text = "",
  loop = true,
  paused = false,
  showDefaultText = true,
  children,
  className = "",
}) => {
  const [smallStars, setSmallStars] = useState<string>("");
  const [mediumStars, setMediumStars] = useState<string>("");
  const [bigStars, setBigStars] = useState<string>("");

  const textParts = text
    ? text.split(",").map((part) => part.trim()).filter(Boolean)
    : [];

  useEffect(() => {
    setSmallStars(generateStarBoxShadow(700));
    setMediumStars(generateStarBoxShadow(200));
    setBigStars(generateStarBoxShadow(100));
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--animation-iteration",
      loop ? "infinite" : "1"
    );
  }, [loop]);

  return (
    <div
      data-paused={paused ? "true" : "false"}
      className={`cosmic-parallax-container ${className}`}
    >
      {/* Multi-depth parallax star layers (seamless loop via CSS ::after) */}
      <div
        id="stars"
        aria-hidden="true"
        style={{ boxShadow: smallStars, color: "#FFF" }}
        className="cosmic-stars"
      />
      <div
        id="stars2"
        aria-hidden="true"
        style={{ boxShadow: mediumStars, color: "#FFF" }}
        className="cosmic-stars-medium"
      />
      <div
        id="stars3"
        aria-hidden="true"
        style={{ boxShadow: bigStars, color: "#FFF" }}
        className="cosmic-stars-large"
      />

      {/* Subtle atmospheric vignette for headline legibility */}
      <div aria-hidden="true" className="cosmic-vignette" />

      {/* Luminous curved planetary horizon and Earth arc */}
      <div id="horizon" aria-hidden="true">
        <div className="glow" />
      </div>
      <div id="earth" aria-hidden="true" />

      {/* Optional default title/subtitle from the 21st.dev component API */}
      {showDefaultText && head && (
        <>
          <div id="title">{head.toUpperCase()}</div>
          {textParts.length > 0 && (
            <div id="subtitle">
              {textParts.map((part, index) => (
                <React.Fragment key={index}>
                  <span className={`subtitle-part-${index + 1}`}>
                    {part.toUpperCase()}
                  </span>
                  {index < textParts.length - 1 && " "}
                </React.Fragment>
              ))}
            </div>
          )}
        </>
      )}

      {/* Custom foreground hero content */}
      {children && <div className="relative z-10 flex flex-1 flex-col">{children}</div>}
    </div>
  );
};

export { CosmicParallaxBg };
