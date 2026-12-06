declare module "*.png" {
  const content: ArrayBuffer;
  export default content;
}

declare module "*.ttf" {
  const content: ArrayBuffer;
  export default content;
}

declare module "@resvg/resvg-wasm/index_bg.wasm" {
  const wasm: WebAssembly.Module;
  export default wasm;
}
