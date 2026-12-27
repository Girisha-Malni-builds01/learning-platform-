import { Difficulty } from "@/data/study-plans";
import { TestCase, ProblemParam } from "@/data/problems";

export type SketchType =
  | "so3-rodrigues"
  | "differential-drive"
  | "pinhole-stereo"
  | "ekf-covariance"
  | "omni-drive"
  | "warehouse-rfid"
  | "ackermann-se2"
  | "lidar-ray-plane";

export interface SketchCallout {
  id: string;
  symbol: string;
  label: string;
  unit?: string;
  description: string;
}

export interface TechnicalSketchSpec {
  type: SketchType;
  title: string;
  caption: string;
  callouts: SketchCallout[];
}

export type SimulationMode =
  | "gaussian-ellipse"
  | "warehouse-gaussian"
  | "omni-wheels"
  | "rfid-likelihood"
  | "mcl-particles"
  | "ddr-kinematics"
  | "lidar-likelihood"
  | "stereo-depth"
  | "lidar-corridor"
  | "se2-poseslam"
  | "quintic-lane"
  | "rrt-tree";

export interface SimulationSlider {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface ConceptSimulationSpec {
  mode: SimulationMode;
  title: string;
  description: string;
  sliders: SimulationSlider[];
}

export interface CodingLabSpec {
  functionName: string;
  starterCode: string;
  params: ProblemParam[];
  testCases: TestCase[];
  tolerance?: number;
}

export interface ArchStageConfig {
  id: string;
  label: string;
  allowedRatesHz: number[];
  defaultRateHz: number;
  computeMs: number;
}

export interface ArchitectureBuilderSpec {
  title: string;
  prompt: string;
  maxLatencyMs: number;
  minControlRateHz: number;
  stages: ArchStageConfig[];
}

export interface QuizQuestion {
  id: string;
  kind: "numerical" | "mcq";
  prompt: string;
  formula?: string;
  expectedValue?: number;
  unit?: string;
  tolerancePercent?: number; // default 1%
  options?: { id: string; label: string }[];
  correctOptionId?: string;
  explanation: string;
}

export interface NumericalQuizSpec {
  title: string;
  questions: QuizQuestion[];
}

export interface LessonModule {
  slug: string;
  title: string;
  moduleCode: string;
  track: string;
  difficulty: Difficulty;
  summary: string;
  equations?: { label: string; tex: string }[];
  nextLessonSlug?: string;
  sketch: TechnicalSketchSpec;
  simulation: ConceptSimulationSpec;
  codingLab: CodingLabSpec;
  architecture: ArchitectureBuilderSpec;
  quiz: NumericalQuizSpec;
}
