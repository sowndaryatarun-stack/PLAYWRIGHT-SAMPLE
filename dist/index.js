#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { chromium, firefox, webkit } from "playwright";
const sessions = new Map();
let sessionCounter = 0;
const tools = [
    {
        name: "launch_browser",
        description: "Launch a web browser instance",
        inputSchema: {
            type: "object",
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
            type: "object",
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
            type: "object",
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
            type: "object",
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
            type: "object",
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
            type: "object",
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
            type: "object",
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
            type: "object",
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
async function launchBrowser(browserType, headless = true) {
    const playwright = { chromium, firefox, webkit };
    const browser = await playwright[browserType].launch({ headless });
    const context = await browser.newContext();
    const page = await context.newPage();
    const sessionId = `session-${sessionCounter++}`;
    sessions.set(sessionId, { browser, page, context });
    return sessionId;
}
async function navigateTo(sessionId, url) {
    const session = sessions.get(sessionId);
    if (!session) {
        throw new Error(`Session ${sessionId} not found`);
    }
    await session.page.goto(url);
    return `Navigated to ${url}`;
}
async function getPageTitle(sessionId) {
    const session = sessions.get(sessionId);
    if (!session) {
        throw new Error(`Session ${sessionId} not found`);
    }
    return await session.page.title();
}
async function clickElement(sessionId, selector) {
    const session = sessions.get(sessionId);
    if (!session) {
        throw new Error(`Session ${sessionId} not found`);
    }
    await session.page.click(selector);
    return `Clicked element: ${selector}`;
}
async function fillInput(sessionId, selector, text) {
    const session = sessions.get(sessionId);
    if (!session) {
        throw new Error(`Session ${sessionId} not found`);
    }
    await session.page.fill(selector, text);
    return `Filled input: ${selector}`;
}
async function getText(sessionId, selector) {
    const session = sessions.get(sessionId);
    if (!session) {
        throw new Error(`Session ${sessionId} not found`);
    }
    const text = await session.page.textContent(selector);
    return text || "";
}
async function closeSession(sessionId) {
    const session = sessions.get(sessionId);
    if (!session) {
        throw new Error(`Session ${sessionId} not found`);
    }
    await session.browser.close();
    sessions.delete(sessionId);
    return `Session ${sessionId} closed`;
}
async function waitForElement(sessionId, selector, timeout = 30000) {
    const session = sessions.get(sessionId);
    if (!session) {
        throw new Error(`Session ${sessionId} not found`);
    }
    await session.page.waitForSelector(selector, { timeout });
    return `Element ${selector} appeared`;
}
async function processToolCall(toolName, toolInput) {
    switch (toolName) {
        case "launch_browser":
            return await launchBrowser(toolInput.browserType, toolInput.headless ?? true);
        case "navigate_to":
            return await navigateTo(toolInput.sessionId, toolInput.url);
        case "get_page_title":
            return await getPageTitle(toolInput.sessionId);
        case "click_element":
            return await clickElement(toolInput.sessionId, toolInput.selector);
        case "fill_input":
            return await fillInput(toolInput.sessionId, toolInput.selector, toolInput.text);
        case "get_text":
            return await getText(toolInput.sessionId, toolInput.selector);
        case "close_session":
            return await closeSession(toolInput.sessionId);
        case "wait_for_element":
            return await waitForElement(toolInput.sessionId, toolInput.selector, toolInput.timeout ?? 30000);
        default:
            throw new Error(`Unknown tool: ${toolName}`);
    }
}
async function main() {
    const server = new Server({
        name: "playwright-mcp",
        version: "1.0.0",
    }, {
        capabilities: {
            tools: {},
        },
    });
    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools,
    }));
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const toolName = request.params.name;
        const toolInput = request.params.arguments;
        try {
            const result = await processToolCall(toolName, toolInput);
            return {
                content: [
                    {
                        type: "text",
                        text: result,
                    },
                ],
            };
        }
        catch (error) {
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
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Playwright MCP server started");
}
main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map