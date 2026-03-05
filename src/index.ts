#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  TextContent,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { chromium, firefox, webkit } from "playwright";

interface PlaywrightSession {
  browser: any;
  page: any;
  context: any;
}

const sessions = new Map<string, PlaywrightSession>();
let sessionCounter = 0;

const tools: Tool[] = [
  {
    name: "launch_browser",
    description: "Launch a web browser instance",
    inputSchema: {
      type: "object" as const,
      properties: {
        browserType: {
          type: "string",
          enum: ["chromium", "firefox", "webkit"],
          description: "Type of browser to launch",
        },
        headless: {
          type: "boolean",
          description: "Run browser in headless mode",
        },
      },
      required: ["browserType"],
    },
  },
  {
    name: "navigate_to",
    description: "Navigate to a URL",
    inputSchema: {
      type: "object" as const,
      properties: {
        sessionId: {
          type: "string",
          description: "Session ID returned from launch_browser",
        },
        url: {
          type: "string",
          description: "URL to navigate to",
        },
      },
      required: ["sessionId", "url"],
    },
  },
  {
    name: "get_page_title",
    description: "Get the current page title",
    inputSchema: {
      type: "object" as const,
      properties: {
        sessionId: {
          type: "string",
          description: "Session ID",
        },
      },
      required: ["sessionId"],
    },
  },
  {
    name: "click_element",
    description: "Click an element on the page",
    inputSchema: {
      type: "object" as const,
      properties: {
        sessionId: {
          type: "string",
          description: "Session ID",
        },
        selector: {
          type: "string",
          description: "CSS selector or XPath of element to click",
        },
      },
      required: ["sessionId", "selector"],
    },
  },
  {
    name: "fill_input",
    description: "Fill an input field",
    inputSchema: {
      type: "object" as const,
      properties: {
        sessionId: {
          type: "string",
          description: "Session ID",
        },
        selector: {
          type: "string",
          description: "CSS selector or XPath of input element",
        },
        text: {
          type: "string",
          description: "Text to fill in the input",
        },
      },
      required: ["sessionId", "selector", "text"],
    },
  },
  {
    name: "get_text",
    description: "Get text content of an element",
    inputSchema: {
      type: "object" as const,
      properties: {
        sessionId: {
          type: "string",
          description: "Session ID",
        },
        selector: {
          type: "string",
          description: "CSS selector or XPath of element",
        },
      },
      required: ["sessionId", "selector"],
    },
  },
  {
    name: "close_session",
    description: "Close a browser session",
    inputSchema: {
      type: "object" as const,
      properties: {
        sessionId: {
          type: "string",
          description: "Session ID to close",
        },
      },
      required: ["sessionId"],
    },
  },
  {
    name: "wait_for_element",
    description: "Wait for an element to appear on the page",
    inputSchema: {
      type: "object" as const,
      properties: {
        sessionId: {
          type: "string",
          description: "Session ID",
        },
        selector: {
          type: "string",
          description: "CSS selector or XPath of element",
        },
        timeout: {
          type: "number",
          description: "Timeout in milliseconds (default: 30000)",
        },
      },
      required: ["sessionId", "selector"],
    },
  },
];

async function launchBrowser(
  browserType: string,
  headless: boolean = true
): Promise<string> {
  const playwright: any = { chromium, firefox, webkit };
  const browser = await playwright[browserType].launch({ headless });
  const context = await browser.newContext();
  const page = await context.newPage();

  const sessionId = `session-${sessionCounter++}`;
  sessions.set(sessionId, { browser, page, context });

  return sessionId;
}

async function navigateTo(sessionId: string, url: string): Promise<string> {
  const session = sessions.get(sessionId);
  if (!session) {
    throw new Error(`Session ${sessionId} not found`);
  }

  await session.page.goto(url);
  return `Navigated to ${url}`;
}

async function getPageTitle(sessionId: string): Promise<string> {
  const session = sessions.get(sessionId);
  if (!session) {
    throw new Error(`Session ${sessionId} not found`);
  }

  return await session.page.title();
}

async function clickElement(sessionId: string, selector: string): Promise<string> {
  const session = sessions.get(sessionId);
  if (!session) {
    throw new Error(`Session ${sessionId} not found`);
  }

  await session.page.click(selector);
  return `Clicked element: ${selector}`;
}

async function fillInput(
  sessionId: string,
  selector: string,
  text: string
): Promise<string> {
  const session = sessions.get(sessionId);
  if (!session) {
    throw new Error(`Session ${sessionId} not found`);
  }

  await session.page.fill(selector, text);
  return `Filled input: ${selector}`;
}

async function getText(sessionId: string, selector: string): Promise<string> {
  const session = sessions.get(sessionId);
  if (!session) {
    throw new Error(`Session ${sessionId} not found`);
  }

  const text = await session.page.textContent(selector);
  return text || "";
}

async function closeSession(sessionId: string): Promise<string> {
  const session = sessions.get(sessionId);
  if (!session) {
    throw new Error(`Session ${sessionId} not found`);
  }

  await session.browser.close();
  sessions.delete(sessionId);
  return `Session ${sessionId} closed`;
}

async function waitForElement(
  sessionId: string,
  selector: string,
  timeout: number = 30000
): Promise<string> {
  const session = sessions.get(sessionId);
  if (!session) {
    throw new Error(`Session ${sessionId} not found`);
  }

  await session.page.waitForSelector(selector, { timeout });
  return `Element ${selector} appeared`;
}

async function processToolCall(
  toolName: string,
  toolInput: Record<string, string | number | boolean>
): Promise<string> {
  switch (toolName) {
    case "launch_browser":
      return await launchBrowser(
        toolInput.browserType as string,
        (toolInput.headless as boolean) ?? true
      );
    case "navigate_to":
      return await navigateTo(
        toolInput.sessionId as string,
        toolInput.url as string
      );
    case "get_page_title":
      return await getPageTitle(toolInput.sessionId as string);
    case "click_element":
      return await clickElement(
        toolInput.sessionId as string,
        toolInput.selector as string
      );
    case "fill_input":
      return await fillInput(
        toolInput.sessionId as string,
        toolInput.selector as string,
        toolInput.text as string
      );
    case "get_text":
      return await getText(
        toolInput.sessionId as string,
        toolInput.selector as string
      );
    case "close_session":
      return await closeSession(toolInput.sessionId as string);
    case "wait_for_element":
      return await waitForElement(
        toolInput.sessionId as string,
        toolInput.selector as string,
        (toolInput.timeout as number) ?? 30000
      );
    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
}

async function main() {
  const server = new Server(
    {
      name: "playwright-mcp",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools,
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const toolName = request.params.name;
    const toolInput = request.params.arguments as Record<string, string | number | boolean>;

    try {
      const result = await processToolCall(toolName, toolInput);
      return {
        content: [
          {
            type: "text" as const,
            text: result,
          },
        ],
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return {
        content: [
          {
            type: "text" as const,
            text: `Error: ${errorMessage}`,
          },
        ],
        isError: true,
      };
    }
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Playwright MCP server started");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
