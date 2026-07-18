/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface MatchAnalysis {
  nomDuMatch: string;
  formeDom: number;
  formeExt: number;
  absencesDom: number;
  absencesExt: number;
  scoreEstime: string;
  optionJeu: string;
  fiabiliteJeu: number;
  optionBtts: string;
  fiabiliteBtts: number;
  miTemps1X2: string;
  nulMiTemps: string;
  deuxiemePeriodeGagnant: string;
  miTempsFin: string;
  coteV1: number;
  coteX: number;
  coteV2: number;
  coteOpen: number;
  coteActuelle: number;
  chutePourcent: number;
  pressionMises: number;
  badgeConfiance: string;
  typeCompetition: string;
}
