import { createHash, createCipheriv, createDecipheriv, randomBytes, randomUUID } from "node:crypto";
import { createConnection } from "node:net";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { cleanOriginalName } from "./domain.mjs";

const signatures = [
  { type: "application/pdf", extension: "pdf", valid: (bytes) => bytes.subarray(0, 5).toString() === "%PDF-" },
  { type: "image/jpeg", extension: "jpg", valid: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
  { type: "image/png", extension: "png", valid: (bytes) => bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) },
];

export class UploadError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "UploadError";
    this.status = status;
  }
}

function encryptionKey() {
  const key = Buffer.from(process.env.AUREX_UPLOAD_ENCRYPTION_KEY ?? "", "base64");
  if (key.length !== 32) throw new UploadError("Secure file storage is not configured.", 503);
  return key;
}

export function assertStorageConfiguration() {
  encryptionKey();
}

export function detectFileType(file) {
  const match = signatures.find(({ type, valid }) => type === file.mimetype && valid(file.buffer));
  if (!match) throw new UploadError("An uploaded file does not match its allowed file type.");
  return match;
}

export function scanWithClamAV(buffer) {
  const host = process.env.CLAMAV_HOST ?? "clamav";
  const port = Number(process.env.CLAMAV_PORT ?? "3310");
  return new Promise((resolve, reject) => {
    const socket = createConnection({ host, port });
    let response = "";
    let settled = false;
    const fail = (error) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      reject(error);
    };
    socket.setTimeout(30000, () => fail(new UploadError("Document scanning is temporarily unavailable. Please try again later.", 503)));
    socket.on("error", () => fail(new UploadError("Document scanning is temporarily unavailable. Please try again later.", 503)));
    socket.on("data", (chunk) => {
      response += chunk.toString("utf8");
      if (!response.includes("\0")) return;
      settled = true;
      socket.destroy();
      if (response.includes("FOUND")) reject(new UploadError("A document was blocked by the security scanner."));
      else if (response.includes("OK")) resolve();
      else reject(new UploadError("Document scanning is temporarily unavailable. Please try again later.", 503));
    });
    socket.on("connect", () => {
      socket.write(Buffer.from("zINSTREAM\0"));
      for (let offset = 0; offset < buffer.length; offset += 64 * 1024) {
        const chunk = buffer.subarray(offset, Math.min(offset + 64 * 1024, buffer.length));
        const size = Buffer.alloc(4);
        size.writeUInt32BE(chunk.length);
        socket.write(size);
        socket.write(chunk);
      }
      socket.end(Buffer.alloc(4));
    });
    socket.on("close", () => {
      if (!settled) fail(new UploadError("Document scanning is temporarily unavailable. Please try again later.", 503));
    });
  });
}

export async function storeEncryptedDocument(file) {
  const type = detectFileType(file);
  const id = randomUUID();
  const encryptedFileName = `${id}.bin`;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(file.buffer), cipher.final()]);
  const payload = Buffer.concat([Buffer.from("AUREX1"), iv, cipher.getAuthTag(), encrypted]);
  const directory = process.env.AUREX_PRIVATE_UPLOAD_DIR ?? "/var/lib/aurex/private";
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await writeFile(path.join(directory, encryptedFileName), payload, { mode: 0o600, flag: "wx" });
  return {
    id,
    originalName: cleanOriginalName(file.originalname),
    contentType: type.type,
    encryptedFileName,
    size: file.size,
    sha256: createHash("sha256").update(file.buffer).digest("hex"),
  };
}

export async function readEncryptedDocument(encryptedFileName) {
  if (!/^[0-9a-f-]{36}\.bin$/i.test(encryptedFileName)) throw new Error("Invalid stored document identifier.");
  const directory = process.env.AUREX_PRIVATE_UPLOAD_DIR ?? "/var/lib/aurex/private";
  const payload = await readFile(path.join(directory, encryptedFileName));
  if (payload.subarray(0, 6).toString() !== "AUREX1" || payload.length < 34) throw new Error("Stored document is invalid.");
  const iv = payload.subarray(6, 18);
  const authTag = payload.subarray(18, 34);
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(payload.subarray(34)), decipher.final()]);
}

export async function removeStoredDocument(encryptedFileName) {
  const directory = process.env.AUREX_PRIVATE_UPLOAD_DIR ?? "/var/lib/aurex/private";
  await unlink(path.join(directory, encryptedFileName)).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
}
