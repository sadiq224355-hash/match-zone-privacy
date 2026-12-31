"""Synthesises music.wav, sfx.wav and grain.png into public/. Needs only numpy."""
import os, struct, wave, zlib
import numpy as np

SR, DUR = 48000, 21.5
N = int(SR * DUR)
rng = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(__file__), '..', 'public')
music, sfx = np.zeros((N, 2)), np.zeros((N, 2))
send_m, send_s = np.zeros((N, 2)), np.zeros((N, 2))

def tt(d): return np.arange(int(d * SR)) / SR
def env(t, a, d): return np.minimum(t / a, 1) * np.exp(-np.maximum(t - a, 0) / d)
def sweep(f): return np.sin(2 * np.pi * np.cumsum(f) / SR)

def add(bus, x, at, gain=1.0, pan=0.0, send=0.0):
    i = int(at * SR)
    x = x[:max(0, N - i)]
    if x.ndim == 1:
        a = (pan + 1) * np.pi / 4 if np.isscalar(pan) else (pan[:len(x)] + 1) * np.pi / 4
        x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.3
    bus[i:i + len(x)] += x * gain
    if send: (send_m if bus is music else send_s)[i:i + len(x)] += x * gain * send

def band(x, lo, hi):
    X, f = np.fft.rfft(x, axis=0), np.fft.rfftfreq(len(x), 1 / SR)
    w = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * (w if x.ndim == 1 else w[:, None]), len(x), axis=0)

def whoosh(d, f0, f1, peak=0.6, width=0.8):
    """Noise through a moving band: cross-fades fixed bands along the sweep."""
    t = tt(d); u = t / d; n = rng.standard_normal(len(t)); out = np.zeros(len(t))
    cs = np.geomspace(min(f0, f1), max(f0, f1), 9)
    pos = np.log(f0 * (f1 / f0) ** u)
    for c in cs:
        b = band(n, c / 1.4, c * 1.4); b /= b.std() + 1e-9
        out += b * np.exp(-((pos - np.log(c)) / (width * .5)) ** 2)
    e = np.where(u < peak, (u / peak) ** 2.2, ((1 - u) / (1 - peak)) ** 1.6)
    return out * e * .22

def bell(f, d=1.6, parts=((1, 1), (2.76, .45), (5.4, .22), (8.9, .1))):
    t = tt(d)
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * (2.6 + r * 1.1)) for r, a in parts) * np.minimum(t / .002, 1)

def tick(f=2600, d=.05): t = tt(d); return (np.sin(2*np.pi*f*t) + .4*rng.standard_normal(len(t))) * np.exp(-t * 130)
def pop(f=520): t = tt(.16); return sweep(f * (1 + 1.6 * np.exp(-t * 60))) * np.exp(-t * 32)
def boom(d=2.2, f=43): t = tt(d); return np.tanh(1.7 * sweep(f + 95 * np.exp(-t * 22))) * np.exp(-t * 2.3) * np.minimum(t/.002, 1)

# ---- Music: 120 BPM, A minor; every scene change lands on a beat -----------
B = .5
midi = lambda n: 440 * 2 ** ((n - 69) / 12)
CH = [(0, 33, (57, 60, 64, 67)), (3, 29, (57, 60, 65, 69)), (6, 26, (57, 62, 65, 69)),
      (9, 33, (57, 60, 64, 71)), (12, 29, (57, 60, 65, 67)), (15, 31, (59, 62, 67, 71)), (18, 33, (57, 60, 64, 69))]
duck = np.ones(N)
kicks = [k for k in np.arange(3, 18, B) if not 6 <= k < 7.5]
for k in kicks:
    i = int(k * SR); e = 1 - .6 * np.exp(-tt(.4) / .11); duck[i:i+len(e)] *= e[:N-i]
bed = np.zeros((N, 2))
for s, root, notes in CH:
    d = 3.4 if s < 18 else 2.0
    t = tt(d); a = np.minimum(t / .5, 1) * np.minimum((d - t) / .4, 1)
    for j, n in enumerate(notes):
        for det, side in ((-.05, -.7), (.05, .7)):
            f = midi(n + det); x = sum(np.sin(2*np.pi*f*h*t + j) / h ** 1.9 for h in range(1, 7))
            i = int(s * SR); y = (x * a)[:N-i]
            bed[i:i+len(y), 0 if side < 0 else 1] += y * .032; bed[i:i+len(y), 1 if side < 0 else 0] += y * .012
    if s < 18:
        for q in np.arange(s, s + 3, B / 2):
            if q < 1.5: continue
            lvl = .16 if 6 <= q < 7.5 or q < 3 else .3
            t2 = tt(.24); f = midi(root + (12 if round((q - s) / .25) % 4 == 3 else 0))
            x = np.tanh(1.8 * (np.sin(2*np.pi*f*t2) + .35*np.sin(4*np.pi*f*t2))) * env(t2, .006, .11)
            i = int(q * SR); bed[i:i+len(x)] += (x * lvl)[:, None]
music += bed * duck[:, None]
for k in kicks:
    t = tt(.32); add(music, np.tanh(1.5 * sweep(46 + 130 * np.exp(-t * 38))) * np.exp(-t * 11), k, .42)
    add(music, band(rng.standard_normal(int(.06*SR)), 7000, 15000) * np.exp(-tt(.06) * 70), k + B / 2, .16, .2)
