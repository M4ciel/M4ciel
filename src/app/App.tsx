import { HomePage } from "@/pages/home";
import { DotGrid } from "@/shared/ui";
import { DebugTerminal } from "@/widgets/debug-terminal";
import { Navbar } from "@/widgets/navbar";

function App() {
	return (
		<>
			<Navbar />
			{/* fundo de pontos atrás de tudo: por isso o <main> não tem cor própria (vem do :root) */}
			<DotGrid />
			{/* pb: reserva o espaço do terminal fixo para o rodapé não ficar atrás dele */}
			<main className="min-h-screen pb-[var(--terminal-h)] text-fg">
				<HomePage />
			</main>
			<DebugTerminal />
		</>
	);
}

export default App;
