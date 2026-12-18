import { LineNumbers } from "@/shared/ui";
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
		<div className="relative">
			{/* uma coluna só para a página inteira: a numeração não reinicia por seção */}
			<LineNumbers className="pt-[calc(var(--nav-h)+2rem)]" />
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
