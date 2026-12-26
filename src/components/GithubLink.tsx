import { Github, Star } from "lucide-react";
import { SOURCE_URL } from "@/data/links";
import { useStars } from "@/hooks/useStars";

const formatCount = (count: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(count);

const GithubLink = () => {
  const stars = useStars();

  return (
    <a
      href={SOURCE_URL}
      aria-label={`Source code on GitHub${stars > 0 ? `, ${stars} ${stars === 1 ? "star" : "stars"}` : ""}`}
      className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2.5"
    >
      <Github className="h-6 w-6 shrink-0" />
      {stars > 0 && (
        <span className="flex items-center gap-1 text-[15px] font-semibold tabular-nums max-[359px]:hidden">
          <Star className="h-4 w-4 shrink-0 fill-current" />
          {formatCount(stars)}
        </span>
      )}
    </a>
  );
};

export default GithubLink;
