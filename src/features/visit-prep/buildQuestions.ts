import { getReportFlagDefinition } from '../../data/terms.en';
import { getRangeStatus, type LabResult } from '../report/model';

export function buildQuestions(results: LabResult[]): string[] {
  const confirmedResults = results.filter((result) => result.confirmed);

  if (!confirmedResults.length) return [];

  const questions = confirmedResults.flatMap((result) => {
    const flag = getReportFlagDefinition(result.reportFlag);
    if (flag) {
      return [`My report marks ${result.originalLabel} as ${flag.label}. How should I understand this result alongside my health history and other results?`];
    }
    if (result.reportFlag) {
      return [`My report has a “${result.reportFlag}” mark beside ${result.originalLabel}. What does that mark mean on this report?`];
    }

    const status = getRangeStatus(result);
    if (status === 'above' || status === 'below') {
      return [`My ${result.originalLabel} result is ${status} the interval printed on this report. What context matters when reviewing it?`];
    }
    if (status === 'needs-review') {
      return [`Can we check the ${result.originalLabel} value, unit, and printed interval against the source page together?`];
    }
    return [];
  });

  const distinctQuestions = [...new Set(questions)];
  return distinctQuestions.length
    ? distinctQuestions
    : ['How should these results be considered alongside my health history and any symptoms?'];
}
