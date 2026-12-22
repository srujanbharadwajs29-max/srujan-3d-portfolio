/**
 * Pure Web Audio API mechanical sound synthesizer for the vault door intro.
 * Respects browser autoplay rules: starts muted on initial page load until
 * the first user gesture unlocks AudioContext, and remembers the user's
 * unmuted choice across REPLAY VAULT.
 */
class VaultAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private muted = true
  private ambientOsc: OscillatorNode | null = null
  private ambientGain: GainNode | null = null
  private ambientFilter: BiquadFilterNode | null = null

  private ensureContext(): AudioContext | null {
    if (this.muted) return null
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        if (!AudioCtx) return null
        this.ctx = new AudioCtx()

        const compressor = this.ctx.createDynamicsCompressor()
        compressor.threshold.setValueAtTime(-18, this.ctx.currentTime)
        compressor.knee.setValueAtTime(10, this.ctx.currentTime)
        compressor.ratio.setValueAtTime(4, this.ctx.currentTime)
        compressor.attack.setValueAtTime(0.004, this.ctx.currentTime)
        compressor.release.setValueAtTime(0.16, this.ctx.currentTime)

        this.masterGain = this.ctx.createGain()
        this.masterGain.gain.setValueAtTime(0.95, this.ctx.currentTime)
        this.masterGain.connect(compressor)
        compressor.connect(this.ctx.destination)
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume()
      }
      return this.ctx
    } catch {
      return null
    }
  }

  private withReadyContext(fn: (ctx: AudioContext, now: number) => void) {
    const ctx = this.ensureContext()
    if (!ctx) return
    if (ctx.state === 'running') {
      fn(ctx, ctx.currentTime + 0.01)
    } else {
      ctx
        .resume()
        .then(() => {
          if (!this.muted && this.ctx && this.ctx.state === 'running') {
            fn(this.ctx, this.ctx.currentTime + 0.015)
          }
        })
        .catch(() => {
          // Browser blocked audio resume
        })
    }
  }

  private getDest(ctx: AudioContext): AudioNode {
    return this.masterGain ?? ctx.destination
  }

  public isMuted() {
    return this.muted
  }

  public getState(): string {
    return this.ctx?.state ?? 'uninitialized'
  }

  public setMuted(muted: boolean) {
    this.muted = muted
    if (muted) {
      if (this.ambientGain && this.ctx) {
        this.ambientGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08)
      }
      return
    }
    // Create/resume synchronously inside user click gesture
    this.ensureContext()
    this.startAmbience()
    this.playUnlockChime()
  }

  /** Clear audible mechanical confirmation chime when user enables sound. */
  public playUnlockChime() {
    this.withReadyContext((ctx, now) => {
      // Crisp servo engagement + rising confirmation tone
      const osc = ctx.createOscillator()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(320, now)
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.14)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.28, now + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24)

      osc.connect(gain)
      gain.connect(this.getDest(ctx))
      osc.start(now)
      osc.stop(now + 0.26)
    })
  }

  /** Subtle deep mechanical room ambience hum. */
  public startAmbience() {
    this.withReadyContext((ctx, now) => {
      if (this.ambientOsc && this.ambientGain) {
        this.ambientGain.gain.setTargetAtTime(0.11, now, 0.22)
        return
      }
      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(58, now)

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(160, now)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.linearRampToValueAtTime(0.11, now + 0.3)

      osc.connect(filter)
      filter.connect(gain)
      gain.connect(this.getDest(ctx))
      osc.start(now)

      this.ambientOsc = osc
      this.ambientFilter = filter
      this.ambientGain = gain
    })
  }

  /** Crisp metallic ratchet tick for individual bolts and nuts spinning. */
  public playBoltTick(pitchScale = 1) {
    this.withReadyContext((ctx, now) => {
      const osc = ctx.createOscillator()
      osc.type = 'square'
      osc.frequency.setValueAtTime(680 * pitchScale, now)
      osc.frequency.exponentialRampToValueAtTime(210 * pitchScale, now + 0.07)

      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(1800 * pitchScale, now)
      filter.Q.setValueAtTime(3.0, now)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.28, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085)

      osc.connect(filter)
      filter.connect(gain)
      gain.connect(this.getDest(ctx))
      osc.start(now)
      osc.stop(now + 0.095)
    })
  }

  /** Heavy interlocking gear clank & servo pulse. */
  public playGearEngage(intensity = 1) {
    this.withReadyContext((ctx, now) => {
      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(160, now)
      osc.frequency.exponentialRampToValueAtTime(64, now + 0.24)

      const overtone = ctx.createOscillator()
      overtone.type = 'triangle'
      overtone.frequency.setValueAtTime(320, now)
      overtone.frequency.exponentialRampToValueAtTime(128, now + 0.18)

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(760, now)
      filter.frequency.exponentialRampToValueAtTime(190, now + 0.26)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.32 * intensity, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)

      osc.connect(filter)
      overtone.connect(filter)
      filter.connect(gain)
      gain.connect(this.getDest(ctx))
      osc.start(now)
      overtone.start(now)
      osc.stop(now + 0.3)
      overtone.stop(now + 0.3)
    })
  }

  /** Pressurized hydraulic hiss for locking rods & pistons retracting. */
  public playHydraulicRetract(duration = 1.2) {
    this.withReadyContext((ctx, now) => {
      const bufferSize = Math.floor(ctx.sampleRate * duration)
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1
      }

      const noise = ctx.createBufferSource()
      noise.buffer = buffer

      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(1050, now)
      filter.frequency.exponentialRampToValueAtTime(2900, now + duration * 0.45)
      filter.frequency.exponentialRampToValueAtTime(620, now + duration)
      filter.Q.setValueAtTime(1.4, now)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.32, now + 0.14)
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

      noise.connect(filter)
      filter.connect(gain)
      gain.connect(this.getDest(ctx))
      noise.start(now)
      noise.stop(now + duration)
    })
    this.playGearEngage(1.2)
  }

  /** Massive steel hinge groan as the vault door swings open. */
  public playDoorSwing(duration = 2.0) {
    this.withReadyContext((ctx, now) => {
      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(98, now)
      osc.frequency.linearRampToValueAtTime(72, now + duration * 0.65)
      osc.frequency.exponentialRampToValueAtTime(52, now + duration)

      const mid = ctx.createOscillator()
      mid.type = 'triangle'
      mid.frequency.setValueAtTime(196, now)
      mid.frequency.exponentialRampToValueAtTime(104, now + duration)

      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(340, now)
      filter.frequency.linearRampToValueAtTime(560, now + duration * 0.4)
      filter.frequency.exponentialRampToValueAtTime(160, now + duration)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.38, now + 0.25)
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

      osc.connect(filter)
      mid.connect(filter)
      filter.connect(gain)
      gain.connect(this.getDest(ctx))
      osc.start(now)
      mid.start(now)
      osc.stop(now + duration + 0.05)
      mid.stop(now + duration + 0.05)
    })
  }

  /** Cute futuristic servo chirp when user clicks an interactive 3D robot. */
  public playRobotChirp() {
    this.withReadyContext((ctx, now) => {
      const notes = [660, 990, 1320]
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq * 0.9, now + i * 0.055)
        osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + i * 0.055 + 0.07)

        const gain = ctx.createGain()
        gain.gain.setValueAtTime(0.001, now + i * 0.055)
        gain.gain.linearRampToValueAtTime(0.18, now + i * 0.055 + 0.015)
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.11)

        osc.connect(gain)
        gain.connect(this.getDest(ctx))
        osc.start(now + i * 0.055)
        osc.stop(now + i * 0.055 + 0.12)
      })
    })
  }

  /** Pressurized aerosol mist spray hiss synchronized with Valkyrie-01 smoke writing. */
  public playSmokeSpray(duration = 4.2) {
    this.withReadyContext((ctx, now) => {
      const bufferSize = Math.floor(ctx.sampleRate * duration)
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1
      }

      const noise = ctx.createBufferSource()
      noise.buffer = buffer

      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.setValueAtTime(1.1, now)
      // Gentle rhythmic modulation as robot sweeps across both lines
      filter.frequency.setValueAtTime(1600, now)
      filter.frequency.linearRampToValueAtTime(2800, now + duration * 0.25)
      filter.frequency.linearRampToValueAtTime(1200, now + duration * 0.45)
      filter.frequency.linearRampToValueAtTime(2900, now + duration * 0.72)
      filter.frequency.exponentialRampToValueAtTime(900, now + duration)

      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.linearRampToValueAtTime(0.14, now + 0.12)
      gain.gain.setValueAtTime(0.13, now + duration * 0.42)
      gain.gain.linearRampToValueAtTime(0.05, now + duration * 0.48)
      gain.gain.linearRampToValueAtTime(0.14, now + duration * 0.54)
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

      noise.connect(filter)
      filter.connect(gain)
      gain.connect(this.getDest(ctx))
      noise.start(now)
      noise.stop(now + duration)
    })
  }

  /** Synthesized 2-second laser-beam vs pressurized-spray battle clash sound effect. */
  public playBattleClash(duration = 2.1) {
    this.withReadyContext((ctx, now) => {
      // 1. KUKA-X6 pulsing energy laser hum
      const laser = ctx.createOscillator()
      laser.type = 'sawtooth'
      laser.frequency.setValueAtTime(190, now)
      laser.frequency.linearRampToValueAtTime(420, now + 0.35)
      laser.frequency.setValueAtTime(360, now + duration * 0.65)
      laser.frequency.exponentialRampToValueAtTime(110, now + duration)

      const laserFilter = ctx.createBiquadFilter()
      laserFilter.type = 'bandpass'
      laserFilter.frequency.setValueAtTime(920, now)
      laserFilter.Q.setValueAtTime(2.6, now)

      const laserGain = ctx.createGain()
      laserGain.gain.setValueAtTime(0.001, now)
      laserGain.gain.linearRampToValueAtTime(0.24, now + 0.12)
      laserGain.gain.setValueAtTime(0.22, now + duration * 0.72)
      laserGain.gain.exponentialRampToValueAtTime(0.001, now + duration)

      laser.connect(laserFilter)
      laserFilter.connect(laserGain)
      laserGain.connect(this.getDest(ctx))
      laser.start(now)
      laser.stop(now + duration + 0.04)

      // 2. Valkyrie-01 high-pressure mist spray + steam crackle clash
      const bufSize = Math.floor(ctx.sampleRate * duration)
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate)
      const data = buf.getChannelData(0)
      for (let i = 0; i < bufSize; i++) {
        data[i] = Math.random() * 2 - 1
      }
      const noise = ctx.createBufferSource()
      noise.buffer = buf

      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.setValueAtTime(2100, now)
      bp.frequency.linearRampToValueAtTime(3200, now + duration * 0.45)
      bp.frequency.exponentialRampToValueAtTime(750, now + duration)
      bp.Q.setValueAtTime(1.1, now)

      const nGain = ctx.createGain()
      nGain.gain.setValueAtTime(0.001, now)
      nGain.gain.linearRampToValueAtTime(0.26, now + 0.18)
      nGain.gain.setValueAtTime(0.24, now + duration * 0.7)
      nGain.gain.exponentialRampToValueAtTime(0.001, now + duration)

      noise.connect(bp)
      bp.connect(nGain)
      nGain.connect(this.getDest(ctx))
      noise.start(now)
      noise.stop(now + duration)

      // 3. Impact shockwave thump right when beams collide
      const boom = ctx.createOscillator()
      boom.type = 'sine'
      boom.frequency.setValueAtTime(140, now + 0.45)
      boom.frequency.exponentialRampToValueAtTime(38, now + 0.95)
      const boomGain = ctx.createGain()
      boomGain.gain.setValueAtTime(0.001, now + 0.45)
      boomGain.gain.linearRampToValueAtTime(0.36, now + 0.49)
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0)
      boom.connect(boomGain)
      boomGain.connect(this.getDest(ctx))
      boom.start(now + 0.45)
      boom.stop(now + 1.02)
    })
  }

  /** Bright cinematic white-light portal crescendo. */
  public playLightReveal() {
    this.withReadyContext((ctx, now) => {
      const freqs = [196, 293.66, 392, 587.33, 783.99]
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator()
        osc.type = idx < 2 ? 'sawtooth' : 'sine'
        osc.frequency.setValueAtTime(f * 0.78, now + idx * 0.04)
        osc.frequency.exponentialRampToValueAtTime(f, now + 0.6 + idx * 0.04)

        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(3400, now)
        filter.frequency.exponentialRampToValueAtTime(520, now + 2.0)

        const gain = ctx.createGain()
        gain.gain.setValueAtTime(0.0001, now + idx * 0.04)
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.16, now + 0.26 + idx * 0.04)
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 2.1)

        osc.connect(filter)
        filter.connect(gain)
        gain.connect(this.getDest(ctx))
        osc.start(now + idx * 0.04)
        osc.stop(now + 2.2)
      })

      if (this.ambientGain && this.ambientFilter) {
        this.ambientGain.gain.setTargetAtTime(0, now + 0.4, 0.3)
      }
    })
  }

  public dispose() {
    try {
      if (this.ambientOsc) {
        this.ambientOsc.stop()
        this.ambientOsc.disconnect()
      }
      if (this.ctx) {
        void this.ctx.close()
      }
    } catch {
      // ignore teardown errors
    } finally {
      this.ambientOsc = null
      this.ambientGain = null
      this.ambientFilter = null
      this.masterGain = null
      this.ctx = null
    }
  }
}

export const vaultAudio = new VaultAudioEngine()
