import {
  Globe,
  Github,
  Gamepad2,
  Instagram,
  MessageSquare,
  Radio,
  Youtube,
} from "lucide-react";

interface SocialIconProps {
  platform: string;
  className?: string;
}

export function SocialIcon({ platform, className = "w-4 h-4" }: SocialIconProps) {
  switch (platform.toLowerCase()) {
    case "x":
    case "twitter":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={className}
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "youtube":
      return <Youtube className={className} aria-hidden="true" />;
    case "kick":
      return <Radio className={className} aria-hidden="true" />;
    case "discord":
      return <MessageSquare className={className} aria-hidden="true" />;
    case "instagram":
      return <Instagram className={className} aria-hidden="true" />;
    case "steam":
      return <Gamepad2 className={className} aria-hidden="true" />;
    case "github":
      return <Github className={className} aria-hidden="true" />;
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}
