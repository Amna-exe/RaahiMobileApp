import type { z } from "zod";
import type { AskTutorBody, AskTutorResponse } from "@workspace/api-zod";
import questions from "../../../raahi-mobile/data/questions.json";
import rules from "../../../raahi-mobile/data/rules.json";
import { findProblems } from "./check";
import type { AskModel } from "./model";
import { buildPrompt, SYSTEM_PROMPT } from "./prompt";
import { findPassages } from "./retrieval";

export type TutorRequest = z.infer<typeof AskTutorBody>;
export type TutorReply = z.infer<typeof AskTutorResponse>;

/** The model answered, but the answer failed a safety check. */
export class RejectedAnswer extends Error {}
/** The request names a question that does not exist for this country. */
export class UnknownQuestion extends Error {}

const NO_SOURCE: TutorReply = { status: "no_source", rule: "", explanation: "", sources: [] };

export async function answerQuestion(request: TutorRequest, askModel: AskModel): Promise<TutorReply> {
  const { country, language, message, questionId, selectedIndex, history = [] } = request;
  // The question and its answer come from the server's copy, never from the phone.
  const question = questions.find((item) => item.id === questionId && item.country === country);
  if (questionId && !question) throw new UnknownQuestion();

  const questionText = question ? [question.text_en, ...question.options_en].join(" ") : "";
  const lastTurns = history.filter((turn) => turn.role === "learner").map((turn) => turn.text).join(" ");
  // A follow-up such as "why?" has no keywords of its own, so the earlier questions stand in.
  let passages = findPassages(country, `${message} ${questionText}`);
  if (passages.length === 0) passages = findPassages(country, lastTurns);
  if (passages.length === 0) return NO_SOURCE;

  const options = question ? (language === "ur" ? question.options_ur : question.options_en) : [];
  const prompt = buildPrompt({
    language,
    message,
    history,
    passages,
    pakistanNotes: rules.filter((rule) => rule.country === country).map((rule) => rule.pakistan_en),
    quiz: question && {
      text: language === "ur" ? question.text_ur : question.text_en,
      options,
      selected: selectedIndex === undefined ? undefined : options[selectedIndex],
    },
  });

  const answer = await askModel(SYSTEM_PROMPT, prompt);
  if (!answer.covered) return NO_SOURCE;
  const problems = findProblems(answer, {
    passages,
    language,
    otherText: `${message} ${lastTurns} ${questionText}`,
    correctIndex: question?.correct_index,
  });
  if (problems.length > 0) {
    throw new RejectedAnswer(`${problems.join(", ")}${questionId ? ` (${questionId})` : ""}`);
  }
  return {
    status: "answered",
    rule: answer.rule.trim(),
    explanation: answer.explanation.trim(),
    sources: passages
      .filter((passage) => answer.source_ids.includes(passage.id))
      .map(({ title, url, checkedOn }) => ({ title, url, checkedOn })),
  };
}
