import { createElement, type ReactElement } from 'react';
import {
  DATE_TIME_SPEAKER_PATH,
  GENDER_GUESSER_PATH,
  LIAISON_CHECKER_PATH,
  NUMBER_CONVERTER_PATH,
  TOOLS_HUB_PATH,
} from '../../../data/reference/tools';
import { DateTimeSpeakerPage } from './DateTimeSpeakerPage';
import { GenderGuesserPage } from './GenderGuesserPage';
import { LiaisonCheckerPage } from './LiaisonCheckerPage';
import { NumberConverterPage } from './NumberConverterPage';
import { ToolsHub } from './ToolsHub';

export {
  ToolsHub,
  NumberConverterPage,
  LiaisonCheckerPage,
  GenderGuesserPage,
  DateTimeSpeakerPage,
};

// Export contract for @integrator
export const HubScreen = ToolsHub;
export const NumberConverterScreen = NumberConverterPage;
export const LiaisonCheckerScreen = LiaisonCheckerPage;
export const GenderGuesserScreen = GenderGuesserPage;
export const DateTimeSpeakerScreen = DateTimeSpeakerPage;

export function renderPath(path: string): ReactElement | undefined {
  switch (path) {
    case TOOLS_HUB_PATH:
      return createElement(ToolsHub);
    case NUMBER_CONVERTER_PATH:
      return createElement(NumberConverterPage);
    case LIAISON_CHECKER_PATH:
      return createElement(LiaisonCheckerPage);
    case GENDER_GUESSER_PATH:
      return createElement(GenderGuesserPage);
    case DATE_TIME_SPEAKER_PATH:
      return createElement(DateTimeSpeakerPage);
    default:
      return undefined;
  }
}
