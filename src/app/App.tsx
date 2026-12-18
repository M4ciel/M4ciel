import { HomePage } from "@/pages/home";
import { DebugTerminal } from "@/widgets/debug-terminal";
import { Navbar } from "@/widgets/navbar";

function App() {
	return (
		<>
			<Navbar />
			{/* pb: reserva o espaço do terminal fixo para o rodapé não ficar atrás dele */}
			<div className="relative min-h-screen overflow-hidden bg-slate-950 pb-[var(--terminal-h)] text-white">
				<div className="pointer-events-none absolute inset-0">
					<div className="absolute -top-32 left-0 h-96 w-96 rounded-full bg-blue-500/20 blur-[140px]" />
					<div className="absolute top-1/2 right-0 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-emerald-500/20 blur-[140px]" />
					<div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.4),_transparent_55%)]" />
				</div>
				<HomePage />
			</div>
			<DebugTerminal />
		</>
	);
}

export default App;
