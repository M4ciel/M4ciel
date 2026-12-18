import { Component, type ReactNode } from "react";

/** Se o chunk do produto não carregar (ou a página quebrar), avisa o app em vez de deixar a tela branca. */
export class ProductBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
	state = { failed: false };

	static getDerivedStateFromError() {
		return { failed: true };
	}

	componentDidCatch() {
		this.props.onError();
	}

	render() {
		return this.state.failed ? null : this.props.children;
	}
}
