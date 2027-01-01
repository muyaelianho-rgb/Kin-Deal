export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { assertRuntimeEnv } = await import("./lib/env");
    assertRuntimeEnv();
  }
}
