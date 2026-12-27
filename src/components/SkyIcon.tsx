import { TbCloud, TbCloudRain, TbCloudStorm, TbMist, TbMoon, TbSnowflake, TbSun, TbSunLow } from "react-icons/tb";
import { Sky } from "../../shared/types";

export const SkyIcon = ({ sky, t, className = "" }: { sky: Sky; t: number; className?: string }) => {
  const hour = new Date(t * 1000).getHours();
  const night = hour < 6 || hour >= 18;
  const props = { className, "aria-hidden": true };
  switch (sky) {
    case "clear":
      return night ? <TbMoon {...props} /> : <TbSun {...props} />;
    case "partly":
      return night ? <TbMoon {...props} /> : <TbSunLow {...props} />;
    case "fog":
      return <TbMist {...props} />;
    case "drizzle":
    case "rain":
      return <TbCloudRain {...props} />;
    case "storm":
      return <TbCloudStorm {...props} />;
    case "snow":
      return <TbSnowflake {...props} />;
    default:
      return <TbCloud {...props} />;
  }
};
