import { MC_QUESTIONS } from '../data/mcQuestions';
import { TF_QUESTIONS } from '../data/tfQuestions';
import { EXAM_MODES } from '../data/topics';
import {
  ActiveExamSession,
  ExamAttempt,
  ExamModeId,
  ExamTopicBreakdown,
  MCQuestion,
  StatementKey,
  TopicId,
  TrueFalseQuestion
} from '../types/geo';

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickByTopicQuota(
  pool: MCQuestion[],
  quotas: Record<TopicId, number>,
  shuffleFinalOrder: boolean
): MCQuestion[] {
  const selected: MCQuestion[] = [];
  ([1, 2, 3, 4] as TopicId[]).forEach((topicId) => {
    const matching = shuffle(pool.filter((q) => q.topicId === topicId));
    selected.push(...matching.slice(0, quotas[topicId]));
  });
  return shuffleFinalOrder ? shuffle(selected) : selected;
}

function pickTrueFalseQuestions(mode: ExamModeId): TrueFalseQuestion[] {
  if (mode === 'so-gddt-hk1') {
    // 4 TF questions covering all 4 topics (1 from Topic 1, plus Topic 2, 3, 4)
    const t1 = shuffle(TF_QUESTIONS.filter((q) => q.topicId === 1))[0];
    const t2 = TF_QUESTIONS.find((q) => q.topicId === 2);
    const t3 = TF_QUESTIONS.find((q) => q.topicId === 3);
    const t4 = TF_QUESTIONS.find((q) => q.topicId === 4);
    return [t1, t2, t3, t4].filter((x): x is TrueFalseQuestion => Boolean(x));
  }
  // K12Online mode: pick 3 random TF questions out of 6
  return shuffle(TF_QUESTIONS).slice(0, 3);
}

/** Official BGD/Sở GD&ĐT progressive TF scoring per question (1pt max) */
export function computeProgressiveTFScore(correctStatements: number): number {
  if (correctStatements <= 0) return 0;
  if (correctStatements === 1) return 0.1;
  if (correctStatements === 2) return 0.25;
  if (correctStatements === 3) return 0.5;
  return 1.0;
}

export function createNewExamSession(mode: ExamModeId): ActiveExamSession {
  const config = EXAM_MODES.find((m) => m.id === mode) || EXAM_MODES[0];

  let mcPool: MCQuestion[] = [];
  if (mode === 'so-gddt-hk1') {
    // 24 MC (10 T1, 6 T2, 4 T3, 4 T4) -> 6.0 pts
    mcPool = pickByTopicQuota(MC_QUESTIONS, { 1: 10, 2: 6, 3: 4, 4: 4 }, false);
  } else {
    // 28 MC (12 T1, 8 T2, 4 T3, 4 T4) shuffled across the exam -> 7.0 pts
    mcPool = pickByTopicQuota(MC_QUESTIONS, { 1: 12, 2: 8, 3: 4, 4: 4 }, true);
  }

  const tfPool = pickTrueFalseQuestions(mode);

  const mcOptionOrders: Record<string, [number, number, number, number]> = {};
  mcPool.forEach((q) => {
    const base: [number, number, number, number] = [0, 1, 2, 3];
    mcOptionOrders[q.id] = config.shuffleOptions
      ? (shuffle(base) as [number, number, number, number])
      : base;
  });

  const now = Date.now();
  return {
    id: `exam-${now}`,
    mode,
    startedAt: now,
    endsAt: now + config.durationMinutes * 60 * 1000,
    mcIds: mcPool.map((q) => q.id),
    tfIds: tfPool.map((q) => q.id),
    mcOptionOrders,
    mcAnswers: {},
    tfAnswers: {},
    violations: 0,
    violationLog: [],
    currentIndex: 0
  };
}

export function gradeExamSession(
  session: ActiveExamSession,
  autoSubmittedReason: 'timeout' | 'violations' | null = null
): ExamAttempt {
  const config = EXAM_MODES.find((m) => m.id === session.mode) || EXAM_MODES[0];
  const mcMap = new Map(MC_QUESTIONS.map((q) => [q.id, q]));
  const tfMap = new Map(TF_QUESTIONS.map((t) => [t.id, t]));

  const topicEarned: Record<TopicId, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  const topicTotal: Record<TopicId, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };

  let mcCorrectCount = 0;
  session.mcIds.forEach((id) => {
    const q = mcMap.get(id);
    if (!q) return;
    topicTotal[q.topicId] += 1;
    if (session.mcAnswers[id] === q.correctIndex) {
      mcCorrectCount += 1;
      topicEarned[q.topicId] += 1;
    }
  });

  let tfScore = 0;
  let tfCorrectStatementsCount = 0;
  let tfTotalStatementsCount = 0;

  session.tfIds.forEach((id) => {
    const tf = tfMap.get(id);
    if (!tf) return;
    const ansObj = session.tfAnswers[id] || {};
    let rightInSet = 0;

    (['a', 'b', 'c', 'd'] as StatementKey[]).forEach((key, sIdx) => {
      tfTotalStatementsCount += 1;
      topicTotal[tf.topicId] += 1;
      const st = tf.statements[sIdx];
      if (ansObj[key] === st.isTrue) {
        rightInSet += 1;
        tfCorrectStatementsCount += 1;
        topicEarned[tf.topicId] += 1;
      }
    });

    if (session.mode === 'so-gddt-hk1') {
      tfScore += computeProgressiveTFScore(rightInSet);
    } else {
      tfScore += rightInSet * 0.25;
    }
  });

  const mcScore = mcCorrectCount * 0.25;
  const mcMax = session.mode === 'so-gddt-hk1' ? 6.0 : 7.0;
  const tfMax = session.mode === 'so-gddt-hk1' ? 4.0 : 3.0;
  const totalScore = Number((mcScore + tfScore).toFixed(2));

  const topicBreakdown: ExamTopicBreakdown[] = ([1, 2, 3, 4] as TopicId[]).map((tid) => ({
    topicId: tid,
    earnedCount: topicEarned[tid],
    totalCount: topicTotal[tid]
  }));

  const elapsedSec = Math.min(
    config.durationMinutes * 60,
    Math.max(1, Math.round((Date.now() - session.startedAt) / 1000))
  );

  return {
    id: session.id,
    mode: session.mode,
    completedAt: Date.now(),
    durationSecondsUsed: elapsedSec,
    totalScore,
    mcScore: Number(mcScore.toFixed(2)),
    mcMax,
    tfScore: Number(tfScore.toFixed(2)),
    tfMax,
    mcCorrectCount,
    tfCorrectStatementsCount,
    tfTotalStatementsCount,
    violations: session.violations,
    autoSubmittedReason,
    mcIds: session.mcIds,
    tfIds: session.tfIds,
    mcOptionOrders: session.mcOptionOrders || {},
    mcAnswers: session.mcAnswers,
    tfAnswers: session.tfAnswers,
    topicBreakdown
  };
}
