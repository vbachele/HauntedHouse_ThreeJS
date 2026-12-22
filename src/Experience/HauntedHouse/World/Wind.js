import * as THREE from 'three';
import Experience from '../../Experience.js';

const NOISE_DURATION = 4;

/** Brown noise sounds like a low rumble, closer to wind than white noise. */
function createBrownNoiseBuffer(context)
{
	const buffer = context.createBuffer(1, context.sampleRate * NOISE_DURATION, context.sampleRate);
	const samples = buffer.getChannelData(0);
	let previous = 0;
	for (let i = 0; i < samples.length; i++)
	{
		const white = Math.random() * 2 - 1;
		previous = (previous + 0.02 * white) / 1.02;
		samples[i] = previous * 3.5;
	}
	return buffer;
}

/** Procedural wind sound whose gusts also drive how much the rain slants. */
export default class Wind
{
	constructor()
	{
		this.experience = new Experience();
		this.timer = this.experience.time;
		this.strength = 0;
		this.setSound();
	}

	setSound()
	{
		const context = THREE.AudioContext.getContext();
		this.noise = context.createBufferSource();
		this.noise.buffer = createBrownNoiseBuffer(context);
		this.noise.loop = true;

		this.filter = context.createBiquadFilter();
		this.filter.type = 'bandpass';
		this.filter.Q.value = 0.7;

		this.sound = new THREE.Audio(this.experience.camera.listener);
		this.sound.setNodeSource(this.noise);
		this.sound.setFilter(this.filter);
		this.sound.setVolume(0);
	}

	start()
	{
		this.noise.start();
	}

	/** Slow layered sines give irregular gusts between 0 (calm) and 1 (strong gust). */
	computeStrength(t)
	{
		const slowSwell = Math.sin(t * 0.13) * 0.5 + 0.5;
		const gust = Math.max(0, Math.sin(t * 0.47) * Math.sin(t * 0.31 + 1.3));
		return THREE.MathUtils.clamp(slowSwell * 0.4 + gust * 0.9, 0, 1);
	}

	update()
	{
		this.strength = this.computeStrength(this.timer.elapsed);
		const context = this.filter.context;
		this.filter.frequency.setTargetAtTime(250 + this.strength * 900, context.currentTime, 0.3);
		this.sound.gain.gain.setTargetAtTime(0.08 + this.strength * 0.35, context.currentTime, 0.3);
	}
}
