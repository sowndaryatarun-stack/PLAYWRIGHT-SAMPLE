# Playwright MCP Server

This workspace now includes a Model Context Protocol (MCP) server for Playwright, allowing remote control of web browsers through the MCP protocol.

## What is MCP?

Model Context Protocol (MCP) is a standardized protocol for LLMs and other AI systems to interact with external tools and services. This Playwright MCP server enables AI assistants to:
- Launch and manage browser instances
- Navigate to URLs
- Interact with web elements
- Extract page content
- Automate web interactions

## MCP Server Setup

### Installation

The MCP server has been set up with:
- **TypeScript** - For type-safe server implementation
- **@modelcontextprotocol/sdk** - Official MCP SDK
- **Playwright** - For browser automation

Dependencies are already installed via `npm install`.

### Building the Server

The server is built from TypeScript:

```bash
npm run build
```

This compiles TypeScript code from `src/` to `dist/` directory.

### Running the Server

Start the MCP server:

```bash
npm start
```

Or use development mode with ts-node:

```bash
npm run dev
```

## MCP Configuration

The server is configured in `.vscode/mcp.json`:

```json
{
  "servers": {
    "playwright-custom-mcp": {
      "command": "node",
      "args": ["dist/index.js"],
      "type": "stdio"
    },
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"],
      "type": "stdio"
    }
  }
}
```

Two Playwright MCP servers are available:
1. **playwright-custom-mcp** - Custom implementation in this project
2. **playwright** - Official Playwright MCP from npm

## Available Tools

The custom Playwright MCP server exposes the following tools:

### 1. launch_browser
Launch a web browser instance.

**Parameters:**
- `browserType` (string, required): "chromium", "firefox", or "webkit"
- `headless` (boolean, optional): Run in headless mode (default: true)

**Returns:** Session ID for the launched browser

**Example:**
```json
{
  "name": "launch_browser",
  "arguments": {
    "browserType": "chromium",
    "headless": false
  }
}
```

### 2. navigate_to
Navigate to a URL.

**Parameters:**
- `sessionId` (string, required): Session ID from launch_browser
- `url` (string, required): URL to navigate to

**Example:**
```json
{
  "name": "navigate_to",
  "arguments": {
    "sessionId": "session-0",
    "url": "https://example.com"
  }
}
```

### 3. get_page_title
Get the current page title.

**Parameters:**
- `sessionId` (string, required): Session ID

**Returns:** Page title

### 4. click_element
Click an element on the page.

**Parameters:**
- `sessionId` (string, required): Session ID
- `selector` (string, required): CSS selector or XPath

**Example:**
```json
{
  "name": "click_element",
  "arguments": {
    "sessionId": "session-0",
    "selector": "button.submit"
  }
}
```

### 5. fill_input
Fill an input field.

**Parameters:**
- `sessionId` (string, required): Session ID
- `selector` (string, required): CSS selector or XPath of input
- `text` (string, required): Text to enter

**Example:**
```json
{
  "name": "fill_input",
  "arguments": {
    "sessionId": "session-0",
    "selector": "input[name='email']",
    "text": "user@example.com"
  }
}
```

### 6. get_text
Get text content of an element.

**Parameters:**
- `sessionId` (string, required): Session ID
- `selector` (string, required): CSS selector or XPath

**Returns:** Text content

### 7. wait_for_element
Wait for an element to appear on the page.

**Parameters:**
- `sessionId` (string, required): Session ID
- `selector` (string, required): CSS selector or XPath
- `timeout` (number, optional): Timeout in milliseconds (default: 30000)

### 8. close_session
Close a browser session.

**Parameters:**
- `sessionId` (string, required): Session ID

**Returns:** Confirmation message

## Using with Claude or other AI Systems

### Via Claude App
1. Save the MCP configuration in `.vscode/mcp.json`
2. Configure your Claude app to use MCP servers
3. Claude will have access to Playwright tools

### Via SDK
Using the MCP SDK in your application:

```typescript
// Connect to the MCP server
const client = new Client({
  name: "my-app",
  version: "1.0.0",
});

const transport = new StdioClientTransport({
  command: "node",
  args: ["dist/index.js"],
});

await client.connect(transport);

// Call tools
const result = await client.callTool({
  name: "launch_browser",
  arguments: {
    browserType: "chromium",
    headless: true
  }
});
```

