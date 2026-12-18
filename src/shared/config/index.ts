/** Arquivos usados pelas duas versões do site (editor e produto). */
import profile from "./files/profile.webp";
import profileSm from "./files/profile-sm.webp";
import ptData from "./files/pt/cv_dados.pdf";
import ptDev from "./files/pt/cv_dev.pdf";
import enData from "./files/en/cv_data.pdf";
import enDev from "./files/en/cv_dev.pdf";

export const PROFILE_PHOTO = { src: profile, small: profileSm, width: 656, height: 875 } as const;

export const CV_FILES = {
	pt: { data: ptData, dev: ptDev },
	en: { data: enData, dev: enDev },
} as const;
