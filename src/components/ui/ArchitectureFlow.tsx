import {
  ArrowRight,
  BarChart3,
  Box,
  Database,
  Layers,
  Network,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Fragment } from "react";

interface Stage {
  stage: string;
  title: string;
  detail: string;
  tone: string;
  icon: LucideIcon;
}

const STAGES: Stage[] = [
  {
    stage: "Sources",
    title: "SQL Server + files",
    detail: "Operational tables, CSV extracts and partner feeds.",
    tone: "slate",
    icon: Database,
  },
  {
    stage: "Ingest",
    title: "Azure Data Factory",
    detail: "Parameterised pipelines, watermark loads and a self-hosted IR.",
    tone: "lime",
    icon: Workflow,
  },
  {
    stage: "Bronze",
    title: "ADLS Gen2",
    detail: "Immutable raw data, partitioned by ingestion date.",
    tone: "amber",
    icon: Layers,
  },
  {
    stage: "Transform",
    title: "Databricks + PySpark",
    detail: "Cleanse, deduplicate and conform into Silver Delta tables.",
    tone: "violet",
    icon: Zap,
  },
  {
    stage: "Model",
    title: "Gold marts + dbt",
    detail: "Business aggregates, SCD2 snapshots and tested metrics.",
    tone: "blue",
    icon: Box,
  },
  {
    stage: "Serve",
    title: "Power BI",
    detail: "Semantic model, DAX measures, RLS and scheduled refresh.",
    tone: "teal",
    icon: BarChart3,
  },
];

export function ArchitectureFlow({ onOpenProjects }: { onOpenProjects: () => void }) {
  return (
    <section className="panel architecture-panel">
      <div className="panel-head">
        <div>
          <h3>
            <Network size={17} aria-hidden="true" /> The architecture you should be able to draw
          </h3>
          <p>An illustrative Azure and Power BI stack from your projects. Only claim what you actually built.</p>
        </div>
        <button type="button" className="link-button" onClick={onOpenProjects}>
          Project questions <ArrowRight size={14} />
        </button>
      </div>

      <div className="architecture-flow" aria-label="Illustrative project architecture">
        {STAGES.map((stage, index) => {
          const Icon = stage.icon;
          return (
            <Fragment key={stage.stage}>
              <article className="architecture-step">
                <div className="architecture-step-top">
                  <span className={`architecture-step-icon tone-${stage.tone}`}>
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <span className="architecture-step-index">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <span className="architecture-step-stage">{stage.stage}</span>
                <strong>{stage.title}</strong>
                <p>{stage.detail}</p>
              </article>
              {index < STAGES.length - 1 ? (
                <ArrowRight className="architecture-arrow" size={15} aria-hidden="true" />
              ) : null}
            </Fragment>
          );
        })}
      </div>

      <div className="architecture-meta">
        <span>
          <strong>Orchestration</strong> ADF triggers · Airflow
        </span>
        <span>
          <strong>Security</strong> Key Vault · Managed Identity
        </span>
        <span>
          <strong>Quality</strong> dbt tests · source-to-target reconciliation
        </span>
        <span>
          <strong>Governance</strong> Unity Catalog · lineage
        </span>
      </div>
      <p className="architecture-caveat">
        <Network size={13} aria-hidden="true" />
        Rehearse the path data takes, where it can fail, and how you would prove the numbers are right.
      </p>
    </section>
  );
}
