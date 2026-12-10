// An adopted repository's identity, branded so a branch name or other string cannot stand in for it.
// No mint function here: its first producer owns that.
export type RepoId = string & { readonly __brand: "RepoId" };
