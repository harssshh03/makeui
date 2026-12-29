"use client";

import { FileDropzone } from "@/components/ui/file-dropzone";
import { Panel } from "@/components/ui/kit";

export default function Demo() {
  return (
    <Panel className="p-6">
      <FileDropzone
        maxFiles={4}
        maxSizeBytes={8 * 1024 * 1024}
        onUpload={async (_file, onProgress) => {
          for (let done = 0; done <= 100; done += 12) {
            await new Promise((resolve) => setTimeout(resolve, 110));
            onProgress(Math.min(100, done));
          }
          onProgress(100);
        }}
      />
    </Panel>
  );
}
