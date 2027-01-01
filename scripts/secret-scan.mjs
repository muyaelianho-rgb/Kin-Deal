import { execFileSync } from "node:child_process";

const patterns = [
  /AKIA[0-9A-Z]{16}/,
  /BEGIN (RSA |OPENSSH |EC )?PRIVATE KEY/,
  /sk_live_[A-Za-z0-9]+/,
  /ghp_[A-Za-z0-9]{20,}/,
  /xox[baprs]-[A-Za-z0-9-]+/,
  /NEXT_PUBLIC_[A-Z0-9_]*(SECRET|PASSWORD|TOKEN|KEY)[A-Z0-9_]*=\S+/,
];

const history = execFileSync("git", ["log", "--all", "-p", "--pretty=format:"], {
  encoding: "utf8",
  maxBuffer: 20_000_000,
});

let hits = 0;
for (const line of history.split("\n")) {
  if (patterns.some((pattern) => pattern.test(line))) hits += 1;
}

if (hits > 0) {
  console.error(`secret-scan: ${hits} ligne(s) suspecte(s), valeurs non affichées`);
  process.exit(1);
}

console.log("secret-scan: aucun identifiant trouvé");
