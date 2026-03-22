import type { backendInterface } from "../backend";
import { createActorWithConfig } from "../config";

let _backend: backendInterface | null = null;

async function getBackend(): Promise<backendInterface> {
  if (!_backend) {
    _backend = await createActorWithConfig();
  }
  return _backend;
}

type BackendMethod<T> = T extends (...args: infer A) => infer R
  ? (...args: A) => R
  : never;

export const backend = new Proxy({} as backendInterface, {
  get(_target, prop: string) {
    return (...args: unknown[]) =>
      getBackend().then((b) =>
        (b as unknown as Record<string, (...a: unknown[]) => unknown>)[prop](
          ...args,
        ),
      );
  },
}) as unknown as {
  [K in keyof backendInterface]: BackendMethod<backendInterface[K]>;
};
