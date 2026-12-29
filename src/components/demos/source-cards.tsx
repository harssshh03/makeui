import { SourceCards } from "@/components/ui/source-cards";

export default function Demo() {
  return (
    <div className="flex min-h-[29rem] w-full max-w-lg flex-col gap-3 text-left">
      <p className="m-0 text-[15px] leading-[1.7] text-body">
        Go in the second half of June. The high paths are open by then, the huts still have beds, and the lavender below
        the village is just turning.
      </p>
      <SourceCards
        defaultOpen
        sources={[
          { title: "Trail opening dates", site: "paths.example", text: "The ridge path has opened by 15 June in nine of the last ten years.", image: "/images/nature/peak-640.avif" },
          { title: "Staying in the huts", site: "huts.example", text: "Beds go quickly from the first week of July.", image: "/images/nature/cabin-640.avif" },
          { title: "When lavender flowers", site: "fields.example", text: "Colour starts mid June and is strongest in early July.", image: "/images/nature/lavender-640.avif" },
          { title: "June weather", site: "weather.example", text: "Six days of rain on average, mostly in the afternoon." },
          { title: "Getting there", site: "trains.example", text: "Two trains a day until the summer timetable starts." },
        ]}
      />
    </div>
  );
}
