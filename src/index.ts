#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import fetch from "node-fetch";
import FormData from "form-data";
import { readFile } from "fs/promises";

// Concert API configuration
interface ConcertConfig {
  host: string;
  port: number;
  instanceId: string;
  apiKey: string;
  authType: string;
}

// Get configuration from environment variables
function getConcertConfig(): ConcertConfig {
  const host = process.env.CONCERT_HOST;
  const port = parseInt(process.env.CONCERT_PORT || "443");
  const instanceId = process.env.CONCERT_INSTANCE_ID;
  const apiKey = process.env.CONCERT_API_KEY;
  const authType = process.env.CONCERT_AUTH_TYPE || "C_API_KEY";

  if (!host || !instanceId || !apiKey) {
    throw new Error(
      "Missing required environment variables: CONCERT_HOST, CONCERT_INSTANCE_ID, CONCERT_API_KEY"
    );
  }

  return { host, port, instanceId, apiKey, authType };
}

// Upload file to Concert API
async function uploadToConcert(
  config: ConcertConfig,
  dataType: string,
  filePath: string,
  metadata?: Record<string, any>
): Promise<any> {
  const url = `https://${config.host}:${config.port}/ingestion/api/v1/upload_files`;

  // Read file content
  const fileContent = await readFile(filePath);
  const fileName = filePath.split("/").pop() || "file";

  // Create form data
  const formData = new FormData();
  formData.append("data_type", dataType);
  formData.append("filename", fileContent, fileName);

  if (metadata) {
    formData.append("metadata", JSON.stringify(metadata));
  }

  // Make request
  const response = await fetch(url, {
    method: "POST",
    headers: {
      accept: "application/json",
      InstanceID: config.instanceId,
      Authorization: `${config.authType} ${config.apiKey}`,
      ...formData.getHeaders(),
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Concert API error (${response.status}): ${errorText}`
    );
  }

  return await response.json();
}

// Define MCP tools
const tools: Tool[] = [
  {
    name: "upload_application_sbom",
    description:
      "Upload an Application SBOM (ConcertDef SBOM) to IBM Concert. The SBOM should be in JSON format.",
    inputSchema: {
      type: "object",
      properties: {
        file_path: {
          type: "string",
          description: "Path to the Application SBOM JSON file",
        },
      },
      required: ["file_path"],
    },
  },
  {
    name: "upload_image_scan",
    description:
      "Upload a vulnerability scan report for a container image to IBM Concert. Supports scans from Grype, Trivy, and other scanners.",
    inputSchema: {
      type: "object",
      properties: {
        file_path: {
          type: "string",
          description: "Path to the image scan JSON file",
        },
        scanner_name: {
          type: "string",
          description: "Name of the scanner tool (e.g., 'grype', 'trivy')",
        },
      },
      required: ["file_path", "scanner_name"],
    },
  },
  {
    name: "upload_code_scan",
    description:
      "Upload a vulnerability scan report for source code to IBM Concert. Supports scans from various code scanning tools.",
    inputSchema: {
      type: "object",
      properties: {
        file_path: {
          type: "string",
          description: "Path to the code scan JSON file",
        },
        scanner_name: {
          type: "string",
          description: "Name of the scanner tool",
        },
        repo_url: {
          type: "string",
          description: "URL of the repository",
        },
        repo_name: {
          type: "string",
          description: "Name of the repository",
        },
      },
      required: ["file_path", "scanner_name", "repo_url", "repo_name"],
    },
  },
  {
    name: "upload_vm_scan",
    description:
      "Upload a vulnerability scan report for a runtime or virtual machine to IBM Concert.",
    inputSchema: {
      type: "object",
      properties: {
        file_path: {
          type: "string",
          description: "Path to the VM scan CSV file",
        },
        scanner_name: {
          type: "string",
          description: "Name of the scanner tool",
        },
      },
      required: ["file_path", "scanner_name"],
    },
  },
  {
    name: "upload_dast_scan",
    description:
      "Upload a DAST (Dynamic Application Security Testing) vulnerability scan report to IBM Concert.",
    inputSchema: {
      type: "object",
      properties: {
        file_path: {
          type: "string",
          description: "Path to the DAST scan CSV file",
        },
        env_name: {
          type: "string",
          description: "Environment name (e.g., 'prod', 'dev', 'staging')",
        },
        access_point_name: {
          type: "string",
          description: "Name of the access point",
        },
        access_point_url: {
          type: "string",
          description: "URL of the access point",
        },
      },
      required: ["file_path", "env_name", "access_point_name", "access_point_url"],
    },
  },
  {
    name: "upload_sast_scan",
    description:
      "Upload a SAST (Static Application Security Testing) vulnerability scan report to IBM Concert.",
    inputSchema: {
      type: "object",
      properties: {
        file_path: {
          type: "string",
          description: "Path to the SAST scan CSV file",
        },
        env_name: {
          type: "string",
          description: "Environment name (e.g., 'prod', 'dev', 'staging')",
        },
        repo_url: {
          type: "string",
          description: "URL of the repository",
        },
        repo_name: {
          type: "string",
          description: "Name of the repository",
        },
      },
      required: ["file_path", "env_name", "repo_url", "repo_name"],
    },
  },
];

// Create and configure the server
const server = new Server(
  {
    name: "concert-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    const config = getConcertConfig();

    switch (name) {
      case "upload_application_sbom": {
        const { file_path } = args as { file_path: string };
        const result = await uploadToConcert(config, "application_sbom", file_path);
        return {
          content: [
            {
              type: "text",
              text: `Successfully uploaded Application SBOM from ${file_path}\nResponse: ${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      }

      case "upload_image_scan": {
        const { file_path, scanner_name } = args as {
          file_path: string;
          scanner_name: string;
        };
        const result = await uploadToConcert(
          config,
          "image_scan",
          file_path,
          { scanner_name }
        );
        return {
          content: [
            {
              type: "text",
              text: `Successfully uploaded Image Scan from ${file_path} (scanner: ${scanner_name})\nResponse: ${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      }

      case "upload_code_scan": {
        const { file_path, scanner_name, repo_url, repo_name } = args as {
          file_path: string;
          scanner_name: string;
          repo_url: string;
          repo_name: string;
        };
        const result = await uploadToConcert(
          config,
          "code_scan",
          file_path,
          { scanner_name, repo_url, repo_name }
        );
        return {
          content: [
            {
              type: "text",
              text: `Successfully uploaded Code Scan from ${file_path} (scanner: ${scanner_name}, repo: ${repo_name})\nResponse: ${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      }

      case "upload_vm_scan": {
        const { file_path, scanner_name } = args as {
          file_path: string;
          scanner_name: string;
        };
        const result = await uploadToConcert(
          config,
          "vm_scan",
          file_path,
          { scanner_name }
        );
        return {
          content: [
            {
              type: "text",
              text: `Successfully uploaded VM Scan from ${file_path} (scanner: ${scanner_name})\nResponse: ${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      }

      case "upload_dast_scan": {
        const { file_path, env_name, access_point_name, access_point_url } = args as {
          file_path: string;
          env_name: string;
          access_point_name: string;
          access_point_url: string;
        };
        const result = await uploadToConcert(
          config,
          "dynamic_scan",
          file_path,
          { env_name, access_point_name, access_point_url }
        );
        return {
          content: [
            {
              type: "text",
              text: `Successfully uploaded DAST Scan from ${file_path} (env: ${env_name})\nResponse: ${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      }

      case "upload_sast_scan": {
        const { file_path, env_name, repo_url, repo_name } = args as {
          file_path: string;
          env_name: string;
          repo_url: string;
          repo_name: string;
        };
        const result = await uploadToConcert(
          config,
          "static_code_scan",
          file_path,
          { env_name, repo_url, repo_name }
        );
        return {
          content: [
            {
              type: "text",
              text: `Successfully uploaded SAST Scan from ${file_path} (env: ${env_name}, repo: ${repo_name})\nResponse: ${JSON.stringify(result, null, 2)}`,
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Concert MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});

// Made with Bob
