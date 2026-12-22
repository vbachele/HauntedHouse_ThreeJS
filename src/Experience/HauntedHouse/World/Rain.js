import * as THREE from 'three';
import Experience from "../../Experience";
import { createGlowTexture } from './Moon.js';

const DROP_COUNT = 3000;
const AREA_SIZE = 30;
const AREA_HEIGHT = 20;
const DROP_LENGTH = 0.35;
const FALL_SPEED = 14;
const WIND_DIRECTION = new THREE.Vector2(-1, 0.5).normalize();
const MAX_WIND_SLANT = 0.6;
const SPLASH_COUNT = 400;
const SPLASH_LIFETIME = 0.12;
const HIDDEN_Y = -100;

function wrapInArea(value)
{
	return THREE.MathUtils.euclideanModulo(value + AREA_SIZE / 2, AREA_SIZE) - AREA_SIZE / 2;
}

/** Falling rain streaks coming in waves, splashing on the ground, slanted by the wind. */
export default class Rain
{
	constructor()
	{
		this.experience = new Experience();
		this.scene = this.experience.scene;
		this.ressources = this.experience.ressources;
		this.timer = this.experience.time;
		this.intensity = 1;
		this.nextSplash = 0;
		this.setDrops();
		this.setSplashes();
		this.setSound();
	}

	setDrops()
	{
		this.dropPositions = new Float32Array(DROP_COUNT * 6);
		for (let i = 0; i < DROP_COUNT; i++)
		{
			const i6 = i * 6;
			this.dropPositions[i6] = (Math.random() - 0.5) * AREA_SIZE;
			this.dropPositions[i6 + 1] = Math.random() * AREA_HEIGHT;
			this.dropPositions[i6 + 2] = (Math.random() - 0.5) * AREA_SIZE;
		}
		this.dropGeometry = new THREE.BufferGeometry();
		this.dropGeometry.setAttribute('position', new THREE.BufferAttribute(this.dropPositions, 3));
		this.dropMaterial = new THREE.LineBasicMaterial({
			color: '#9fb4d6',
			transparent: true,
			depthWrite: false,
		});
		this.drops = new THREE.LineSegments(this.dropGeometry, this.dropMaterial);
		this.drops.frustumCulled = false;
		this.scene.add(this.drops);
	}

	setSplashes()
	{
		this.splashPositions = new Float32Array(SPLASH_COUNT * 3).fill(HIDDEN_Y);
		this.splashBirthTimes = new Float32Array(SPLASH_COUNT);
		this.splashGeometry = new THREE.BufferGeometry();
		this.splashGeometry.setAttribute('position', new THREE.BufferAttribute(this.splashPositions, 3));
		this.splashMaterial = new THREE.PointsMaterial({
			color: '#c6d4ee',
			size: 0.08,
			map: createGlowTexture(),
			transparent: true,
			opacity: 0.7,
			depthWrite: false,
		});
		this.splashes = new THREE.Points(this.splashGeometry, this.splashMaterial);
		this.splashes.frustumCulled = false;
		this.scene.add(this.splashes);
	}

	setSound()
	{
		this.sound = new THREE.Audio(this.experience.camera.listener);
		this.sound.setLoop(true);
		this.sound.setBuffer(this.ressources.items.rainSound);
	}

	playSound()
	{
		this.sound.play();
	}

	/** Rain intensity between 0.25 (drizzle) and 1 (downpour), changing over about a minute. */
	computeIntensity(t)
	{
		const wave = Math.sin(t * 0.11) * 0.6 + Math.sin(t * 0.047 + 2) * 0.4;
		return THREE.MathUtils.mapLinear(wave, -1, 1, 0.25, 1);
	}

	spawnSplash(x, z)
	{
		const i3 = this.nextSplash * 3;
		this.splashPositions[i3] = x;
		this.splashPositions[i3 + 1] = 0.03;
		this.splashPositions[i3 + 2] = z;
		this.splashBirthTimes[this.nextSplash] = this.timer.elapsed;
		this.nextSplash = (this.nextSplash + 1) % SPLASH_COUNT;
	}

	updateDrops(windStrength)
	{
		const fall = FALL_SPEED * this.timer.delta;
		const slant = WIND_DIRECTION.clone().multiplyScalar(0.05 + windStrength * MAX_WIND_SLANT);
		const visibleDrops = Math.floor(DROP_COUNT * this.intensity);
		for (let i = 0; i < DROP_COUNT; i++)
		{
			const i6 = i * 6;
			let y = this.dropPositions[i6 + 1] - fall;
			const x = wrapInArea(this.dropPositions[i6] + slant.x * fall);
			const z = wrapInArea(this.dropPositions[i6 + 2] + slant.y * fall);
			if (y < 0)
			{
				y += AREA_HEIGHT;
				if (i < visibleDrops)
					this.spawnSplash(x, z);
			}
			this.dropPositions[i6] = x;
			this.dropPositions[i6 + 1] = y;
			this.dropPositions[i6 + 2] = z;
			this.dropPositions[i6 + 3] = x + slant.x * DROP_LENGTH;
			this.dropPositions[i6 + 4] = y - DROP_LENGTH;
			this.dropPositions[i6 + 5] = z + slant.y * DROP_LENGTH;
		}
		this.dropGeometry.setDrawRange(0, visibleDrops * 2);
		this.dropGeometry.attributes.position.needsUpdate = true;
	}

	hideOldSplashes()
	{
		for (let i = 0; i < SPLASH_COUNT; i++)
		{
			if (this.timer.elapsed - this.splashBirthTimes[i] > SPLASH_LIFETIME)
				this.splashPositions[i * 3 + 1] = HIDDEN_Y;
		}
		this.splashGeometry.attributes.position.needsUpdate = true;
	}

	update(windStrength)
	{
		this.intensity = this.computeIntensity(this.timer.elapsed);
		this.dropMaterial.opacity = 0.2 + this.intensity * 0.2;
		this.sound.setVolume(0.08 + this.intensity * 0.3);
		this.updateDrops(windStrength);
		this.hideOldSplashes();
	}
}
