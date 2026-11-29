export const HUB_REPO = "dxbh0517/dxbh-skills";
export const HUB_INSTALL_URL = `https://raw.githubusercontent.com/${HUB_REPO}/main/install.sh`;
export const CHECKOUT_HOME = "~/.local/share/dxbh-skills";

export interface InstallOption {
  id: "npx" | "hub" | "claude-code" | "codex" | "cursor";
  label: string;
  command: string;
  note: string;
}

const AGENT_DIRS: { id: "claude-code" | "codex" | "cursor"; label: string; dir: string }[] = [
  { id: "claude-code", label: "Claude Code", dir: "~/.claude/skills" },
  { id: "codex", label: "Codex", dir: "~/.codex/skills" },
  { id: "cursor", label: "Cursor", dir: "~/.cursor/skills" },
];

/** The hub one-liner; with no names it installs every public skill. */
export function hubCommand(names: string[] = []): string {
  const args = names.length ? ` -s -- ${names.join(" ")}` : "";
  return `curl -fsSL ${HUB_INSTALL_URL} | bash${args}`;
}

export function installOptions(skill: { name: string; repo: string; path: string }): InstallOption[] {
  const repoName = skill.repo.split("/")[1];
  const checkout = `${CHECKOUT_HOME}/${repoName}`;
  const folder = `${checkout}/${skill.path.replace(/\/$/, "")}`;
  return [
    {
      id: "npx",
      label: "npx skills",
      command: `npx skills add ${skill.repo}`,
      note: "Finds the skill folder in the repo and installs it for the agents it detects.",
    },
    {
      id: "hub",
      label: "Hub installer",
      command: hubCommand([skill.name]),
      note: `Clones into ${CHECKOUT_HOME} and links the skill into every agent folder. Rerun with --update to pull.`,
    },
    ...AGENT_DIRS.map((a) => ({
      id: a.id,
      label: a.label,
      command: [
        `git clone https://github.com/${skill.repo}.git ${checkout}`,
        `mkdir -p ${a.dir}`,
        `ln -sfn ${folder} ${a.dir}/${skill.name}`,
      ].join("\n"),
      note: `A git checkout linked into ${a.dir}, so git pull updates it.`,
    })),
  ];
}
