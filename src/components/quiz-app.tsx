"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { QuestionList, AnswerList, TEAM_MEMBERS } from "@/lib/quiz-data";

type Screen = "start" | "quiz" | "results";

const SHAPES = ["●", "▲", "■", "◆", "★", "◗"];
const COLORS = ["text-[#BFFF00]", "text-[#FF2E63]", "text-[#00D4FF]", "text-[#FFD600]"];

function FloatingShape({ index }: { index: number }) {
  const shape = SHAPES[index % SHAPES.length];
  const color = COLORS[index % COLORS.length];
  const size = 16 + (index % 3) * 12;
  const left = (index * 17 + 5) % 90;
  const top = (index * 23 + 10) % 85;
  const delay = index * 0.4;

  return (
    <motion.div
      className={`absolute ${color} pointer-events-none select-none opacity-20`}
      style={{ left: `${left}%`, top: `${top}%`, fontSize: size }}
      animate={{ y: [-8, 8, -8], rotate: [0, 10, -10, 0] }}
      transition={{ duration: 4 + index, repeat: Infinity, delay, ease: "easeInOut" }}
    >
      {shape}
    </motion.div>
  );
}

export default function QuizApp() {
  const [screen, setScreen] = useState<Screen>("start");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [highScore, setHighScore] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [shakeInput, setShakeInput] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("quizHighScore");
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  const saveHighScore = useCallback(
    (newScore: number) => {
      if (newScore > highScore) {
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
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const checkAnswer = () => {
    if (answerText.trim() === "" || submitted) return;

    const correctAnswer = AnswerList[currentQuestionIndex];
    if (answerText.trim().toLowerCase() === correctAnswer.toLowerCase()) {
      setFeedback("correct");
      setScore((s) => s + 1);
    } else {
      setFeedback("incorrect");
      setShakeInput(true);
      setTimeout(() => setShakeInput(false), 400);
    }
    setSubmitted(true);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex >= QuestionList.length - 1) {
      saveHighScore(score + (feedback === "correct" ? 0 : 0));
      // score already updated
      const finalScore = score;
      saveHighScore(finalScore);
      setScreen("results");
      return;
    }
    setCurrentQuestionIndex((i) => i + 1);
    setAnswerText("");
    setFeedback(null);
    setSubmitted(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (!submitted) checkAnswer();
      else nextQuestion();
    }
  };

  const progress = ((currentQuestionIndex + (submitted ? 1 : 0)) / QuestionList.length) * 100;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--background)] flex items-center justify-center px-4 py-8">
      {/* Floating background shapes */}
      {Array.from({ length: 8 }).map((_, i) => (
        <FloatingShape key={i} index={i} />
      ))}

      {/* Diagonal stripe accent */}
      <div
        className="absolute -top-20 -right-20 w-80 h-80 bg-[#BFFF00] rotate-12 opacity-30 rounded-3xl"
        style={{ zIndex: 0 }}
      />
      <div
        className="absolute -bottom-16 -left-16 w-64 h-64 bg-[#FF2E63] -rotate-12 opacity-20 rounded-3xl"
        style={{ zIndex: 0 }}
      />

      <AnimatePresence mode="wait">
        {/* ============ START SCREEN ============ */}
        {screen === "start" && (
          <motion.div
            key="start"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md"
          >
            <div className="bg-white border-3 border-[var(--foreground)] rounded-2xl shadow-brutal-lg p-8 sm:p-10">
              {/* Title */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="text-center mb-8"
              >
                <div className="inline-block bg-[#BFFF00] border-2 border-[var(--foreground)] rounded-lg px-4 py-1 shadow-brutal-sm mb-4">
                  <span className="font-mono text-xs font-bold tracking-widest uppercase">
                    Math Challenge
                  </span>
                </div>
                <h1
                  className="text-5xl sm:text-6xl font-black tracking-tight leading-none"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  MyFirst
                  <br />
                  <span className="text-[#FF2E63]">Quiz</span>
                </h1>
                <p className="mt-3 text-sm text-muted-foreground font-mono">
                  {QuestionList.length} questions · addition & multiplication
                </p>
              </motion.div>

              {/* High Score */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex justify-center mb-6"
              >
                <div className="bg-[var(--muted)] border-2 border-[var(--foreground)] rounded-xl px-5 py-3 shadow-brutal-sm">
                  <span className="font-mono text-sm">
                    Best Score:{" "}
                    <span className="font-bold text-lg">
                      {highScore}
                    </span>
                    <span className="text-muted-foreground">/{QuestionList.length}</span>
                  </span>
                </div>
              </motion.div>

              {/* Start Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.4 }}
              >
                <Button
                  onClick={startQuiz}
                  className="w-full h-14 text-lg font-bold border-3 border-[var(--foreground)] bg-[#BFFF00] text-[var(--foreground)] hover:bg-[#d4ff4d] shadow-brutal active:shadow-none active:translate-x-1 active:translate-y-1 transition-all rounded-xl"
                >
                  Start Quiz →
                </Button>
              </motion.div>

              {/* Credits */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-6 text-center"
              >
                <Dialog>
                  <DialogTrigger className="font-mono text-xs text-muted-foreground hover:text-[var(--foreground)] underline underline-offset-4 decoration-dotted transition-colors cursor-pointer">
                      Meet the team ↗
                  </DialogTrigger>
                  <DialogContent className="border-3 border-[var(--foreground)] shadow-brutal-lg rounded-2xl bg-white max-w-sm">
                    <DialogHeader>
                      <DialogTitle
                        className="text-2xl font-black"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        Team Members
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-2 mt-2">
                      {TEAM_MEMBERS.map((member, i) => (
                        <motion.div
                          key={member}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.08 }}
                          className="flex items-center gap-3 bg-[var(--muted)] border-2 border-[var(--foreground)] rounded-lg px-4 py-2.5 shadow-brutal-sm"
                        >
                          <span className={`text-lg ${COLORS[i % COLORS.length]}`}>
                            {SHAPES[i % SHAPES.length]}
                          </span>
                          <span className="font-mono text-sm font-medium">{member}</span>
                        </motion.div>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* ============ QUIZ SCREEN ============ */}
        {screen === "quiz" && (
          <motion.div
            key={`quiz-${currentQuestionIndex}`}
            initial={{ opacity: 0, x: 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -60, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md"
          >
            <div className="bg-white border-3 border-[var(--foreground)] rounded-2xl shadow-brutal-lg overflow-hidden">
              {/* Progress bar */}
              <div className="h-2 bg-[var(--muted)]">
                <motion.div
                  className="h-full bg-[#BFFF00]"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>

              <div className="p-8 sm:p-10">
                {/* Top bar */}
                <div className="flex items-center justify-between mb-8">
                  <Badge
                    variant="outline"
                    className="font-mono text-xs border-2 border-[var(--foreground)] rounded-lg px-3 py-1 shadow-brutal-sm"
                  >
                    Q{currentQuestionIndex + 1}/{QuestionList.length}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">Score</span>
                    <div className="bg-[var(--foreground)] text-[var(--primary-foreground)] font-mono font-bold text-sm px-3 py-1 rounded-lg">
                      {score}
                    </div>
                  </div>
                </div>

                {/* Question */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-center mb-10"
                >
                  <p className="font-mono text-xs text-muted-foreground uppercase tracking-widest mb-3">
                    Solve this
                  </p>
                  <h2
                    className="text-4xl sm:text-5xl font-black tracking-tight"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {QuestionList[currentQuestionIndex]}
                  </h2>
                </motion.div>

                {/* Input */}
                <motion.div
                  className={shakeInput ? "animate-shake" : ""}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Input
                    ref={inputRef}
                    type="text"
                    inputMode="numeric"
                    placeholder="Your answer"
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={submitted}
                    className={`h-14 text-center text-xl font-bold font-mono border-3 rounded-xl shadow-brutal-sm transition-colors ${
                      feedback === "correct"
                        ? "border-[#00C853] bg-[#00C853]/10"
                        : feedback === "incorrect"
                        ? "border-[#FF1744] bg-[#FF1744]/10"
                        : "border-[var(--foreground)]"
                    }`}
                  />
                </motion.div>

                {/* Feedback */}
                <div className="h-12 flex items-center justify-center mt-4">
                  <AnimatePresence>
                    {feedback && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 15 }}
                      >
                        {feedback === "correct" ? (
                          <span className="font-mono font-bold text-lg text-[#00C853]">
                            ✓ Correct!
                          </span>
                        ) : (
                          <span className="font-mono font-bold text-lg text-[#FF1744]">
                            ✗ Incorrect! Answer: {AnswerList[currentQuestionIndex]}
                          </span>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Buttons */}
                <div className="flex gap-3 mt-4">
                  {!submitted ? (
                    <Button
                      onClick={checkAnswer}
                      disabled={answerText.trim() === ""}
                      className="flex-1 h-13 text-base font-bold border-3 border-[var(--foreground)] bg-[var(--foreground)] text-[var(--primary-foreground)] hover:bg-[#2a2a4e] shadow-brutal active:shadow-none active:translate-x-1 active:translate-y-1 transition-all rounded-xl disabled:opacity-40"
                    >
                      Submit
                    </Button>
                  ) : (
                    <Button
                      onClick={nextQuestion}
                      className="flex-1 h-13 text-base font-bold border-3 border-[var(--foreground)] bg-[#BFFF00] text-[var(--foreground)] hover:bg-[#d4ff4d] shadow-brutal active:shadow-none active:translate-x-1 active:translate-y-1 transition-all rounded-xl"
                    >
                      {currentQuestionIndex === QuestionList.length - 1
                        ? "See Results →"
                        : "Next →"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ============ RESULTS SCREEN ============ */}
        {screen === "results" && (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md"
          >
            <div className="bg-white border-3 border-[var(--foreground)] rounded-2xl shadow-brutal-lg p-8 sm:p-10 text-center">
              {/* Confetti burst for perfect score */}
              {score === QuestionList.length && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none text-6xl"
                >
                  {["🎉", "⭐", "🏆", "✨"].map((emoji, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, y: 0 }}
                      animate={{
                        opacity: [0, 1, 0],
                        y: [-20, -80],
                        x: [0, (i - 1.5) * 60],
                      }}
                      transition={{ duration: 1.5, delay: i * 0.15, ease: "easeOut" }}
                      className="absolute"
                    >
                      {emoji}
                    </motion.span>
                  ))}
                </motion.div>
              )}

              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
              >
                <div className="inline-block bg-[#BFFF00] border-2 border-[var(--foreground)] rounded-lg px-4 py-1 shadow-brutal-sm mb-6">
                  <span className="font-mono text-xs font-bold tracking-widest uppercase">
                    Quiz Complete
                  </span>
                </div>
              </motion.div>

              {/* Score circle */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.2 }}
                className="inline-flex items-center justify-center w-36 h-36 rounded-full border-4 border-[var(--foreground)] shadow-brutal-lg mb-6"
                style={{
                  background:
                    score / QuestionList.length >= 0.7
                      ? "#BFFF00"
                      : score / QuestionList.length >= 0.4
                      ? "#FFD600"
                      : "#FF2E63",
                }}
              >
                <div>
                  <span
                    className="text-5xl font-black block leading-none"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {score}
                  </span>
                  <span className="font-mono text-xs font-bold">
                    /{QuestionList.length}
                  </span>
                </div>
              </motion.div>

              {/* Message */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-lg font-bold mb-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {score === QuestionList.length
                  ? "Perfect Score! You're a genius!"
                  : score >= QuestionList.length * 0.7
                  ? "Great job! Almost perfect!"
                  : score >= QuestionList.length * 0.4
                  ? "Good effort! Keep practicing!"
                  : "Don't give up! Try again!"}
              </motion.p>

              {/* High score */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="font-mono text-xs text-muted-foreground mb-8"
              >
                Best Score: {highScore}/{QuestionList.length}
              </motion.p>

              {/* Play Again */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Button
                  onClick={startQuiz}
                  className="w-full h-14 text-lg font-bold border-3 border-[var(--foreground)] bg-[#BFFF00] text-[var(--foreground)] hover:bg-[#d4ff4d] shadow-brutal active:shadow-none active:translate-x-1 active:translate-y-1 transition-all rounded-xl"
                >
                  Play Again ↻
                </Button>
              </motion.div>

              {/* Team credit */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-6"
              >
                <Dialog>
                  <DialogTrigger className="font-mono text-xs text-muted-foreground hover:text-[var(--foreground)] underline underline-offset-4 decoration-dotted transition-colors cursor-pointer">
                      Made by Team Brainwave ↗
                  </DialogTrigger>
                  <DialogContent className="border-3 border-[var(--foreground)] shadow-brutal-lg rounded-2xl bg-white max-w-sm">
                    <DialogHeader>
                      <DialogTitle
                        className="text-2xl font-black"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        Team Members
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-2 mt-2">
                      {TEAM_MEMBERS.map((member, i) => (
                        <motion.div
                          key={member}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.08 }}
                          className="flex items-center gap-3 bg-[var(--muted)] border-2 border-[var(--foreground)] rounded-lg px-4 py-2.5 shadow-brutal-sm"
                        >
                          <span className={`text-lg ${COLORS[i % COLORS.length]}`}>
                            {SHAPES[i % SHAPES.length]}
                          </span>
                          <span className="font-mono text-sm font-medium">{member}</span>
                        </motion.div>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
