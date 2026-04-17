import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import axios from "axios";

const server = new Server(
  {
    name: "shopline-faq-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const ZENDESK_API_BASE = "https://support.shoplineapp.com/api/v2/help_center";

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "search_shopline_faq",
        description: "Search the SHOPLINE FAQ documentation for articles.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "The search query (e.g., 運費, 結帳, 網域)",
            },
            locale: {
              type: "string",
              description: "The locale to search in (default: zh-tw)",
              default: "zh-tw",
            },
          },
          required: ["query"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "search_shopline_faq") {
    const query = request.params.arguments?.query as string;
    const locale = (request.params.arguments?.locale as string) || "zh-tw";

    if (!query) {
      throw new Error("Query is required");
    }

    try {
      const response = await axios.get(
        `${ZENDESK_API_BASE}/${locale}/articles/search.json`,
        {
          params: { query },
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            Accept: "application/json",
          },
        }
      );

      const articles = response.data.results || [];
      
      if (articles.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: `No FAQ articles found for query: ${query}`,
            },
          ],
        };
      }

      const formattedResults = articles
        .slice(0, 10)
        .map((article: any) => {
          return `Title: ${article.title}\nURL: ${article.html_url}\nSnippet: ${article.body?.replace(/<[^>]*>?/gm, '').substring(0, 200)}...`;
        })
        .join("\n\n---\n\n");

      return {
        content: [
          {
            type: "text",
            text: `Found ${articles.length} articles. Showing top 10:\n\n${formattedResults}`,
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [
          {
            type: "text",
            text: `Error searching SHOPLINE FAQ: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }

  throw new Error(`Tool not found: ${request.params.name}`);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("SHOPLINE FAQ MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
});
