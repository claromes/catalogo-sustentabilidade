import "./TopicTag.css";
import waterIcon from "@fortawesome/fontawesome-free/svgs/solid/tint.svg";
import biodiversityIcon from "@fortawesome/fontawesome-free/svgs/solid/leaf.svg";
import climateIcon from "@fortawesome/fontawesome-free/svgs/solid/cloud-sun.svg";
import energyIcon from "@fortawesome/fontawesome-free/svgs/solid/bolt.svg";
import wasteIcon from "@fortawesome/fontawesome-free/svgs/solid/recycle.svg";
import defaultIcon from "@fortawesome/fontawesome-free/svgs/solid/tag.svg";
import { topicLabels } from "../resourceLabels.js";

const topics = {
  agua: { icon: waterIcon, color: "water" },
  biodiversidade: { icon: biodiversityIcon, color: "biodiversity" },
  clima: { icon: climateIcon, color: "climate" },
  energia: { icon: energyIcon, color: "energy" },
  residuos: { icon: wasteIcon, color: "waste" },
};

export default function TopicTag({ topic }) {
  const appearance = topics[topic] ?? { icon: defaultIcon, color: "default" };

  return (
    <span className={`br-tag topic-tag topic-tag--${appearance.color}`}>
      <img src={appearance.icon} alt="" aria-hidden="true" />
      <span>{topicLabels[topic] ?? topic}</span>
    </span>
  );
}
