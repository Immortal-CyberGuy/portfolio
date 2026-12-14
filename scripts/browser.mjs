import { chromium } from "playwright";
import { existsSync } from "node:fs";
export const launch = () =>
  chromium.launch({
    ...(existsSync(chromium.executablePath()) ? {} : { channel: "chrome" }),
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
