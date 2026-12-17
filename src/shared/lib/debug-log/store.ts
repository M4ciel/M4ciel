import { useSyncExternalStore } from "react";

/**
 * Store em memória dos "logs de debug" exibidos no terminal do rodapé.
 * Sem dependências: React `useSyncExternalStore` + um array imutável.
 *
 * Privacidade: quem chama `logEvent` NUNCA passa conteúdo digitado pelo usuário
 * (formulário, e-mail), IP nem user-agent. Só nomes de eventos, status e
 * durações medidas de verdade. Ver docs/design.md.
 */

export type LogLevel = "INFO" | "OK" | "DEBUG" | "WARN" | "ERROR";

export interface LogLine {
	id: number;
	/** Hora local `HH:MM:SS`. */
	time: string;
	level: LogLevel;
	message: string;
}

export interface LogSnapshot {
	/** Últimas linhas (no máximo `MAX_LINES`), da mais antiga para a mais nova. */
	lines: readonly LogLine[];
	/** Total de logs emitidos desde o carregamento (não só os do buffer). */
	total: number;
	/** Total de logs de nível ERROR emitidos. */
	errors: number;
}

export const MAX_LINES = 100;
const MAX_MESSAGE_LENGTH = 200;

let snapshot: LogSnapshot = { lines: [], total: 0, errors: 0 };
let nextId = 1;
const listeners = new Set<() => void>();

const pad = (n: number) => String(n).padStart(2, "0");

function localTime(date: Date) {
	return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function logEvent(level: LogLevel, message: string) {
	const line: LogLine = {
		id: nextId++,
		time: localTime(new Date()),
		level,
		// Uma linha só e tamanho limitado, para o painel ficar previsível.
		message: message.replace(/[\r\n\t]+/g, " ").trim().slice(0, MAX_MESSAGE_LENGTH),
	};
	snapshot = {
		lines: [...snapshot.lines, line].slice(-MAX_LINES),
		total: snapshot.total + 1,
		errors: snapshot.errors + (level === "ERROR" ? 1 : 0),
	};
	listeners.forEach((listener) => listener());
}

export function subscribeDebugLog(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export const getDebugLogSnapshot = () => snapshot;

/** Hook para componentes que mostram o log. */
export function useDebugLog(): LogSnapshot {
	return useSyncExternalStore(subscribeDebugLog, getDebugLogSnapshot, getDebugLogSnapshot);
}

// ── Log com debounce (p.ex. hover) ───────────────────────────────────────────

const pending = new Map<string, ReturnType<typeof setTimeout>>();
const lastKeyByChannel = new Map<string, string>();

/** Cancela o log agendado de um canal (p.ex. no `mouseleave`). */
export function cancelDebouncedLog(channel: string) {
	const timer = pending.get(channel);
	if (timer !== undefined) clearTimeout(timer);
	pending.delete(channel);
}

/**
 * Agenda um log para daqui a `delay` ms. Se `cancelDebouncedLog` for chamado
 * antes, nada é logado. Não repete o mesmo `key` em sequência no canal.
 */
export function logEventDebounced(
	channel: string,
	key: string,
	level: LogLevel,
	message: string,
	delay = 300,
) {
	cancelDebouncedLog(channel);
	if (lastKeyByChannel.get(channel) === key) return;
	pending.set(
		channel,
		setTimeout(() => {
			pending.delete(channel);
			lastKeyByChannel.set(channel, key);
			logEvent(level, message);
		}, delay),
	);
}
