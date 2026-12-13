// A real scan, saved by web/make-sample.js.
export default {
 "repo": "mckaywrigley/chatbot-ui",
 "commit": "81328b61d2a4ab597a7a057be70e785cf756d9f8",
 "report": {
  "today": "2026-12-13",
  "checkedOn": "2026-12-13",
  "files": 301,
  "expired": [
   {
    "key": "ai-model:gpt-4-1106-preview",
    "category": "AI model",
    "name": "gpt-4-1106-preview",
    "ended": true,
    "effect": "breaks",
    "replacement": "gpt-5.6-sol",
    "source": {
     "name": "OpenAI",
     "url": "https://platform.openai.com/docs/deprecations"
    },
    "ends": "2026-10-23",
    "daysLeft": -51,
    "consequence": "OpenAI no longer accepts requests for this model.",
    "places": [
     {
      "path": "app/[locale]/[workspaceid]/layout.tsx",
      "line": 162,
      "text": "\"gpt-4-1106-preview\") as LLMID,",
      "kind": "code"
     },
     {
      "path": "app/api/command/route.ts",
      "line": 24,
      "text": "model: \"gpt-4-1106-preview\",",
      "kind": "code"
     },
     {
      "path": "components/chat/chat-hooks/use-chat-handler.tsx",
      "line": 162,
      "text": "//     \"gpt-4-1106-preview\") as LLMID,",
      "kind": "comment"
     },
     {
      "path": "supabase/migrations/20240108234541_add_profiles.sql",
      "line": 129,
      "text": "'gpt-4-1106-preview',",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 5,
      "text": "WHERE default_model = 'gpt-4-1106-preview';",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 15,
      "text": "WHERE model = 'gpt-4-1106-preview';",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 25,
      "text": "WHERE model = 'gpt-4-1106-preview';",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 35,
      "text": "WHERE model = 'gpt-4-1106-preview';",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 45,
      "text": "WHERE model = 'gpt-4-1106-preview';",
      "kind": "history"
     }
    ],
    "placeCount": 9
   },
   {
    "key": "ai-model:gpt-3.5-turbo",
    "category": "AI model",
    "name": "gpt-3.5-turbo",
    "ended": true,
    "effect": "breaks",
    "replacement": "gpt-5.6-terra",
    "source": {
     "name": "OpenAI",
     "url": "https://platform.openai.com/docs/deprecations"
    },
    "ends": "2026-10-23",
    "daysLeft": -51,
    "consequence": "OpenAI no longer accepts requests for this model.",
    "places": [
     {
      "path": "app/api/chat/azure/route.ts",
      "line": 23,
      "text": "case \"gpt-3.5-turbo\":",
      "kind": "code"
     },
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 129,
      "text": "\"gpt-3.5-turbo\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/openai-llm-list.ts",
      "line": 70,
      "text": "modelId: \"gpt-3.5-turbo\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/openai-llm-list.ts",
      "line": 73,
      "text": "hostedId: \"gpt-3.5-turbo\",",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 17,
      "text": "| \"gpt-3.5-turbo\" // Updated GPT-3.5 Turbo",
      "kind": "code"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 8,
      "text": "SET default_model = 'gpt-3.5-turbo'",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 18,
      "text": "SET model = 'gpt-3.5-turbo'",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 28,
      "text": "SET model = 'gpt-3.5-turbo'",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 38,
      "text": "SET model = 'gpt-3.5-turbo'",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 48,
      "text": "SET model = 'gpt-3.5-turbo'",
      "kind": "history"
     }
    ],
    "placeCount": 10
   },
   {
    "key": "ai-model:gpt-4",
    "category": "AI model",
    "name": "gpt-4",
    "ended": true,
    "effect": "breaks",
    "replacement": "gpt-5.6-sol",
    "source": {
     "name": "OpenAI",
     "url": "https://platform.openai.com/docs/deprecations"
    },
    "ends": "2026-10-23",
    "daysLeft": -51,
    "consequence": "OpenAI no longer accepts requests for this model.",
    "places": [
     {
      "path": "components/sidebar/items/assistants/create-assistant.tsx",
      "line": 95,
      "text": "\"gpt-4\"",
      "kind": "code"
     },
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 148,
      "text": "\"gpt-4\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/openai-llm-list.ts",
      "line": 54,
      "text": "modelId: \"gpt-4\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/openai-llm-list.ts",
      "line": 57,
      "text": "hostedId: \"gpt-4\",",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 16,
      "text": "| \"gpt-4\" // GPT-4",
      "kind": "code"
     }
    ],
    "placeCount": 5
   },
   {
    "key": "ai-model:gpt-3.5-turbo-1106",
    "category": "AI model",
    "name": "gpt-3.5-turbo-1106",
    "ended": true,
    "effect": "breaks",
    "replacement": "gpt-5.6-terra",
    "source": {
     "name": "OpenAI",
     "url": "https://platform.openai.com/docs/deprecations"
    },
    "ends": "2026-09-28",
    "daysLeft": -76,
    "consequence": "OpenAI no longer accepts requests for this model.",
    "places": [
     {
      "path": "components/sidebar/items/assistants/create-assistant.tsx",
      "line": 94,
      "text": "\"gpt-3.5-turbo-1106\",",
      "kind": "code"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 9,
      "text": "WHERE default_model = 'gpt-3.5-turbo-1106';",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 19,
      "text": "WHERE model = 'gpt-3.5-turbo-1106';",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 29,
      "text": "WHERE model = 'gpt-3.5-turbo-1106';",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 39,
      "text": "WHERE model = 'gpt-3.5-turbo-1106';",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 49,
      "text": "WHERE model = 'gpt-3.5-turbo-1106';",
      "kind": "history"
     }
    ],
    "placeCount": 6
   },
   {
    "key": "ai-model:claude-3-haiku-20240307",
    "category": "AI model",
    "name": "claude-3-haiku-20240307",
    "ended": true,
    "effect": "breaks",
    "replacement": "claude-haiku-4-5-20251001",
    "source": {
     "name": "Anthropic",
     "url": "https://platform.claude.com/docs/en/about-claude/model-deprecations"
    },
    "ends": "2026-04-20",
    "daysLeft": -237,
    "consequence": "Anthropic no longer accepts requests for this model.",
    "places": [
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 24,
      "text": "\"claude-3-haiku-20240307\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 42,
      "text": "modelId: \"claude-3-haiku-20240307\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 45,
      "text": "hostedId: \"claude-3-haiku-20240307\",",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 30,
      "text": "| \"claude-3-haiku-20240307\" // Claude 3 Haiku",
      "kind": "code"
     }
    ],
    "placeCount": 4
   },
   {
    "key": "ai-model:gpt-4-turbo-preview",
    "category": "AI model",
    "name": "gpt-4-turbo-preview",
    "ended": true,
    "effect": "breaks",
    "replacement": "gpt-6.2-sol",
    "source": {
     "name": "OpenAI",
     "url": "https://platform.openai.com/docs/deprecations"
    },
    "ends": "2026-03-26",
    "daysLeft": -262,
    "consequence": "OpenAI no longer accepts requests for this model.",
    "places": [
     {
      "path": "app/api/chat/azure/route.ts",
      "line": 26,
      "text": "case \"gpt-4-turbo-preview\":",
      "kind": "code"
     },
     {
      "path": "app/api/command/route.ts",
      "line": 37,
      "text": "CHAT_SETTING_LIMITS[\"gpt-4-turbo-preview\"].MAX_TOKEN_OUTPUT_LENGTH",
      "kind": "code"
     },
     {
      "path": "components/sidebar/items/assistants/create-assistant.tsx",
      "line": 92,
      "text": "\"gpt-4-turbo-preview\",",
      "kind": "code"
     },
     {
      "path": "components/utility/global-state.tsx",
      "line": 80,
      "text": "model: \"gpt-4-turbo-preview\",",
      "kind": "code"
     },
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 136,
      "text": "\"gpt-4-turbo-preview\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/openai-llm-list.ts",
      "line": 23,
      "text": "modelId: \"gpt-4-turbo-preview\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/openai-llm-list.ts",
      "line": 26,
      "text": "hostedId: \"gpt-4-turbo-preview\",",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 6,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', 'Workspace 1', 'This is for testing.', 4000, 'gpt-4-turbo-preview', 'You are an assistant.', 0.5, true, true, 'These ar",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 45,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'private', TRUE, TRUE, 4000, 'gpt-4-turbo-preview', 'Preset 1', 'Prompt 1', 0.5, ",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 60,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', 'Albert Einstein', 'This is an Albert Einstein assistant.', 'gpt-4-turbo-preview', '', 'private', 4000, TRUE, TRUE, 'Yo",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 75,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', workspace1_id, 'Chat 1', 'gpt-4-turbo-preview', 'You are an assistant.', 0.5, 4000, TRUE, TRUE, 'openai');",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 83,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', workspace1_id, 'Chat 4', 'gpt-4-turbo-preview', 'You are an assistant.', 0.5, 4000, TRUE, TRUE, folder1_id, 'openai');",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 95,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', chat1_id, 'Hello! This is a long message with **markdown**. It contains multiple sentences and paragraphs. Let me add m",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 96,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', chat1_id, 'How are you? This is another long message with *italic markdown*. It also contains multiple sentences and pa",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 97,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', chat1_id, 'I am fine, thank you! This is a third long message with [link markdown](http://example.com). It contains eve",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 98,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', chat1_id, 'Great to hear that! This is a fourth long message with `code markdown`. It contains a lot of sentences and p",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 99,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', chat1_id, 'What can you do? This is a fifth long message with > blockquote markdown. It contains a ton of sentences and",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 100,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', chat1_id, 'I can assist you with various tasks. This is a sixth long message with - list markdown. It contains an enorm",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 101,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', chat1_id, 'Can you assist me with my homework? This is a seventh long message with 1. numbered list markdown. It contai",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 102,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', chat1_id, 'Sure, I would be happy to help. What do you need assistance with? This is an eighth long message with --- ho",
      "kind": "code"
     },
     {
      "path": "supabase/seed.sql",
      "line": 103,
      "text": "('e9fc7e46-a8a5-4fd4-8ba7-af485013e6fa', chat1_id, 'I need help with my math homework. This is a ninth long message with # heading markdown. It contains a vast ",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 14,
      "text": "| \"gpt-4-turbo-preview\" // GPT-4 Turbo",
      "kind": "code"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 4,
      "text": "SET default_model = 'gpt-4-turbo-preview'",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 14,
      "text": "SET model = 'gpt-4-turbo-preview'",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 24,
      "text": "SET model = 'gpt-4-turbo-preview'",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 34,
      "text": "SET model = 'gpt-4-turbo-preview'",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 44,
      "text": "SET model = 'gpt-4-turbo-preview'",
      "kind": "history"
     },
     {
      "path": "supabase/migrations/20240125192042_upgrade_openai_models.sql",
      "line": 96,
      "text": "'gpt-4-turbo-preview', -- Updated default model",
      "kind": "history"
     }
    ],
    "placeCount": 28
   },
   {
    "key": "ai-model:claude-3-opus-20240229",
    "category": "AI model",
    "name": "claude-3-opus-20240229",
    "ended": true,
    "effect": "breaks",
    "replacement": "claude-opus-4-8",
    "source": {
     "name": "Anthropic",
     "url": "https://platform.claude.com/docs/en/about-claude/model-deprecations"
    },
    "ends": "2026-01-05",
    "daysLeft": -342,
    "consequence": "Anthropic no longer accepts requests for this model.",
    "places": [
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 36,
      "text": "\"claude-3-opus-20240229\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 74,
      "text": "modelId: \"claude-3-opus-20240229\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 77,
      "text": "hostedId: \"claude-3-opus-20240229\",",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 32,
      "text": "| \"claude-3-opus-20240229\" // Claude 3 Opus",
      "kind": "code"
     }
    ],
    "placeCount": 4
   },
   {
    "key": "ai-model:claude-3-5-sonnet-20240620",
    "category": "AI model",
    "name": "claude-3-5-sonnet-20240620",
    "ended": true,
    "effect": "breaks",
    "replacement": "claude-sonnet-5-5",
    "source": {
     "name": "Anthropic",
     "url": "https://platform.claude.com/docs/en/about-claude/model-deprecations"
    },
    "ends": "2025-10-28",
    "daysLeft": -411,
    "consequence": "Anthropic no longer accepts requests for this model.",
    "places": [
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 42,
      "text": "\"claude-3-5-sonnet-20240620\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 90,
      "text": "modelId: \"claude-3-5-sonnet-20240620\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 93,
      "text": "hostedId: \"claude-3-5-sonnet-20240620\",",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 33,
      "text": "| \"claude-3-5-sonnet-20240620\" // Claude 3.5 Sonnet",
      "kind": "code"
     }
    ],
    "placeCount": 4
   },
   {
    "key": "ai-model:gemini-1.5-flash",
    "category": "AI model",
    "name": "gemini-1.5-flash",
    "ended": true,
    "effect": "breaks",
    "replacement": null,
    "source": {
     "name": "Google",
     "url": "https://ai.google.dev/gemini-api/docs/changelog"
    },
    "ends": "2025-09-29",
    "daysLeft": -440,
    "consequence": "Google no longer accepts requests for this model.",
    "places": [
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 51,
      "text": "\"gemini-1.5-flash\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/google-llm-list.ts",
      "line": 9,
      "text": "modelId: \"gemini-1.5-flash\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/google-llm-list.ts",
      "line": 12,
      "text": "hostedId: \"gemini-1.5-flash\",",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 24,
      "text": "| \"gemini-1.5-flash\" // Gemini 1.5 Flash",
      "kind": "code"
     }
    ],
    "placeCount": 4
   },
   {
    "key": "ai-model:claude-2.1",
    "category": "AI model",
    "name": "claude-2.1",
    "ended": true,
    "effect": "breaks",
    "replacement": "claude-opus-4-8",
    "source": {
     "name": "Anthropic",
     "url": "https://platform.claude.com/docs/en/about-claude/model-deprecations"
    },
    "ends": "2025-07-21",
    "daysLeft": -510,
    "consequence": "Anthropic no longer accepts requests for this model.",
    "places": [
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 12,
      "text": "\"claude-2.1\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 10,
      "text": "modelId: \"claude-2.1\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 13,
      "text": "hostedId: \"claude-2.1\",",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 28,
      "text": "| \"claude-2.1\" // Claude 2",
      "kind": "code"
     }
    ],
    "placeCount": 4
   },
   {
    "key": "ai-model:claude-3-sonnet-20240229",
    "category": "AI model",
    "name": "claude-3-sonnet-20240229",
    "ended": true,
    "effect": "breaks",
    "replacement": "claude-sonnet-5-5",
    "source": {
     "name": "Anthropic",
     "url": "https://platform.claude.com/docs/en/about-claude/model-deprecations"
    },
    "ends": "2025-07-21",
    "daysLeft": -510,
    "consequence": "Anthropic no longer accepts requests for this model.",
    "places": [
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 30,
      "text": "\"claude-3-sonnet-20240229\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 58,
      "text": "modelId: \"claude-3-sonnet-20240229\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 61,
      "text": "hostedId: \"claude-3-sonnet-20240229\",",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 31,
      "text": "| \"claude-3-sonnet-20240229\" // Claude 3 Sonnet",
      "kind": "code"
     }
    ],
    "placeCount": 4
   },
   {
    "key": "ai-model:gpt-4-vision-preview",
    "category": "AI model",
    "name": "gpt-4-vision-preview",
    "ended": true,
    "effect": "breaks",
    "replacement": "gpt-6-luna",
    "source": {
     "name": "OpenAI",
     "url": "https://platform.openai.com/docs/deprecations"
    },
    "ends": "2024-12-06",
    "daysLeft": -737,
    "consequence": "OpenAI no longer accepts requests for this model.",
    "places": [
     {
      "path": "app/api/chat/azure/route.ts",
      "line": 29,
      "text": "case \"gpt-4-vision-preview\":",
      "kind": "code"
     },
     {
      "path": "app/api/chat/azure/route.ts",
      "line": 58,
      "text": "max_tokens: chatSettings.model === \"gpt-4-vision-preview\" ? 4096 : null, // TODO: Fix",
      "kind": "code"
     },
     {
      "path": "app/api/chat/openai/route.ts",
      "line": 32,
      "text": "chatSettings.model === \"gpt-4-vision-preview\" ||",
      "kind": "code"
     },
     {
      "path": "components/sidebar/items/assistants/create-assistant.tsx",
      "line": 93,
      "text": "\"gpt-4-vision-preview\",",
      "kind": "code"
     },
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 142,
      "text": "\"gpt-4-vision-preview\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/openai-llm-list.ts",
      "line": 39,
      "text": "modelId: \"gpt-4-vision-preview\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/openai-llm-list.ts",
      "line": 42,
      "text": "hostedId: \"gpt-4-vision-preview\",",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 15,
      "text": "| \"gpt-4-vision-preview\" // GPT-4 Vision",
      "kind": "code"
     }
    ],
    "placeCount": 8
   },
   {
    "key": "ai-model:claude-instant-1.2",
    "category": "AI model",
    "name": "claude-instant-1.2",
    "ended": true,
    "effect": "breaks",
    "replacement": "claude-haiku-4-5-20251001",
    "source": {
     "name": "Anthropic",
     "url": "https://platform.claude.com/docs/en/about-claude/model-deprecations"
    },
    "ends": "2024-11-06",
    "daysLeft": -767,
    "consequence": "Anthropic no longer accepts requests for this model.",
    "places": [
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 18,
      "text": "\"claude-instant-1.2\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 26,
      "text": "modelId: \"claude-instant-1.2\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/anthropic-llm-list.ts",
      "line": 29,
      "text": "hostedId: \"claude-instant-1.2\",",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 29,
      "text": "| \"claude-instant-1.2\" // Claude Instant",
      "kind": "code"
     }
    ],
    "placeCount": 4
   },
   {
    "key": "nodejs:20",
    "category": "Runtime",
    "name": "Node.js 20",
    "ended": true,
    "effect": "unsupported",
    "replacement": "Node.js 26",
    "source": {
     "name": "endoflife.date",
     "url": "https://endoflife.date/nodejs"
    },
    "ends": "2026-04-30",
    "daysLeft": -227,
    "consequence": "It gets no more security fixes.",
    "places": [
     {
      "path": ".nvmrc",
      "line": 1,
      "text": "v20.11.0",
      "kind": "code"
     }
    ],
    "placeCount": 1
   },
   {
    "key": "nextjs:14",
    "category": "Framework",
    "name": "Next.js 14",
    "ended": true,
    "effect": "unsupported",
    "replacement": "Next.js 16",
    "source": {
     "name": "endoflife.date",
     "url": "https://endoflife.date/nextjs"
    },
    "ends": "2025-10-26",
    "daysLeft": -413,
    "consequence": "It gets no more security fixes.",
    "places": [
     {
      "path": "package.json",
      "line": 80,
      "text": "\"next\": \"^14.1.0\",",
      "kind": "code"
     }
    ],
    "placeCount": 1
   }
  ],
  "soon": [
   {
    "key": "ai-model:gpt-4o",
    "category": "AI model",
    "name": "gpt-4o",
    "ended": false,
    "effect": "breaks",
    "replacement": "gpt-6-luna",
    "source": {
     "name": "OpenAI",
     "url": "https://platform.openai.com/docs/deprecations"
    },
    "ends": "2027-01-14",
    "daysLeft": 32,
    "consequence": "Requests will fail from this date.",
    "places": [
     {
      "path": "app/api/chat/openai/route.ts",
      "line": 33,
      "text": "chatSettings.model === \"gpt-4o\"",
      "kind": "code"
     },
     {
      "path": "lib/chat-setting-limits.ts",
      "line": 154,
      "text": "\"gpt-4o\": {",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/openai-llm-list.ts",
      "line": 7,
      "text": "modelId: \"gpt-4o\",",
      "kind": "code"
     },
     {
      "path": "lib/models/llm/openai-llm-list.ts",
      "line": 10,
      "text": "hostedId: \"gpt-4o\",",
      "kind": "code"
     },
     {
      "path": "types/llms.ts",
      "line": 13,
      "text": "| \"gpt-4o\" // GPT-4o",
      "kind": "code"
     }
    ],
    "placeCount": 5
   }
  ],
  "later": [],
  "mentions": []
 }
};
