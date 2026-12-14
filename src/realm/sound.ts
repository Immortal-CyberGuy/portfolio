// The fifth and ninth recur in the gate and selection cues, over a low D.
const D = 73.416;

function createSpace(ctx: AudioContext) {
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // Two dark, slightly unequal echoes. Keep the feedback well below unity.
  const room = ctx.createGain();
  room.gain.value = 0.36;
  for (const [time, pan] of [
    [0.287, -0.79],
    [0.431, 0.79],
  ]) {
    const delay = ctx.createDelay();
    delay.delayTime.value = time;
    const filter = ctx.createBiquadFilter();
    filter.frequency.value = 1900;
    filter.Q.value = 0.25;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.49;
    const stereo = ctx.createStereoPanner();
    stereo.pan.value = pan;
    room.connect(delay).connect(filter).connect(stereo).connect(master);
    filter.connect(feedback).connect(delay);
  }

  function motion(param: AudioParam, rate: number, range: number) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = rate;
    depth.gain.value = range;
    lfo.connect(depth).connect(param);
    lfo.start();
  }

  function voice(pan: number) {
    const gain = ctx.createGain();
    const stereo = ctx.createStereoPanner();
    stereo.pan.value = pan;
    gain.connect(stereo).connect(master);
    stereo.connect(room);
    return gain;
  }

  // The upper partials breathe independently. The lowest octave stays centred.
  for (const [ratio, level, pan, rate] of [
    [0.5, 0.055, 0, 0.041],
    [1, 0.054, -0.05, 0.061],
    [1.499, 0.034, 0.24, 0.033],
    [2.003, 0.024, -0.38, 0.073],
    [3.002, 0.016, 0.56, 0.049],
    [4.497, 0.008, -0.65, 0.027],
    [4.76, 0.003, 0.68, 0.019],
  ]) {
    const osc = ctx.createOscillator();
    const amp = voice(pan);
    amp.gain.value = level;
    osc.frequency.value = D * ratio;
    motion(amp.gain, rate, level * 0.82);
    motion(osc.detune, rate * 1.37, 3);
    osc.connect(amp);
    osc.start();
  }

  const air = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const samples = air.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  function wind(hz: number, pan: number) {
    const noise = ctx.createBufferSource();
    noise.buffer = air;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.4;
    filter.frequency.value = hz;
    const amp = voice(pan);
    noise.connect(filter).connect(amp);
    noise.start();
    return { noise, filter, amp };
  }
  const hush = wind(330, -0.16);
  hush.amp.gain.value = 0.083;
  motion(hush.filter.frequency, 0.045, 185);

  function note(
    start: number,
    ratio: number,
    level: number,
    attack: number,
    decay: number,
    pan: number,
    from = ratio,
  ) {
    const osc = ctx.createOscillator();
    const amp = voice(pan);
    const peak = start + attack;
    const end = peak + decay;
    osc.frequency.setValueAtTime(D * from, start);
    osc.frequency.exponentialRampToValueAtTime(D * ratio, peak + decay * 0.24);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(level, peak);
    amp.gain.exponentialRampToValueAtTime(0.00001, end);
    osc.connect(amp);
    osc.start(start);
    osc.stop(end);
  }

  return {
    master,
    enter() {
      const t = ctx.currentTime;
      // Stone parting, air drawn through the opening, then a high glass tail.
      note(t, 0.48, 0.17, 0.08, 4.2, 0, 1.34);
      note(t, 1, 0.08, 0.46, 3.5, 0.15, 0.54);
      const gust = wind(95, 0);
      gust.filter.frequency.exponentialRampToValueAtTime(1350, t + 1.44);
      gust.filter.frequency.exponentialRampToValueAtTime(140, t + 3.6);
      gust.amp.gain.setValueAtTime(0, t);
      gust.amp.gain.linearRampToValueAtTime(0.28, t + 1.45);
      gust.amp.gain.exponentialRampToValueAtTime(0.00001, t + 4);
      gust.noise.stop(t + 4);
      note(t + 0.18, 3, 0.04, 1.13, 4.25, -0.48, 2.88);
      note(t + 0.53, 4.5, 0.026, 1.07, 4.5, 0.41, 4.32);
      note(t + 1.46, 8.01, 0.025, 0.055, 3.96, -0.22);
      note(t + 1.63, 12, 0.011, 0.02, 2.71, 0.5);
    },
    select() {
      const t = ctx.currentTime;
      note(t, 6, 0.029, 0.012, 1.08, -0.19);
      note(t + 0.025, 9.02, 0.013, 0.018, 0.81, 0.23);
      note(t, 15.97, 0.005, 0.003, 0.35, 0.1);
    },
  };
}

export class RealmSound {
  private ctx?: AudioContext;
  private space?: ReturnType<typeof createSpace>;
  private enabled = false;
  private disposed = false;
  private lastChime = -1;
  private pauseTimer?: number;

  private sync = async () => {
    const ctx = this.ctx;
    const gain = this.space?.master.gain;
    if (!ctx || !gain || this.disposed) return;
    window.clearTimeout(this.pauseTimer);
    const play = this.enabled && !document.hidden;
    gain.cancelScheduledValues(ctx.currentTime);
    gain.setTargetAtTime(play ? 0.62 : 0, ctx.currentTime, play ? 0.38 : 0.032);
    if (play) {
      try {
        await ctx.resume();
      } catch {
        this.enabled = false;
      }
    } else {
      this.pauseTimer = window.setTimeout(() => {
        if (!this.enabled || document.hidden)
          void ctx.suspend().catch(() => {});
      }, 220);
    }
  };

  async toggle(): Promise<boolean> {
    if (this.disposed || typeof AudioContext === "undefined") return false;
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
        this.space = createSpace(this.ctx);
        document.addEventListener("visibilitychange", this.sync);
      } catch {
        this.dispose();
        return false;
      }
    }
    this.enabled = !this.enabled;
    await this.sync();
    return this.enabled;
  }

  enter(): void {
    if (this.enabled && !document.hidden) this.space?.enter();
  }

  select(): void {
    if (!this.enabled || !this.ctx || document.hidden) return;
    const t = this.ctx.currentTime;
    if (t - this.lastChime < 0.13) return;
    this.lastChime = t;
    this.space?.select();
  }

  dispose(): void {
    this.disposed = true;
    this.enabled = false;
    if (!this.ctx) return;
    window.clearTimeout(this.pauseTimer);
    document.removeEventListener("visibilitychange", this.sync);
    void this.ctx.close().catch(() => {});
    this.ctx = undefined;
    this.space = undefined;
  }
}
