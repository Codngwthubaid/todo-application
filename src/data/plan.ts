import type { Allocation, PlanDay, Priority, ReadinessRow, Round } from "../types";

export const INTERVIEW_META = {
  role: "Data & BI Consultant",
  company: "IRT Digital Analytics Solutions",
  group: "The Icon Group",
  location: "Noida",
  originalDates: "16–17 October 2026",
  note: "The dates in the invitation have already passed. Confirm the updated interview date with HR before planning around a countdown.",
} as const;

export const ROUNDS: Round[] = [
  {
    id: "r1",
    label: "Round 1",
    title: "MCQ Test",
    description: "A broad screening round across SQL, Power BI/DAX, data engineering, Python, Azure, AI, aptitude and verbal ability.",
    focus: ["SQL", "Power BI & DAX", "Data engineering", "Python", "Aptitude", "Verbal"],
  },
  {
    id: "r2",
    label: "Round 2",
    title: "HR Communication",
    description: "Communication, confidence, background, career objectives and suitability for a client-facing consulting role.",
    focus: ["Your story", "Career switch", "Behavioural", "Employment details"],
  },
  {
    id: "r3",
    label: "Round 3",
    title: "Technical Interview",
    description: "The key elimination round: live SQL, DAX, Power BI scenarios, data modelling, ADF, Spark, dbt/Airflow and projects.",
    focus: ["Practical SQL", "DAX drills", "Scenarios", "Projects", "Architecture"],
  },
  {
    id: "r4",
    label: "Round 4",
    title: "Final / Managerial",
    description: "Business understanding, ownership, consulting judgement, decision-making and overall suitability.",
    focus: ["Consulting", "KPIs", "Trade-offs", "Ownership", "Client handling"],
  },
];

export const PLAN_DAYS: PlanDay[] = [
  {
    id: "day-1",
    day: 1,
    title: "SQL fundamentals",
    description: "Joins, subqueries, CTEs, aggregation, NULL handling and indexes.",
    sections: ["sql-mcq"],
    duration: "3–4 hrs",
  },
  {
    id: "day-2",
    day: 2,
    title: "Advanced SQL",
    description: "Window functions, ranking, rolling averages, MoM growth and 15 practical SQL problems.",
    sections: ["sql-mcq", "sql-practical", "sql-scenarios"],
    duration: "4 hrs",
  },
  {
    id: "day-3",
    day: 3,
    title: "Power BI fundamentals",
    description: "Power Query, relationships, Star Schema, Import Mode, DirectQuery, RLS and refresh.",
    sections: ["powerbi-mcq", "pbi-scenarios"],
    duration: "4 hrs",
  },
  {
    id: "day-4",
    day: 4,
    title: "Advanced DAX",
    description: "CALCULATE, SUMX, FILTER, ALL, row context, filter context and time intelligence.",
    sections: ["powerbi-mcq", "dax-practical"],
    duration: "4 hrs",
  },
  {
    id: "day-5",
    day: 5,
    title: "Data engineering",
    description: "ADF, Databricks, PySpark, SCD, CDC, incremental loading and data warehousing.",
    sections: ["data-engineering", "data-modelling", "adf", "databricks-pyspark", "dbt-airflow"],
    duration: "4–5 hrs",
  },
  {
    id: "day-6",
    day: 6,
    title: "Practical project",
    description: "Build a Power BI dashboard using Gold-layer data. Revise project architecture, Qlik and Fabric.",
    sections: ["projects", "qlik-fabric", "pbi-scenarios"],
    duration: "4 hrs",
  },
  {
    id: "day-7",
    day: 7,
    title: "Mock interview",
    description: "SQL MCQs, aptitude, verbal ability, HR questions and managerial scenarios.",
    sections: ["aptitude", "verbal", "hr", "managerial", "projects"],
    duration: "3 hrs",
  },
];

export const ALLOCATIONS: Allocation[] = [
  {
    label: "Power BI & DAX",
    percent: 30,
    tone: "lime",
    note: "Your biggest gap and the biggest share of the role. Highest priority.",
  },
  {
    label: "SQL",
    percent: 25,
    tone: "violet",
    note: "Fundamentals plus the 25 practical problems and scenario answers.",
  },
  {
    label: "Data modelling & ETL/ELT",
    percent: 15,
    tone: "blue",
    note: "Star schemas, grain, SCDs and the Medallion architecture story.",
  },
  {
    label: "Azure, Databricks & PySpark",
    percent: 10,
    tone: "amber",
    note: "Lean on your existing project experience; polish the explanations.",
  },
  {
    label: "Project explanations",
    percent: 10,
    tone: "rose",
    note: "Rehearse NYC Taxi and RideShare end to end, including failures.",
  },
  {
    label: "Aptitude & verbal",
    percent: 5,
    tone: "teal",
    note: "Timed practice only — enough to stay sharp for the MCQ round.",
  },
  {
    label: "HR, Qlik, Fabric & AI fundamentals",
    percent: 5,
    tone: "slate",
    note: "Breadth over depth. Know the vocabulary and your own answers.",
  },
];

export const READINESS: ReadinessRow[] = [
  { skill: "SQL", status: "Strong" },
  { skill: "Azure Data Factory", status: "Strong" },
  { skill: "Databricks & PySpark", status: "Strong" },
  { skill: "ETL/ELT concepts", status: "Strong" },
  { skill: "Data modelling", status: "Needs revision" },
  { skill: "Power BI", status: "Needs preparation" },
  { skill: "Advanced DAX", status: "High priority" },
  { skill: "Qlik", status: "Not established" },
  { skill: "Microsoft Fabric", status: "Not established" },
  { skill: "Client-facing consulting", status: "Not assessed" },
];

export const PRIORITY_META: Record<Priority, { label: string; short: string }> = {
  critical: { label: "Very high priority", short: "Very high" },
  high: { label: "High priority", short: "High" },
  medium: { label: "Keep warm", short: "Medium" },
};

/** Pinned administrative item, surfaced on the overview. */
export const CONFIRM_DATE_TASK = {
  id: "admin-confirm-date",
  title: "Confirm the updated interview date with HR",
  description: `The invitation said ${INTERVIEW_META.originalDates}. Don't let a stale countdown drive your plan.`,
};

/** Advice pulled from the preparation brief. */
export const KEY_ADVICE = [
  {
    title: "Power BI and DAX come first",
    body: "This is a Data & BI Consultant role, not exclusively a Data Engineer role. Power BI and DAX should be your highest preparation priorities alongside SQL.",
  },
  {
    title: "Extend the project you already have",
    body: "Don't start another data engineering project. Connect your Databricks Gold layer to Power BI, build a semantic model, write 15–20 DAX measures and ship one interactive dashboard.",
  },
  {
    title: "Rehearse the failures, not just the happy path",
    body: "Interviewers probe partial failures, idempotency, schema drift, permission errors and revenue mismatches. Have a concrete story for each.",
  },
];
