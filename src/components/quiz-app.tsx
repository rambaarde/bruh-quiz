"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { QuestionList, AnswerList, TEAM_MEMBERS } from "@/lib/quiz-data";

type Screen = "start" | "quiz" | "results";

export default function QuizApp() {
  const [screen, setScreen] = useState<Screen>("start");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [highScore, setHighScore] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("quizHighScore");
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  const saveHighScore = useCallback(
    (newScore: number) => {
      if (highScore === null || newScore > highScore) {
        localStorage.setItem("quizHighScore", String(newScore));
        setHighScore(newScore);
      }
    },
    [highScore]
  );

  const startQuiz = () => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setAnswerText("");
    setFeedback(null);
    setSubmitted(false);
    setScreen("quiz");
    setTimeout(() => inputRef.current?.focus(), 150);
  };

  const checkAnswer = () => {
    if (answerText.trim() === "" || submitted) return;
    const correctAnswer = AnswerList[currentQuestionIndex];
    if (answerText.trim() === correctAnswer) {
      setFeedback("correct");
      setScore((s) => s + 1);
    } else {
      setFeedback("incorrect");
    }
    setSubmitted(true);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex >= QuestionList.length - 1) {
      const finalScore = feedback === "correct" ? score : score;
      saveHighScore(finalScore);
      setScreen("results");
      return;
    }
    setCurrentQuestionIndex((i) => i + 1);
    setAnswerText("");
    setFeedback(null);
    setSubmitted(false);
    setTimeout(() => inputRef.current?.focus(), 150);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (!submitted) checkAnswer();
      else nextQuestion();
    }
  };

  const progress =
    ((currentQuestionIndex + (submitted ? 1 : 0)) / QuestionList.length) * 100;

  return (
    <div className="min-h-screen bg-[var(--background)] flex items-center justify-center px-4 py-8">
      <AnimatePresence mode="wait">
        {/* ========== START SCREEN ========== */}
        {screen === "start" && (
          <motion.div
            key="start"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
            className="w-full max-w-sm flex flex-col items-center"
          >
            {/* Badge */}
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-block bg-[var(--primary)] text-white text-[10px] font-semibold tracking-[0.2em] uppercase px-3 py-1 rounded mb-6"
            >
              Math Quiz
            </motion.span>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="text-center leading-none mb-4"
            >
              <span
                className="block text-5xl sm:text-6xl text-[var(--foreground)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                MyFirst
              </span>
              <span
                className="block text-5xl sm:text-6xl italic text-[var(--primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Quiz.
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center text-sm text-[var(--muted-foreground)] leading-relaxed mb-10"
            >
              Ten questions. No tricks.
              <br />
              Just numbers.
            </motion.p>

            {/* High Score */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="w-full flex items-center justify-between border-t border-b border-[var(--border)] py-3 px-1 mb-8"
            >
              <span className="text-[11px] font-semibold tracking-[0.15em] uppercase text-[var(--foreground)]">
                Best
              </span>
              <span className="text-sm text-[var(--muted-foreground)]">
                {highScore !== null
                  ? `${highScore} / ${QuestionList.length}`
                  : "No score yet"}
              </span>
            </motion.div>

            {/* Start Button */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="w-full"
            >
              <Button
                onClick={startQuiz}
                className="w-full h-13 text-base font-semibold bg-[var(--primary)] text-white hover:bg-[var(--color-coral-hover)] rounded-xl transition-colors cursor-pointer"
              >
                Start Quiz &nbsp;→
              </Button>
            </motion.div>

            {/* Credits Link */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55 }}
              className="mt-5"
            >
              <Dialog>
                <DialogTrigger className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer">
                  Credits &amp; About
                </DialogTrigger>
                <DialogContent className="rounded-2xl bg-white max-w-sm p-6 border border-[var(--border)]">
                  <DialogHeader className="text-left">
                    <DialogTitle
                      className="text-xl italic"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      MyFirstQuiz
                    </DialogTitle>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                      Math Quiz · Group Project
                    </p>
                  </DialogHeader>
                  <div className="mt-5">
                    <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--muted-foreground)] mb-3">
                      Group Members
                    </p>
                    <div className="divide-y divide-[var(--border)]">
                      {TEAM_MEMBERS.map((member, i) => {
                        const parts = member.split(", ");
                        return (
                          <div
                            key={member}
                            className="flex items-center justify-between py-3"
                          >
                            <p className="text-sm">
                              <span className="font-semibold">{parts[0]},</span>{" "}
                              <span className="text-[var(--muted-foreground)]">
                                {parts[1]}
                              </span>
                            </p>
                            <span className="text-xs text-[var(--muted-foreground)] tabular-nums">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <DialogClose className="w-full mt-4 h-11 border border-[var(--border)] rounded-xl text-sm font-medium hover:bg-[var(--muted)] transition-colors cursor-pointer">
                    Close
                  </DialogClose>
                </DialogContent>
              </Dialog>
            </motion.div>
          </motion.div>
        )}

        {/* ========== QUIZ SCREEN ========== */}
        {screen === "quiz" && (
          <motion.div
            key={`quiz-${currentQuestionIndex}`}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
            className="w-full max-w-sm"
          >
            {/* Progress */}
            <div className="w-full h-1 bg-[var(--border)] rounded-full mb-8 overflow-hidden">
              <motion.div
                className="h-full bg-[var(--primary)] rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>

            {/* Top bar */}
            <div className="flex items-center justify-between mb-10">
              <span className="text-[11px] font-semibold tracking-[0.15em] uppercase text-[var(--muted-foreground)]">
                Q{currentQuestionIndex + 1} / {QuestionList.length}
              </span>
              <span className="text-sm text-[var(--foreground)] font-medium">
                Score: {score}
              </span>
            </div>

            {/* Question */}
            <div className="text-center mb-10">
              <p className="text-xs text-[var(--muted-foreground)] uppercase tracking-[0.15em] mb-4">
                Solve
              </p>
              <h2
                className="text-4xl sm:text-5xl text-[var(--foreground)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {QuestionList[currentQuestionIndex]}
              </h2>
            </div>

            {/* Input */}
            <div className="mb-3">
              <Input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                placeholder="Your answer"
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={submitted}
                className={`h-13 text-center text-lg font-medium rounded-xl border transition-colors ${
                  feedback === "correct"
                    ? "border-[var(--color-correct)] bg-[var(--color-correct)]/5"
                    : feedback === "incorrect"
                    ? "border-[var(--color-wrong)] bg-[var(--color-wrong)]/5"
                    : "border-[var(--border)]"
                }`}
              />
            </div>

            {/* Feedback */}
            <div className="h-8 flex items-center justify-center mb-4">
              <AnimatePresence>
                {feedback && (
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`text-sm font-medium ${
                      feedback === "correct"
                        ? "text-[var(--color-correct)]"
                        : "text-[var(--color-wrong)]"
                    }`}
                  >
                    {feedback === "correct"
                      ? "Correct!"
                      : `Incorrect — answer is ${AnswerList[currentQuestionIndex]}`}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Button */}
            {!submitted ? (
              <Button
                onClick={checkAnswer}
                disabled={answerText.trim() === ""}
                className="w-full h-13 text-base font-semibold bg-[var(--foreground)] text-white hover:bg-[#444] rounded-xl transition-colors disabled:opacity-30 cursor-pointer"
              >
                Submit
              </Button>
            ) : (
              <Button
                onClick={nextQuestion}
                className="w-full h-13 text-base font-semibold bg-[var(--primary)] text-white hover:bg-[var(--color-coral-hover)] rounded-xl transition-colors cursor-pointer"
              >
                {currentQuestionIndex === QuestionList.length - 1
                  ? "See Results →"
                  : "Next →"}
              </Button>
            )}
          </motion.div>
        )}

        {/* ========== RESULTS SCREEN ========== */}
        {screen === "results" && (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
            className="w-full max-w-sm flex flex-col items-center text-center"
          >
            {/* Badge */}
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="inline-block bg-[var(--primary)] text-white text-[10px] font-semibold tracking-[0.2em] uppercase px-3 py-1 rounded mb-8"
            >
              Complete
            </motion.span>

            {/* Score */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 200, damping: 14 }}
              className="mb-4"
            >
              <span
                className="text-7xl sm:text-8xl text-[var(--foreground)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {score}
              </span>
              <span
                className="text-3xl text-[var(--muted-foreground)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                /{QuestionList.length}
              </span>
            </motion.div>

            {/* Message */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-sm text-[var(--muted-foreground)] mb-10 leading-relaxed"
            >
              {score === QuestionList.length
                ? "Perfect score. Flawless."
                : score >= QuestionList.length * 0.7
                ? "Great job. Almost there."
                : score >= QuestionList.length * 0.4
                ? "Good effort. Keep going."
                : "Room to grow. Try again."}
            </motion.p>

            {/* Best score */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="w-full flex items-center justify-between border-t border-b border-[var(--border)] py-3 px-1 mb-8"
            >
              <span className="text-[11px] font-semibold tracking-[0.15em] uppercase text-[var(--foreground)]">
                Best
              </span>
              <span className="text-sm text-[var(--muted-foreground)]">
                {highScore} / {QuestionList.length}
              </span>
            </motion.div>

            {/* Play Again */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="w-full"
            >
              <Button
                onClick={startQuiz}
                className="w-full h-13 text-base font-semibold bg-[var(--primary)] text-white hover:bg-[var(--color-coral-hover)] rounded-xl transition-colors cursor-pointer"
              >
                Play Again &nbsp;↻
              </Button>
            </motion.div>

            {/* Credits */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55 }}
              className="mt-5"
            >
              <Dialog>
                <DialogTrigger className="text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer">
                  Credits &amp; About
                </DialogTrigger>
                <DialogContent className="rounded-2xl bg-white max-w-sm p-6 border border-[var(--border)]">
                  <DialogHeader className="text-left">
                    <DialogTitle
                      className="text-xl italic"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      MyFirstQuiz
                    </DialogTitle>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                      Math Quiz · Group Project
                    </p>
                  </DialogHeader>
                  <div className="mt-5">
                    <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[var(--muted-foreground)] mb-3">
                      Group Members
                    </p>
                    <div className="divide-y divide-[var(--border)]">
                      {TEAM_MEMBERS.map((member, i) => {
                        const parts = member.split(", ");
                        return (
                          <div
                            key={member}
                            className="flex items-center justify-between py-3"
                          >
                            <p className="text-sm">
                              <span className="font-semibold">{parts[0]},</span>{" "}
                              <span className="text-[var(--muted-foreground)]">
                                {parts[1]}
                              </span>
                            </p>
                            <span className="text-xs text-[var(--muted-foreground)] tabular-nums">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <DialogClose className="w-full mt-4 h-11 border border-[var(--border)] rounded-xl text-sm font-medium hover:bg-[var(--muted)] transition-colors cursor-pointer">
                    Close
                  </DialogClose>
                </DialogContent>
              </Dialog>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