for q in np.arange(9, 18, B / 4):
    add(music, band(rng.standard_normal(int(.03*SR)), 8000, 16000) * np.exp(-tt(.03) * 160), q, .06 + .04 * (round(q * 8) % 2), -.3)
for k in np.arange(3.5, 18, 1):
    if 6 <= k < 9: continue
    n = band(rng.standard_normal(int(.2*SR)), 1100, 7000) * np.exp(-tt(.2) * 26); add(music, n, k, .2, 0, .35)
arp = (0, 2, 1, 3, 2, 1, 3, 2)
for s, _, notes in CH[:-1]:
    for i in range(12):
        q = s + i * B / 2
        if q < 1 or 6 <= q < 7.5: continue
        t = tt(.45); f = midi(notes[arp[i % 8]] + 12)
        x = (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t) + .12*np.sin(6*np.pi*f*t)) * env(t, .004, .1)
        add(music, x, q, .085, .5 * (-1) ** i, .6)

# ---- Sound design, timed to the picture ------------------------------------
add(sfx, whoosh(2.6, 150, 600, .85), 0, .35, 0, .3)
add(sfx, whoosh(1.6, 900, 5000, .55), .35, .4, np.linspace(-.8, .8, int(1.6*SR)), .3)
for tr in range(3):
    for i in range(4): add(sfx, tick(2200 + 260 * i + 150 * tr), .6 + tr * .17 + i * .13, .15, -.6 + i * .4, .15)
add(sfx, bell(1760, .8), 1.1, .09, 0, .5)
add(sfx, whoosh(.55, 5000, 350, .85), 2.55, 1.0, 0, .2)
add(sfx, bell(880, 2.4), 3.02, .24, 0, .8); add(sfx, bell(1318.5, 2), 3.04, .1, .3, .8); add(sfx, boom(1.2, 50), 3.0, .4)
add(sfx, whoosh(.75, 700, 6500, .62), 5.55, 1.25, np.linspace(.9, -.9, int(.75*SR)), .25)
add(sfx, boom(2.8, 38), 6.1, .62, 0, .4)
add(sfx, whoosh(.5, 5500, 1200, .5), 8.75, .7, np.linspace(.7, -.7, int(.5*SR)), .15)
for i in range(3): add(sfx, pop(480 + i * 110), 9.5 + i * .5, .42, (1 - i) * .55, .3); add(sfx, tick(3200), 9.5 + i * .5, .16, (1 - i) * .55)
add(sfx, whoosh(.5, 600, 3000, .8), 11.55, .5, 0, .2)
t = tt(2.3); add(sfx, sweep(220 * 2 ** (t / 2.3 * 2)) * (t / 2.3) ** 1.5 * np.minimum((2.3 - t) / .05, 1), 12.3, .07, 0, .6)
for k in (12.25, 12.4, 12.55, 12.8, 13, 13.12, 13.5, 13.6, 14):
    add(sfx, tick(1500, .07), k + .1, .2, rng.uniform(-.2, .7), .15); add(sfx, pop(210), k + .1, .12, .2)
add(sfx, bell(1174.7, 1.2), 14.6, .13, .4, .6)
add(sfx, whoosh(.6, 500, 3500, .6), 14.7, .6, 0, .2)
add(sfx, whoosh(2.4, 500, 7000, .96), 15.3, .42, np.linspace(-.6, .6, int(2.4*SR)), .3)
for i, f in enumerate((1318.5, 1568, 1975.5)): add(sfx, bell(f, 1.4), 16 + i * .5, .17, -.3 + i * .4, .7)
add(sfx, whoosh(.55, 400, 5000, .9), 17.45, .9, 0, .2)
add(sfx, boom(2, 41), 18, .85, 0, .35)
for i, f in enumerate((880, 1318.5, 1760, 2637, 3520)): add(sfx, bell(f, 1.9), 18.02 + i * .05, .1, -.6 + i * .3, 1)

def reverb(x, d=2.2):
    t = tt(d); ir = rng.standard_normal((len(t), 2)) * np.exp(-t * 3.4)[:, None]
    ir = band(ir, 250, 6500); ir[:int(.012*SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
    L = N + len(t)
    return np.fft.irfft(np.fft.rfft(x, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[:N]
music += reverb(send_m) * .5; sfx += reverb(send_s) * .55

T = np.arange(N) / SR
fade = np.clip((21.4 - T) / 1.4, 0, 1) ** 1.3
music *= (np.clip(T / .8, 0, 1) * fade)[:, None]; sfx *= fade[:, None]
g = .86 / np.abs(np.tanh((music + sfx) * 1.25)).max()
for name, x in (('music', music), ('sfx', sfx)):
    x = np.tanh(x * 1.25) * g * .8
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())

# Neutral grey noise tile
W, H = 1216, 768
px = np.clip(rng.normal(128, 50, (H, W)), 0, 255).astype(np.uint8)
raw = b''.join(b'\0' + r.tobytes() for r in px)
ch = lambda k, d: struct.pack('>I', len(d)) + k + d + struct.pack('>I', zlib.crc32(k + d))
open(os.path.join(OUT, 'grain.png'), 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', W, H, 8, 0, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw, 9)) + ch(b'IEND', b''))
