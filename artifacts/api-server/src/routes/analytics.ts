import { Router, type IRouter } from "express";
import multer from "multer";
import Papa from "papaparse";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

type ColumnType = "date" | "numeric" | "category" | "text";

interface CsvColumn {
  name: string;
  type: ColumnType;
  sample: unknown[];
}

interface ColumnMetric {
  total: number;
  average: number;
  max: number;
  min: number;
  growthRate?: number | null;
}

interface DataMetrics {
  total?: number | null;
  average?: number | null;
  max?: number | null;
  min?: number | null;
  growthRate?: number | null;
  cagr?: number | null;
  primaryColumn?: string | null;
  columnMetrics: Record<string, ColumnMetric>;
}

function detectColumnType(values: string[]): ColumnType {
  const nonEmpty = values.filter((v) => v !== null && v !== undefined && v.toString().trim() !== "");
  if (nonEmpty.length === 0) return "text";

  const datePatterns = [
    /^\d{4}-\d{2}-\d{2}$/,
    /^\d{2}\/\d{2}\/\d{4}$/,
    /^\d{4}\/\d{2}\/\d{2}$/,
    /^\d{4}-\d{2}$/,
    /^\d{4}$/,
    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}$/i,
    /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/,
  ];

  const sample = nonEmpty.slice(0, 20);
  const dateMatches = sample.filter((v) => datePatterns.some((p) => p.test(v.toString().trim())));
  if (dateMatches.length > sample.length * 0.7) return "date";

  const numericCount = sample.filter((v) => {
    const cleaned = v.toString().replace(/[$,%]/g, "").trim();
    return !isNaN(parseFloat(cleaned)) && isFinite(Number(cleaned));
  }).length;
  if (numericCount > sample.length * 0.7) return "numeric";

  const uniqueValues = new Set(nonEmpty).size;
  if (uniqueValues <= Math.min(20, nonEmpty.length * 0.3)) return "category";

  return "text";
}

function parseNumeric(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const cleaned = val.toString().replace(/[$,%\s]/g, "");
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

function computeMetrics(data: Record<string, unknown>[], numericColumns: string[]): DataMetrics {
  const columnMetrics: Record<string, ColumnMetric> = {};

  for (const col of numericColumns) {
    const values = data.map((row) => parseNumeric(row[col])).filter((v): v is number => v !== null);
    if (values.length === 0) continue;
    const total = values.reduce((a, b) => a + b, 0);
    const average = total / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);
    let growthRate: number | null = null;
    if (values.length >= 2 && values[0] !== 0) {
      growthRate = ((values[values.length - 1] - values[0]) / Math.abs(values[0])) * 100;
    }
    columnMetrics[col] = { total, average, max, min, growthRate };
  }

  const primaryCol = numericColumns[0];
  const primaryMetric = primaryCol ? columnMetrics[primaryCol] : undefined;

  let cagr: number | null = null;
  if (primaryMetric && data.length >= 2 && primaryMetric.min > 0) {
    const years = Math.max(data.length / 12, 1);
    const firstVal = parseNumeric(data[0][primaryCol]);
    const lastVal = parseNumeric(data[data.length - 1][primaryCol]);
    if (firstVal && lastVal && firstVal > 0) {
      cagr = (Math.pow(lastVal / firstVal, 1 / years) - 1) * 100;
    }
  }

  return {
    total: primaryMetric?.total ?? null,
    average: primaryMetric?.average ?? null,
    max: primaryMetric?.max ?? null,
    min: primaryMetric?.min ?? null,
    growthRate: primaryMetric?.growthRate ?? null,
    cagr,
    primaryColumn: primaryCol ?? null,
    columnMetrics,
  };
}

router.post("/upload", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No file uploaded" });
      return;
    }

    const csvContent = req.file.buffer.toString("utf-8");
    const datasetName = (req.body.datasetName as string) || req.file.originalname.replace(".csv", "");

    const parseResult = Papa.parse<Record<string, string>>(csvContent, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
    });

    const rawData = parseResult.data;
    if (!rawData || rawData.length === 0) {
      res.status(400).json({ error: "CSV file is empty or invalid" });
      return;
    }

    const columnNames = Object.keys(rawData[0]);
    const columns: CsvColumn[] = columnNames.map((name) => {
      const values = rawData.map((row) => row[name]);
      const type = detectColumnType(values);
      const sample = values.slice(0, 5);
      return { name, type, sample };
    });

    const numericColumns = columns.filter((c) => c.type === "numeric").map((c) => c.name);
    const dateColumns = columns.filter((c) => c.type === "date").map((c) => c.name);
    const categoryColumns = columns.filter((c) => c.type === "category").map((c) => c.name);

    const metrics = computeMetrics(rawData as unknown as Record<string, unknown>[], numericColumns);

    const sessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

    res.json({
      sessionId,
      datasetName,
      rows: rawData.length,
      columns,
      data: rawData,
      metrics,
      hasDateColumn: dateColumns.length > 0,
      hasCategoryColumn: categoryColumns.length > 0,
      dateColumn: dateColumns[0] ?? null,
      numericColumns,
      categoryColumns,
    });
  } catch (err) {
    req.log.error({ err }, "CSV upload failed");
    res.status(500).json({ error: "Failed to process CSV file" });
  }
});

router.post("/insights", async (req, res) => {
  try {
    if (!openai) {
      res.status(503).json({ error: "AI insights not available: OpenAI integration not configured" });
      return;
    }

    const { datasetName, metrics, columns, rows, sampleData } = req.body;

    const numericCols = columns.filter((c: CsvColumn) => c.type === "numeric").map((c: CsvColumn) => c.name);
    const metricsSummary = numericCols.slice(0, 5).map((col: string) => {
      const m = metrics.columnMetrics?.[col];
      if (!m) return "";
      return `${col}: total=${m.total?.toFixed(2)}, avg=${m.average?.toFixed(2)}, max=${m.max?.toFixed(2)}, min=${m.min?.toFixed(2)}, growth=${m.growthRate?.toFixed(2) ?? "N/A"}%`;
    }).filter(Boolean).join("\n");

    const sampleStr = sampleData.slice(0, 3).map((row: Record<string, unknown>) =>
      Object.entries(row).slice(0, 6).map(([k, v]) => `${k}=${v}`).join(", ")
    ).join("\n");

    const prompt = `You are a financial data analyst. Analyze the following dataset and provide concise, data-driven insights.

Dataset: "${datasetName}"
Rows: ${rows}
Columns: ${columns.map((c: CsvColumn) => `${c.name} (${c.type})`).join(", ")}

Key Metrics:
${metricsSummary}

Sample Data:
${sampleStr}

Provide a JSON response with exactly these fields:
- keyInsights: array of 3-5 short, specific insight strings
- trends: array of 2-4 trend observation strings
- pros: array of 3 strengths/positive observations
- cons: array of 3 risks/concerns/negatives
- summary: one paragraph executive summary (2-3 sentences)

Be specific, use actual numbers from the data. Do not be generic. Response must be valid JSON only.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 8192,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    const parsed = JSON.parse(content);
    res.json({
      keyInsights: parsed.keyInsights ?? [],
      trends: parsed.trends ?? [],
      pros: parsed.pros ?? [],
      cons: parsed.cons ?? [],
      summary: parsed.summary ?? "",
    });
  } catch (err) {
    req.log.error({ err }, "Insights generation failed");
    res.status(500).json({ error: "Failed to generate insights" });
  }
});

router.post("/pdf", async (req, res) => {
  res.json({ success: true, message: "PDF generation handled client-side" });
});

export default router;
