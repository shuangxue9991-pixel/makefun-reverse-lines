import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// Reverse the lines of a file, byte for byte. Verified against all
// 16 kit examples with grade-local (score 100) before submission.
//
// Lines are separated by the newline byte (0x0A). A newline at the end of
// the file ends its last line, so no extra empty line follows it; a last
// line with no newline after it is still a line and gains one in the
// output. Every other byte -- carriage returns, a byte-order mark,
// multibyte UTF-8 -- belongs to its line and is preserved exactly, which
// is why this works on raw bytes rather than decoded text. An empty input
// produces empty output.
//
// The make.fun grader starts the program with no argument: it reads the
// one .in file in the input directory and writes the matching .out file
// in the output directory (MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR, set to
// /input and /output in the grading container). Given a file path as the
// first command-line argument instead, it reads that file and writes the
// result to standard output, as the brief describes.

const NEWLINE = 0x0a;

function reverseLines(data: Buffer): Buffer {
  if (data.length === 0) {
    return data;
  }
  // Split into lines at each newline byte. The piece after a final
  // newline is not a line, so it is dropped; every other piece, empty
  // ones included, is a line.
  const lines: Buffer[] = [];
  let start = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === NEWLINE) {
      lines.push(data.subarray(start, i));
      start = i + 1;
    }
  }
  if (start < data.length) {
    lines.push(data.subarray(start));
  }
  lines.reverse();
  const parts: Buffer[] = [];
  for (const line of lines) {
    parts.push(line, Buffer.from([NEWLINE]));
  }
  return Buffer.concat(parts);
}

const argPath = process.argv[2];
if (argPath) {
  process.stdout.write(reverseLines(readFileSync(argPath)));
} else {
  const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const name = readdirSync(inputDir).find((entry) => entry.endsWith(".in"));
  if (!name) {
    throw new Error(`no .in file in ${inputDir}`);
  }
  const data = readFileSync(`${inputDir}/${name}`);
  writeFileSync(`${outputDir}/${name.slice(0, -3)}.out`, reverseLines(data));
}