## Implementation Details

### Server Structure

- **src/index.ts** - Main MCP server implementation
  - Implements the Server class from MCP SDK
  - Handles ListToolsRequest and CallToolRequest
  - Manages browser sessions

### Session Management

Browser sessions are stored in memory:
```typescript
const sessions = new Map<string, PlaywrightSession>();
```

Each session contains:
- `browser` - Playwright browser instance
- `page` - Active page
- `context` - Browser context

Sessions are identified by unique session IDs (e.g., "session-0", "session-1").

### Error Handling

All tool calls include error handling and return appropriate error messages:
```typescript
{
  "content": [
    {
      "type": "text",
      "text": "Error: Session not found"
    }
  ],
  "isError": true
}
```

## Use Cases

### 1. Automated Web Testing
Use the MCP server to automate test execution remotely through Claude or other AI systems.

### 2. Web Scraping
Navigate to websites, extract content, and process data through the MCP protocol.

### 3. Form Filling & Submission
Automate form interactions and submissions through AI commands.

### 4. Screenshot & Verification
Combine with screenshot tools to verify web application states.

### 5. Multi-Browser Testing
Test across chromium, firefox, and webkit browsers through the same protocol.

## Debugging

### Start Server in Debug Mode
```bash
# Build and start
npm run build && npm start
```

### Check Server Logs
The server outputs debug information to stderr:
```
Playwright MCP server started
```

### Verify Tools Available
Connect to the server and list available tools:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list"
}
```

## Project Structure

```
playwrite-sample/
├── src/
│   └── index.ts              # MCP server source code
├── dist/                     # Compiled JavaScript (generated)
├── .vscode/
│   └── mcp.json             # MCP server configuration
├── pages/                    # Page Object Models
├── tests/                    # Test files
├── util/                     # Utilities
├── tsconfig.json            # TypeScript configuration
├── package.json             # Project dependencies
├── playwright.config.ts     # Playwright test config
└── README.md                # Project documentation
```

## Development

### Modifying the Server

Edit `src/index.ts` to:
1. Add new tools
2. Modify existing tool behavior
3. Change session management
4. Add logging or monitoring

Example: Adding a new tool:

```typescript
const tools: Tool[] = [
  // ... existing tools ...
  {
    name: "take_screenshot",
    description: "Take a screenshot of the current page",
    inputSchema: {
      type: "object" as const,
      properties: {
        sessionId: {
          type: "string",
          description: "Session ID",
        },
        path: {
          type: "string",
          description: "Path to save screenshot",
        },
      },
      required: ["sessionId"],
    },
  },
];

// Then add handler in processToolCall()
case "take_screenshot":
  return await takeScreenshot(
    toolInput.sessionId as string,
    (toolInput.path as string) ?? "screenshot.png"
  );
```

### Rebuilding After Changes
```bash
npm run build
npm start
```

## Troubleshooting

### Server Won't Start
- Check Node.js version: `node --version` (should be 14+)
- Verify dependencies: `npm install`
- Check for port conflicts

### Tools Not Available
- Ensure server compiled: `npm run build`
- Verify .vscode/mcp.json is correct
- Check server logs for errors

### Browser Won't Launch
- Ensure Playwright browsers installed: `npx playwright install`
- Check system permissions
- Verify browser type (chromium/firefox/webkit)

### Session Errors
- Verify sessionId is correct
- Check if session was closed
- Ensure valid selectors for elements

## Additional Resources

- [MCP Documentation](https://modelcontextprotocol.io)
- [Playwright Documentation](https://playwright.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

## Integration with Tests

The MCP server is separate from the Playwright test suite but can be used alongside it:

- **Tests**: Use Playwright directly via `@playwright/test`
- **MCP Server**: Remote control via MCP protocol

Run tests normally:
```bash
npm test
```

Use MCP server in parallel:
```bash
npm start  # In one terminal
# Connect to MCP in another terminal/application
```

---

Your Playwright project now supports both traditional test automation and remote browser control through the Model Context Protocol!
