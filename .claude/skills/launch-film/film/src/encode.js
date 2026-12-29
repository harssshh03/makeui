// Runs in the studio page. part(): a list of pictures as one small MP4 in every size. join(): parts + soundtrack -> the finished MP4.
// moving(): an animated WebP.
// look(): stills and facts from a finished MP4. sheet(): pictures side by side.
import {
  Output,
  Mp4OutputFormat,
  BufferTarget,
  CanvasSource,
  AudioBufferSource,
  EncodedVideoPacketSource,
  EncodedPacketSink,
  Input,
  BlobSource,
  ALL_FORMATS,
  CanvasSink,
  AudioBufferSink,
} from "mediabunny";
const picture = async (file) => createImageBitmap(await fetch(file, { cache: "no-store" }).then((r) => r.blob()));
const FPS = 60,
  open = async (f) =>
    new Input({
      source: new BlobSource(await fetch(f, { cache: "no-store" }).then((r) => r.blob())),
      formats: ALL_FORMATS,
    }),
  save = (f, b) => fetch("/save?f=" + f, { method: "POST", body: b });
/** Chrome labels the stream level 4.0 whatever its size, and some players believe it. Says the level it really has. */
const relabel = (c, level) => {
  const d = new Uint8Array(
    c.description instanceof ArrayBuffer ? c.description.slice(0) : c.description.slice().buffer,
  );
  d[3] = parseInt(level, 16);
  if ((d[8] & 31) === 7) d[11] = d[3];
  return { ...c, codec: c.codec.slice(0, -2) + level, description: d };
};
export async function support() {
  const v = {};
  for (const h of ["prefer-hardware", "prefer-software"])
    v[h] =
      (
        await VideoEncoder.isConfigSupported({
          codec: "avc1.64002a",
          width: 1920,
          height: 1080,
          bitrate: 12e6,
          framerate: 60,
          hardwareAcceleration: h,
        }).catch(() => ({}))
      ).supported ?? false;
  v.aac =
    (
      await AudioEncoder.isConfigSupported({
        codec: "mp4a.40.2",
        sampleRate: 48000,
        numberOfChannels: 2,
        bitrate: 192000,
      }).catch(() => ({}))
    ).supported ?? false;
  return v;
}
/** The pictures of `list` as video, in every size at once: { name, w, h, level, mbps }. */
export async function part(list, sizes) {
  const t0 = performance.now();
  const films = [];
  for (const { w, h, level, mbps, name } of sizes) {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const pen = c.getContext("2d", { alpha: false });
    pen.imageSmoothingQuality = "high";
    const out = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() });
    const src = new CanvasSource(c, { codec: "avc", fullCodecString: "avc1.6400" + level, bitrate: mbps * 1e6, keyFrameInterval: 2, latencyMode: "quality" });
    out.addVideoTrack(src, { frameRate: FPS });
    await out.start();
    films.push({ name, w, h, pen, out, src });
  }
  for (const [i, file] of list.entries()) {
    const shot = await picture(file);
    if (shot.width !== 2560 || shot.height !== 1440) throw new Error(`${file} is ${shot.width} × ${shot.height}`);
    for (const { pen, w, h } of films) pen.drawImage(shot, 0, 0, w, h);
    shot.close();
    await Promise.all(films.map(({ src }) => src.add(i / FPS, 1 / FPS)));
  }
  const notes = [];
  for (const { name, out } of films) {
    await out.finalize();
    await save(name, out.target.buffer);
    notes.push(`${name} ${(out.target.buffer.byteLength / 1e6).toFixed(1)} MB`);
  }
  return `${list.length} frames, ${((performance.now() - t0) / 1000).toFixed(1)} s: ${notes.join(", ")}`;
}
/** The pictures as an animated WebP, which GitHub plays inside a README. */
export async function moving(list, w, ms, quality, name) {
  const h = Math.round((w * 9) / 16);
  const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const pen = c.getContext("2d", { alpha: false });
  pen.imageSmoothingQuality = "high";
  const chunk = (id, body) => {
    const b = new Uint8Array(8 + body.length + (body.length % 2));
    b.set(new TextEncoder().encode(id));
    new DataView(b.buffer).setUint32(4, body.length, true);
    b.set(body, 8);
    return b;
  };
  const three = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255];
  const all = [chunk("VP8X", new Uint8Array([2, 0, 0, 0, ...three(w - 1), ...three(h - 1)])), chunk("ANIM", new Uint8Array(6))];
  let shown = 0;
  for (const [i, file] of list.entries()) {
    const shot = await picture(file);
    pen.drawImage(shot, 0, 0, w, h);
    shot.close();
    const one = new Uint8Array(await (await new Promise((r) => c.toBlob(r, "image/webp", quality))).arrayBuffer());
    // Out of the small file comes only the picture itself.
    let at = 12;
    const view = new DataView(one.buffer);
    while (String.fromCharCode(...one.subarray(at, at + 4)) !== "VP8 ") at += 8 + view.getUint32(at + 4, true) + (view.getUint32(at + 4, true) % 2);
    const data = one.subarray(at, at + 8 + view.getUint32(at + 4, true) + (view.getUint32(at + 4, true) % 2));
    const until = Math.round((i + 1) * ms);
    const frame = new Uint8Array(16 + data.length);
    frame.set([0, 0, 0, 0, 0, 0, ...three(w - 1), ...three(h - 1), ...three(until - shown), 2]);
    frame.set(data, 16);
    shown = until;
    all.push(chunk("ANMF", frame));
  }
  const size = all.reduce((n, b) => n + b.length, 4);
  const head = new Uint8Array(12);
  head.set(new TextEncoder().encode("RIFF"));
  new DataView(head.buffer).setUint32(4, size, true);
  head.set(new TextEncoder().encode("WEBP"), 8);
  const blob = new Blob([head, ...all], { type: "image/webp" });
  await save(name, blob);
  return `${name}: ${list.length} pictures, ${w} × ${h}, ${(blob.size / 1e6).toFixed(1)} MB`;
}
export async function join(parts, wav, name, seconds, level) {
  const out = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() }),
    vid = new EncodedVideoPacketSource("avc"),
    aud = new AudioBufferSource({ codec: "aac", bitrate: 192e3 });
  out.addVideoTrack(vid, { frameRate: FPS });
  out.addAudioTrack(aud);
  await out.start();
  let frame = 0,
    config;
  const music = (async () => {
    const b = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(
        await fetch(wav).then((r) => r.arrayBuffer()),
      ),
      n = Math.min(b.length, Math.round(seconds * 48000)),
      cut = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: 48000 });
    for (let c = 0; c < 2; c++) cut.copyToChannel(b.getChannelData(c).subarray(0, n), c);
    await aud.add(cut);
    aud.close();
  })();
  for (const p of parts) {
    const inp = await open(p),
      tr = await inp.getPrimaryVideoTrack(),
      sink = new EncodedPacketSink(tr),
      cfg = await tr.getDecoderConfig();
    config ??= relabel(cfg, level);
    const base = frame;
    for await (const k of sink.packets()) {
      const i = base + Math.round(k.timestamp * FPS);
      await vid.add(k.clone({ timestamp: i / FPS, duration: 1 / FPS }), { decoderConfig: config });
      frame = Math.max(frame, i + 1);
    }
  }
  vid.close();
  await music;
  await out.finalize();
  await save(name, out.target.buffer);
  return `${name}: ${frame} frames, ${(out.target.buffer.byteLength / 1e6).toFixed(1)} MB`;
}
export async function sheet(list, cols, w, name) {
  const h = Math.round((w * 9) / 16),
    c = document.createElement("canvas"),
    x = c.getContext("2d");
  c.width = cols * (w + 4);
  c.height = Math.ceil(list.length / cols) * (h + 18);
  x.fillStyle = "#444";
  x.fillRect(0, 0, c.width, c.height);
  x.font = "12px sans-serif";
  x.imageSmoothingQuality = "high";
  for (const [i, one] of list.entries()) {
    const shot = await picture(one.file),
      X = (i % cols) * (w + 4),
      Y = Math.floor(i / cols) * (h + 18);
    x.fillStyle = "#fff";
    x.fillText(one.name, X + 3, Y + 12);
    if (one.square) x.drawImage(shot, X + (w - h) / 2, Y + 16, h, h);
    else x.drawImage(shot, X, Y + 16, w, h);
    shot.close();
  }
  await save(name, await new Promise((r) => c.toBlob(r, "image/png")));
  return `${list.length} pictures, ${name}`;
}
export async function look(file, times, cols, w, name) {
  const inp = await open(file),
    v = await inp.getPrimaryVideoTrack(),
    a = await inp.getPrimaryAudioTrack(),
    h = Math.round((w * 9) / 16),
    c = document.createElement("canvas"),
    x = c.getContext("2d");
  c.width = cols * (w + 4);
  c.height = Math.ceil(times.length / cols) * (h + 17);
  x.fillStyle = "#444";
  x.fillRect(0, 0, c.width, c.height);
  x.font = "12px sans-serif";
  x.imageSmoothingQuality = "high";
  const sink = new CanvasSink(v);
  let i = 0;
  for await (const f of sink.canvasesAtTimestamps(times)) {
    const X = (i % cols) * (w + 4),
      Y = Math.floor(i / cols) * (h + 17);
    x.fillStyle = "#fff";
    x.fillText(times[i].toFixed(2) + "s", X + 3, Y + 12);
    if (f) x.drawImage(f.canvas, X, Y + 16, w, h);
    i++;
  }
  await save(name, await new Promise((r) => c.toBlob(r, "image/png")));
  const facts = {
    seconds: await inp.computeDuration(),
    size: v.displayWidth + "x" + v.displayHeight,
    video: await v.getCodecParameterString(),
    stats: await v.computePacketStats(),
    sound: a && (await a.getCodecParameterString()) + " " + a.sampleRate + " Hz x" + a.numberOfChannels,
    soundEnds: a && (await a.computeDuration()),
  };
  if (a) {
    const rms = [];
    let peak = 0,
      s = 0,
      n = 0;
    for await (const { buffer: b } of new AudioBufferSink(a).buffers()) {
      const d = b.getChannelData(0);
      for (const q of d) {
        peak = Math.max(peak, Math.abs(q));
        s += q * q;
        if (++n === 24000) {
          rms.push(Math.round(10 * Math.log10(s / n + 1e-9)));
          s = n = 0;
        }
      }
    }
    facts.peak = +peak.toFixed(3);
    facts.loud = rms.join(" ");
  }
  return JSON.stringify(facts);
}
