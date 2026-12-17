/**
 * Hash curto decorativo (7 caracteres hex) para o visual de `git log`.
 * Derivado do `id` da experiência (FNV-1a de 32 bits): é estável entre
 * execuções e não corresponde a nenhum dado real (nem de commit, nem pessoal).
 */
export const shortHash = (id: string) => {
	let hash = 0x811c9dc5;
	for (let i = 0; i < id.length; i++) {
		hash ^= id.charCodeAt(i);
		hash = Math.imul(hash, 0x01000193) >>> 0;
	}
	return hash.toString(16).padStart(8, "0").slice(0, 7);
};
