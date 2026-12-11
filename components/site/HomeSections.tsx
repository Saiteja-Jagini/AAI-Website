import { About } from "@/components/version2/sections/About";
import { HeroCore } from "@/components/version2/sections/HeroCore";
import { Intro } from "@/components/version2/sections/Intro";
import { IntroShowcase } from "@/components/version2/sections/IntroShowcase";
import { Approach } from "@/components/version2/sections/Approach";
import { ApproachJourney } from "@/components/version2/sections/ApproachJourney";
import { Offer } from "@/components/version2/sections/Offer";
import { Faq } from "@/components/version2/sections/Faq";
import { OfferShowcase } from "@/components/version2/sections/OfferShowcase";
import { Industries } from "@/components/version2/sections/Industries";
import { Finale } from "@/components/version2/sections/Finale";
import { LetsBuild } from "@/components/version2/sections/LetsBuild";
import { PageRail } from "@/components/version2/sections/PageRail";
import { IntroPrinciples } from "@/components/nano/IntroPrinciples";
import { ApproachShowcase } from "@/components/nano/ApproachShowcase";

export function HomeSections({ orbit = false, nanobots = false }: { orbit?: boolean; nanobots?: boolean }) {
  return (
    <>
      {/* `orbit` marks Palette3, which has its own hero, interactive sections and extras. */}
      {orbit ? <HeroCore nanobots={nanobots} /> : <About />}
      {nanobots ? <IntroPrinciples /> : orbit ? <IntroShowcase /> : <Intro />}
      {nanobots ? <ApproachShowcase /> : orbit ? <ApproachJourney /> : <Approach />}
      {orbit ? <OfferShowcase /> : <Offer />}
      <Industries orbit={orbit} gallery={nanobots} />
      {orbit ? (
        <>
          {nanobots && <Faq />}
          <Finale liquidLens={nanobots} />
          {!nanobots && <PageRail />}
        </>
      ) : (
        <LetsBuild />
      )}
    </>
  );
}
