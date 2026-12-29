// Starts a hidden Chrome of its own (never the one you browse with) and talks to it.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import path from "node:path";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const places = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
];

export async function chrome(size = "1000,600") {
  const app = places.find((place) => place && existsSync(place));
  if (!app) throw new Error("Chrome was not found. Set CHROME to the path of the program.");
  // Beside the film and not in the temporary folder of the computer: the pictures need room, and that drive may be full.
  const home = path.join(import.meta.dirname, "out/chrome");
  mkdirSync(home, { recursive: true });
  const profile = mkdtempSync(path.join(home, "run-"));
  const child = spawn(app, [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "--force-color-profile=srgb",
    `--window-size=${size}`,
    "about:blank",
  ]);
  const address = await new Promise((resolve) => {
    let text = "";
    child.stderr.on("data", (data) => {
      text += data;
      const found = text.match(/ws:\/\/\S+/);
      if (found) resolve(found[0]);
    });
  });
  const pages = await fetch(`http://127.0.0.1:${new URL(address).port}/json/list`).then((r) => r.json());
  const socket = new WebSocket(pages.find((page) => page.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));

  let id = 0;
  const waiting = new Map();
  const log = [];
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const { resolve, reject, method } = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) reject(new Error(`${method}: ${message.error.message}`));
      else resolve(message.result);
    } else if (message.method === "Runtime.exceptionThrown") {
      const { exception, text } = message.params.exceptionDetails;
      log.push(`EXCEPTION ${(exception?.description || text).slice(0, 400)}`);
    } else if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
      log.push(
        `error ${message.params.args
          .map((a) => a.value ?? a.description)
          .join(" ")
          .slice(0, 400)}`,
      );
    }
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      waiting.set(++id, { resolve, reject, method });
      socket.send(JSON.stringify({ id, method, params }));
    });
  /** Runs an expression in the page, waits for it, and returns its value. */
  const ev = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await send("Page.enable");
  await send("Runtime.enable");
  const close = async () => {
    await Promise.race([send("Browser.close").catch(() => 0), sleep(1500)]);
    child.kill();
    await sleep(400);
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 12, retryDelay: 250 });
    } catch {
      // Chrome can hold a file for longer than that. What is left in out/chrome can be deleted at any time.
    }
  };
  return { send, ev, log, close };
}
