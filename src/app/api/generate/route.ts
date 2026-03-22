import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { metricName, businessQuestion, expectedDirection, dataSources, calculationLogic } = await req.json();
    if (!metricName?.trim() || !businessQuestion?.trim()) {
      return NextResponse.json({ error: "Metric name and business question are required." }, { status: 400 });
    }
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: `You are a data strategist and metric methodology expert specializing in business intelligence, analytics engineering, and KPI definition standards. Generate rigorous, implementation-ready metric specification sheets.` },
        {
          role: "user",
          content: `Generate a comprehensive metric definition specification for:

**Metric Name:** ${metricName}
**Business Question It Answers:** ${businessQuestion}
**Expected Direction:** ${expectedDirection || "Higher is better"}
**Data Sources Available:** ${dataSources || "CRM, product analytics, billing system"}
**Rough Calculation Logic:** ${calculationLogic || "Not specified"}

Generate a complete metric specification sheet including:

## Formal Metric Definition
One-sentence formal definition of ${metricName}.

## Business Context
- Why this metric matters
- Which teams/departments care about it
- How it connects to business strategy
- What decisions this metric informs

## Calculation Specification
### Formula
Present the metric formula clearly:
\`Metric = [Numerator] / [Denominator] × [Multiplier]\`

### SQL Pseudocode
Provide PostgreSQL/BigQuery style SQL:
\`\`\`sql
SELECT
  [dimension],
  [numerator_expression] AS numerator,
  [denominator_expression] AS denominator,
  [numerator_expression] / [denominator_expression] AS metric_value
FROM [table]
WHERE [filters]
GROUP BY [dimension]
ORDER BY metric_value DESC
\`\`\`

### Dimensionality
What dimensions can this metric be sliced by? (e.g., time, geography, segment, product, channel)

### Grain / Aggregation Level
At what level is this metric computed? (event-level, user-level, daily aggregate, etc.)

## Ownership & Operations
- **Metric Owner:** [Role/Team]
- **Update Frequency:** [Real-time / Daily / Weekly / Monthly]
- **Last Refreshed:** [Typical timing]
- **SLA for Updates:** [Acceptable lag]

## Validation Rules
- Data quality checks to ensure accuracy
- Known edge cases or data gaps
- Sanity check thresholds

## Known Limitations
- What this metric does NOT capture
- Alternative definitions used elsewhere
- Confounding factors

## Success Thresholds
- Good / Acceptable / Warning ranges
- Industry benchmarks (if available)

Format everything clearly with ### headers and code blocks.`,
        },
      ],
      max_tokens: 1400,
      temperature: 0.7,
    });
    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Generation failed." }, { status: 500 });
  }
}
