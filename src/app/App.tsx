import { HomePage } from "@/pages/home";
import { DebugTerminal } from "@/widgets/debug-terminal";
import { Navbar } from "@/widgets/navbar";

function App() {
	return (
		<>
			<Navbar />
			{/* pb: reserva o espaço do terminal fixo para o rodapé não ficar atrás dele */}
			<main className="min-h-screen bg-bg pb-[var(--terminal-h)] text-fg">
				<HomePage />
			</main>
			<DebugTerminal />
		</>
	);
}

export default App;
