#!/usr/bin/env python3
"""Generate procedural 22s cinematic soundtrack, SFX, and Indonesian dialogue."""

import math
import os
import random
import struct
import subprocess
import wave

SAMPLE_RATE = 44100
DURATION = 22.0
NUM_SAMPLES = int(SAMPLE_RATE * DURATION)
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "audio")


def clamp(v: float, lo: float = -1.0, hi: float = 1.0) -> float:
    return lo if v < lo else (hi if v > hi else v)


def midi_to_hz(note: float) -> float:
    return 440.0 * (2.0 ** ((note - 69.0) / 12.0))


def smoothstep(a: float, b: float, x: float) -> float:
    if x <= a:
        return 0.0
    if x >= b:
        return 1.0
    t = (x - a) / (b - a)
    return t * t * (3.0 - 2.0 * t)


def add_mono(buf_l, buf_r, start_s: float, samples, gain_l=1.0, gain_r=1.0):
    i0 = int(start_s * SAMPLE_RATE)
    n = len(samples)
    for k in range(n):
        idx = i0 + k
        if 0 <= idx < NUM_SAMPLES:
            v = samples[k]
            buf_l[idx] += v * gain_l
            buf_r[idx] += v * gain_r


def synth_kick(dur=0.28, start_hz=155.0, end_hz=38.0, drive=1.8):
    n = int(dur * SAMPLE_RATE)
    out = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = end_hz + (start_hz - end_hz) * math.exp(-t * 24.0)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        env = math.exp(-t * 12.5)
        click = math.exp(-t * 180.0) * 0.45
        s = math.tanh((math.sin(phase) * env + click) * drive)
        out[i] = s
    return out


def synth_snare(dur=0.19, seed=1):
    rng = random.Random(seed)
    n = int(dur * SAMPLE_RATE)
    out = [0.0] * n
    prev = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = rng.uniform(-1.0, 1.0)
        hp = noise - 0.85 * prev
        prev = noise
        body = math.sin(2.0 * math.pi * (180.0 - 60.0 * t) * t) * math.exp(-t * 32.0)
        env = math.exp(-t * 22.0)
        out[i] = math.tanh((hp * 0.85 * env + body * 0.55) * 1.4)
    return out


def synth_hat(dur=0.055, seed=2):
    rng = random.Random(seed)
    n = int(dur * SAMPLE_RATE)
    out = [0.0] * n
    p1 = 0.0
    p2 = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        x = rng.uniform(-1.0, 1.0)
        hp = x - 0.92 * p1
        p1 = x
        hp2 = hp - 0.7 * p2
        p2 = hp
        out[i] = hp2 * math.exp(-t * 70.0) * 0.55
    return out


def synth_whoosh(dur=1.2, f_lo=180.0, f_hi=1400.0, peak_pos=0.65, seed=10):
    rng = random.Random(seed)
    n = int(dur * SAMPLE_RATE)
    out = [0.0] * n
    lp = 0.0
    for i in range(n):
        u = i / max(1, n - 1)
        env = math.sin(math.pi * (u ** (math.log(0.5) / math.log(max(0.05, peak_pos))))) ** 1.6
        cutoff = f_lo + (f_hi - f_lo) * (u if u < peak_pos else max(0.2, 1.2 - u))
        alpha = min(0.95, 2.0 * math.pi * cutoff / SAMPLE_RATE)
        noise = rng.uniform(-1.0, 1.0)
        lp = lp + alpha * (noise - lp)
        out[i] = lp * env
    return out


