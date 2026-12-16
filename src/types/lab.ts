export type SubjectId =
  | 'electronic-circuits'
  | 'mcu-8051'
  | 'iot-sensors'
  | 'verilog-hdl';

export type SimulatorToolId =
  | 'circuits'
  | 'cro'
  | 'mcu8051'
  | 'iot'
  | 'verilog';

export interface SubjectMeta {
  id: SubjectId;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  experimentCount: number;
  simulatorTool: SimulatorToolId;
  syllabusNote: string;
  categories: string[];
}

export interface ApparatusItem {
  item: string;
  spec: string;
  qty: number | string;
}

export interface TutorialStep {
  from: string;
  to: string;
  text: string;
}

export interface VivaItem {
  q: string;
  a: string;
}

export interface ExperimentSummary {
  uid: string; // e.g., "electronic-circuits:1"
  subjectId: SubjectId;
  subjectSlug: string;
  subjectName: string;
  id: number;
  section: string;
  shortTitle: string;
  aim: string;
  theory: string;
  keywords: string[];
  hasInteractiveSim: boolean;
  simulatorTool: SimulatorToolId;
}
