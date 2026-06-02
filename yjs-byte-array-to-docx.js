import * as Y from 'yjs';
import * as fs from 'fs';
import { Editor, getStarterExtensions } from 'superdoc/super-editor';

export async function yDocBytesToDocx(ydocBytes: Uint8Array): Promise<Buffer> {
  const ydoc = new Y.Doc();
  Y.applyUpdate(ydoc, ydocBytes);

  const fragment = ydoc.getXmlFragment('supereditor');
  const mediaMap = ydoc.getMap('media');

  const mediaFiles: Record<string, unknown> = {};
  for (const [key, value] of mediaMap.entries()) {
    mediaFiles[key] = value;
  }

  const editor = new Editor({
    isHeadless: true,
    extensions: getStarterExtensions(),
    fragment,
    mediaFiles,
  });

  const docxBuffer = await editor.exportDocx();

  editor.destroy();
  ydoc.destroy();

  return Buffer.from(docxBuffer as ArrayBuffer);
}

async function main() {
  const ydocBytes = fs.readFileSync('my-ydoc-state.bin');
  const docx = await yDocBytesToDocx(new Uint8Array(ydocBytes));
  fs.writeFileSync('output.docx', docx);
  console.log(`Saved output.docx (${docx.length} bytes)`);
}

main().catch(console.error);
