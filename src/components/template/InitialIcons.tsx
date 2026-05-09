import { SiElectron, SiReact, SiVite } from "@icons-pack/react-simple-icons";

export default function InitalIcons() {
  return (
    <div className="inline-flex gap-3 md:gap-5">
      <SiReact className="size-12 md:size-16 lg:size-24" />
      <SiVite className="size-12 md:size-16 lg:size-24" />
      <SiElectron className="size-12 md:size-16 lg:size-24" />
    </div>
  );
}
