import { ScrollToTopButton } from "@/features/scroll-to-top";
import { About } from "@/widgets/about";
import { Contact } from "@/widgets/contact";
import { DataJourney } from "@/widgets/data-journey";
import { Experience } from "@/widgets/experience";
import { Footer } from "@/widgets/footer";
import { Hero } from "@/widgets/hero";
import { Projects } from "@/widgets/projects";
import { Techs } from "@/widgets/techs";

/** A única página do site: as seções na ordem de leitura. */
export function HomePage() {
	return (
		<div className="relative space-y-12 pb-14">
			<Hero />
			<About />
			<Experience />
			<DataJourney />
			<Techs />
			<Projects />
			<Contact />
			<Footer />
			<ScrollToTopButton />
		</div>
	);
}