def synth_impact_boom(dur=2.6, seed=42):
    rng = random.Random(seed)
    n = int(dur * SAMPLE_RATE)
    out = [0.0] * n
    phase = 0.0
    lp = 0.0
    lp2 = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 28.0 + 135.0 * math.exp(-t * 14.0)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        sub = math.sin(phase) * math.exp(-t * 2.1)

        noise = rng.uniform(-1.0, 1.0)
        alpha = min(0.9, 2.0 * math.pi * (1600.0 * math.exp(-t * 3.2) + 90.0) / SAMPLE_RATE)
        lp = lp + alpha * (noise - lp)
        lp2 = lp2 + 0.14 * (noise - lp2)
        burst = lp * math.exp(-t * 4.5) * 0.95 + lp2 * math.exp(-t * 1.4) * 0.65

        crack = 0.0
        if t < 0.9:
            # Scattered rock crackle transients
            if rng.random() < 0.012 * math.exp(-t * 2.5):
                crack = rng.uniform(-1.0, 1.0) * 1.8
        raw = sub * 1.15 + burst + crack
        out[i] = math.tanh(raw * 1.65)
    return out


def synth_parry_clang(dur=1.9, seed=99):
    rng = random.Random(seed)
    n = int(dur * SAMPLE_RATE)
    out = [0.0] * n
    ratios = [1.0, 1.51, 2.38, 3.17, 4.42]
    base = 520.0
    phase_sub = 0.0
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        phase_sub += 2.0 * math.pi * (34.0 + 190.0 * math.exp(-t * 20.0)) / SAMPLE_RATE
        sub = math.sin(phase_sub) * math.exp(-t * 3.8)
        ring = 0.0
        for idx, r in enumerate(ratios):
            ring += math.sin(2.0 * math.pi * base * r * t) * math.exp(-t * (5.2 + idx * 1.8)) / (idx + 1)
        noise = rng.uniform(-1.0, 1.0)
        lp = lp + 0.35 * (noise - lp)
        gust = (noise - lp * 0.6) * math.exp(-t * 2.3) * 0.8
        shock = math.tanh((sub * 1.1 + ring * 0.85 + gust) * 1.9)
        out[i] = shock
    return out


def generate_tts(text: str, out_wav: str, pitch: int, speed: int):
    raw_wav = out_wav.replace(".wav", "_raw.wav")
    subprocess.run(
        ["espeak-ng", "-v", "id", "-p", str(pitch), "-s", str(speed), "-a", "190", "-w", raw_wav, text],
        check=True,
    )
    # Polish with FFmpeg: mono->44.1kHz, gentle presence EQ, compression, subtle slap echo
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", raw_wav,
            "-af",
            "highpass=f=95,lowpass=f=5200,equalizer=f=240:width_type=o:width=1.2:g=3,"
            "equalizer=f=2600:width_type=o:width=1.2:g=2.5,"
            "acompressor=threshold=-16dB:ratio=3.5:attack=10:release=120,"
            "aecho=0.8:0.5:45:0.18",
            "-ar", str(SAMPLE_RATE), "-ac", "1", "-c:a", "pcm_s16le", out_wav,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    os.remove(raw_wav)


