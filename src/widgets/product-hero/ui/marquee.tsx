import { useTechs } from "@/entities/tech";
import { useInView } from "@/shared/lib";

/** Faixa de tecnologias em loop. A segunda cópia só existe para a emenda. */
export function Marquee() {
	const { techs } = useTechs();
	const { ref, inView } = useInView<HTMLDivElement>();

	return (
		<div ref={ref} data-inview={inView} className="p-marquee">
			<div className="p-marquee__track">
				{[0, 1].map((copy) => (
					<ul key={copy} aria-hidden={copy === 1 || undefined}>
						{techs.map((tech) => (
							<li key={tech.name}>
								<img src={tech.image} alt="" width={24} height={24} />
								{tech.name}
							</li>
						))}
					</ul>
				))}
			</div>
		</div>
	);
}
