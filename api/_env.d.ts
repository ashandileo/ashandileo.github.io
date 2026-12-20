// The only Node global the functions use; declared here so they type-check without @types/node.
declare const process: { env: Record<string, string | undefined> };