def load_wav_mono(path: str):
    with wave.open(path, "rb") as wf:
        frames = wf.readframes(wf.getnframes())
    count = len(frames) // 2
    vals = struct.unpack(f"<{count}h", frames)
    return [v / 32768.0 for v in vals]


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    buf_l = [0.0] * NUM_SAMPLES
    buf_r = [0.0] * NUM_SAMPLES

    # 1. Generate Indonesian TTS dialogue clips
    d1_path = os.path.join(OUT_DIR, "dialogue_1.wav")
    d2_path = os.path.join(OUT_DIR, "dialogue_2.wav")
    generate_tts("Aku yang kesana, atau aku yang harus menyeret mu kesini?", d1_path, pitch=26, speed=145)
    generate_tts("Tidak usah repot-repot, aku datang padamu!", d2_path, pitch=44, speed=158)
    d1 = load_wav_mono(d1_path)
    d2 = load_wav_mono(d2_path)
    print(f"Dialogue 1 duration: {len(d1)/SAMPLE_RATE:.2f}s")
    print(f"Dialogue 2 duration: {len(d2)/SAMPLE_RATE:.2f}s")

    # 2. Tense intro ambient drone (0.0s - 6.5s)
    rng = random.Random(7)
    wind_lp = 0.0
    for i in range(int(6.8 * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        env = smoothstep(0.0, 0.7, t) * (1.0 - smoothstep(5.9, 6.6, t))
        drone = (
            math.sin(2.0 * math.pi * 36.71 * t) * 0.35
            + math.sin(2.0 * math.pi * 55.0 * t + 0.3 * math.sin(2.0 * math.pi * 0.35 * t)) * 0.18
            + math.sin(2.0 * math.pi * 73.42 * t) * 0.10
        )
        wind_lp = wind_lp + 0.015 * (rng.uniform(-1.0, 1.0) - wind_lp)
        v = (drone + wind_lp * 0.55) * env * 0.55
        buf_l[i] += v * 0.96
        buf_r[i] += v * 1.04

    # 3. Music explosion! Starts hard at 6.2s ("musik menderu cepat dan kuat")
    music_start = 6.2
    music_end = 21.8
    bpm = 152.0
    beat_dur = 60.0 / bpm
    step_dur = beat_dur / 4.0  # 16th notes

    # Driving bass/brass chord progression in D Phrygian/minor (D2, Eb2, D2, C2, Bb1, C2)
    chord_roots = [38, 38, 39, 38, 36, 38, 34, 36]
    kick = synth_kick(0.28, 165.0, 38.0, 2.0)
    snare = synth_snare(0.19, seed=11)
    hat = synth_hat(0.055, seed=22)

    # Rhythmic percussion grid
    t_step = music_start
    step_idx = 0
    while t_step < music_end - 1.2:
        in_bar = step_idx % 16
        # Heavy ramp right at 6.2s
        intensity = smoothstep(music_start, music_start + 0.45, t_step)
        # Drop slightly during impact dust suspense (12.7s - 14.2s) then EXPLODE higher at 14.5s - 19.8s
        if 12.6 < t_step < 14.2:
            intensity *= 0.45
        elif 14.5 <= t_step <= 19.8:
            intensity *= 1.18
        elif t_step > 19.8:
            intensity *= 1.0 - smoothstep(19.8, 21.2, t_step)

        if in_bar in (0, 6, 8, 10, 14):
            add_mono(buf_l, buf_r, t_step, kick, 0.42 * intensity, 0.42 * intensity)
        if in_bar in (4, 12):
            add_mono(buf_l, buf_r, t_step, snare, 0.30 * intensity, 0.28 * intensity)
        if in_bar % 2 == 0 or (t_step >= 14.8 and t_step <= 19.2):
            pan = 0.85 if (step_idx % 2 == 0) else 1.15
            add_mono(buf_l, buf_r, t_step, hat, 0.14 * intensity * pan, 0.14 * intensity * (2.0 - pan))

        t_step += step_dur
        step_idx += 1

    # Continuous aggressive saw-bass & brass stabs
    m_i0 = int(music_start * SAMPLE_RATE)
    m_i1 = int(music_end * SAMPLE_RATE)
    p_bass = 0.0
    p_lead1 = 0.0
    p_lead2 = 0.0
    for i in range(m_i0, min(NUM_SAMPLES, m_i1)):
        t = i / SAMPLE_RATE
        rel = t - music_start
        bar = int(rel / (beat_dur * 4.0))
        beat_pos = (rel % step_dur) / step_dur
        root_midi = chord_roots[bar % len(chord_roots)]
        # Fast 16th-note octave pulse
        sub_step = int(rel / step_dur) % 4
        bass_note = root_midi + (12 if sub_step == 3 else 0)
        f_bass = midi_to_hz(bass_note)
        p_bass += 2.0 * math.pi * f_bass / SAMPLE_RATE
        saw = 2.0 * ((p_bass / (2.0 * math.pi)) % 1.0) - 1.0
        pulse_env = 0.45 + 0.55 * math.exp(-beat_pos * 4.2)
        bass_v = math.tanh((saw * 0.7 + math.sin(p_bass) * 0.85) * 1.9) * pulse_env

        # Power-chord brass swells
        f_l1 = midi_to_hz(root_midi + 24)
        f_l2 = midi_to_hz(root_midi + 31)  # fifth
        p_lead1 += 2.0 * math.pi * f_l1 / SAMPLE_RATE
        p_lead2 += 2.0 * math.pi * f_l2 / SAMPLE_RATE
        bar_u = (rel % (beat_dur * 2.0)) / (beat_dur * 2.0)
        brass_env = math.exp(-bar_u * 2.8) * 0.55 + 0.15
        brass_v = (
            math.tanh((math.sin(p_lead1) + 0.45 * math.sin(2 * p_lead1) + 0.25 * math.sin(3 * p_lead1)) * 1.3)
            + 0.7 * math.tanh((math.sin(p_lead2) + 0.4 * math.sin(2 * p_lead2)) * 1.2)
        ) * brass_env * 0.34

        # Duck slightly under Char 2 dialogue (7.0 - 10.7s) so speech cuts through
        duck = 0.50 if (6.95 <= t <= 10.75) else 1.0
        env = smoothstep(music_start, music_start + 0.30, t) * (1.0 - smoothstep(19.9, 21.8, t)) * duck
        if 12.6 < t < 14.0:
            env *= 0.48
        if 17.3 <= t <= 19.6:
            env *= 1.22

        buf_l[i] += (bass_v * 0.22 + brass_v * 0.20) * env
        buf_r[i] += (bass_v * 0.22 + brass_v * 0.22) * env

    # Dramatic orchestral hit right at 6.2s
    add_mono(buf_l, buf_r, 6.2, synth_impact_boom(1.4, seed=55), 0.42, 0.42)

    # 4. Dialogue placement (boosted clear above music)
    add_mono(buf_l, buf_r, 1.50, d1, 0.94, 0.94)
    add_mono(buf_l, buf_r, 7.05, d2, 0.94, 0.94)

    # 5. SFX choreography
    # Jump leap whoosh (10.9s - 12.6s)
    add_mono(buf_l, buf_r, 10.9, synth_whoosh(1.75, 220.0, 1650.0, 0.72, seed=31), 0.55, 0.48)
    # Massive 5m ground crash + cracking rock + dust boom (12.6s)
    add_mono(buf_l, buf_r, 12.6, synth_impact_boom(2.7, seed=42), 0.92, 0.92)
    # Dust dash burst (15.1s - 16.9s)
    add_mono(buf_l, buf_r, 15.1, synth_whoosh(1.8, 300.0, 2100.0, 0.78, seed=61), 0.45, 0.58)
    # Fast punch whip (16.95s - 17.42s)
    add_mono(buf_l, buf_r, 16.95, synth_whoosh(0.46, 520.0, 3200.0, 0.85, seed=71), 0.62, 0.45)
    # Explosive PARRY clang + shockwave blowing away dust! (17.4s)
    add_mono(buf_l, buf_r, 17.4, synth_parry_clang(2.1, seed=99), 0.95, 0.95)
    add_mono(buf_l, buf_r, 17.42, synth_whoosh(1.4, 2400.0, 380.0, 0.18, seed=88), 0.52, 0.52)

    # 6. Soft limiter + write stereo WAV
    peak = max(max(abs(x) for x in buf_l), max(abs(x) for x in buf_r), 1e-6)
    scale = 0.92 / max(1.0, peak)
    out_wav = os.path.join(OUT_DIR, "fight_audio.wav")
    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for i in range(NUM_SAMPLES):
            l = int(clamp(math.tanh(buf_l[i] * scale * 1.05)) * 32767)
            r = int(clamp(math.tanh(buf_r[i] * scale * 1.05)) * 32767)
            frames += struct.pack("<hh", l, r)
        wf.writeframes(frames)

    print(f"Wrote {out_wav} ({DURATION:.1f}s, stereo {SAMPLE_RATE}Hz)")


if __name__ == "__main__":
    main()
