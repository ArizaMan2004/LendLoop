import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

interface WorkflowNode {
  name: string;
  type: string;
  parameters: Record<string, unknown>;
  retryOnFail?: boolean;
  maxTries?: number;
}

interface Workflow {
  name: string;
  nodes: WorkflowNode[];
  connections: Record<
    string,
    { main: Array<Array<{ node: string; type: string; index: number }>> }
  >;
  settings?: Record<string, unknown>;
}

const workflowDir = join(process.cwd(), "n8n", "workflows");

function loadWorkflows(): Array<{ file: string; workflow: Workflow }> {
  return readdirSync(workflowDir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({
      file,
      workflow: JSON.parse(
        readFileSync(join(workflowDir, file), "utf8"),
      ) as Workflow,
    }));
}

const loaded = loadWorkflows();

function nodesOfType(workflow: Workflow, type: string): WorkflowNode[] {
  return workflow.nodes.filter((node) => node.type === type);
}

describe("n8n workflow contracts", () => {
  it("ships parseable workflows with unique node names", () => {
    expect(loaded.length).toBeGreaterThanOrEqual(3);
    for (const { workflow } of loaded) {
      expect(workflow.name).toBeTruthy();
      const names = workflow.nodes.map((node) => node.name);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it("only references existing nodes in connections", () => {
    for (const { file, workflow } of loaded) {
      const names = new Set(workflow.nodes.map((node) => node.name));
      for (const [source, outputs] of Object.entries(workflow.connections)) {
        expect(names.has(source), `${file}: missing source ${source}`).toBe(true);
        for (const branch of outputs.main) {
          for (const target of branch) {
            expect(
              names.has(target.node),
              `${file}: missing target ${target.node}`,
            ).toBe(true);
          }
        }
      }
    }
  });

  it("reads configuration from $env instead of the blocked process global", () => {
    for (const { file, workflow } of loaded) {
      const serialized = JSON.stringify(workflow);
      expect(serialized, `${file}: Code nodes must use $env`).not.toMatch(
        /process\.env/,
      );
    }
  });

  it("contains no hardcoded secrets or deployment URLs", () => {
    for (const { file, workflow } of loaded) {
      const serialized = JSON.stringify(workflow);
      expect(serialized, `${file}: hardcoded URL`).not.toMatch(
        /https?:\/\/(?!\$\{|your-|example\.)/,
      );
      expect(serialized, `${file}: secret-like value`).not.toMatch(
        /sk_(test|live)_[A-Za-z0-9]/,
      );
    }
  });

  it("retries every outbound HTTP request", () => {
    for (const { file, workflow } of loaded) {
      for (const node of nodesOfType(workflow, "n8n-nodes-base.httpRequest")) {
        expect(node.retryOnFail, `${file}: ${node.name} must retry`).toBe(true);
        expect(node.maxTries ?? 0, `${file}: ${node.name} maxTries`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("sends the overdue write-back as a raw body that can be signed", () => {
    const overdue = loaded.find(({ file }) => file.startsWith("02-"));
    expect(overdue).toBeDefined();
    const nodes = overdue!.workflow.nodes;
    const writeBack = nodes.find(
      (node) => node.name === "Write Reminder Status to Convex",
    );
    expect(writeBack).toBeDefined();
    // `specifyBody: "raw"` is not a valid HTTP Request v4.2 option and
    // silently sends an empty body, which breaks the HMAC signature.
    expect(writeBack!.parameters.specifyBody).toBeUndefined();
    expect(writeBack!.parameters.contentType).toBe("raw");
    expect(writeBack!.parameters.rawContentType).toBe("application/json");
    expect(writeBack!.parameters.body).toContain("rawBody");
  });

  it("verifies the webhook HMAC and answers with 401 on failure", () => {
    const notifications = loaded.find(({ file }) => file.startsWith("01-"));
    expect(notifications).toBeDefined();
    const nodes = notifications!.workflow.nodes;
    const webhook = nodesOfType(notifications!.workflow, "n8n-nodes-base.webhook");
    expect(webhook).toHaveLength(1);
    expect(webhook[0].parameters.path).toBe("lendloop-loan-events");
    expect(webhook[0].parameters.responseMode).toBe("responseNode");

    const verify = nodes.find(
      (node) => node.name === "Verify HMAC Signature & Format",
    );
    expect(String(verify?.parameters.jsCode)).toContain("timingSafeEqual");
    expect(String(verify?.parameters.jsCode)).toContain("5 * 60 * 1000");

    const unauthorized = nodes.find(
      (node) => node.name === "Respond 401 Unauthorized",
    );
    expect(unauthorized?.parameters.options).toMatchObject({
      responseCode: 401,
    });
    expect(unauthorized?.parameters.responseBody).toContain("$json.reason");
  });
});
