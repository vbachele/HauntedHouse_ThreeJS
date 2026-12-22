import * as THREE from 'three';
import Experience from '../../Experience';
import { createGlowTexture } from './Moon.js';

const GHOSTS = [
	{ color: '#ff3cff', radius: () => 4, angularSpeed: 0.5, height: (t) => Math.sin(t * 3) },
	{ color: '#2cf6ff', radius: () => 5, angularSpeed: -0.32, height: (t) => Math.sin(t * 4) + Math.sin(t * 2.5) },
	{ color: '#ffe03c', radius: (t) => 7 + Math.sin(t * 0.32), angularSpeed: -0.18, height: (t) => Math.sin(t * 4) + Math.sin(t * 2.5) },
];

/** Colored glowing ghosts wandering around the graveyard. */
export default class Ghost
{
	constructor()
	{
		this.experience = new Experience();
		this.scene = this.experience.scene;
		this.timer = this.experience.time;
		const glowTexture = createGlowTexture();
		this.ghosts = GHOSTS.map((settings) => this.createGhost(settings, glowTexture));
	}

	createGhost(settings, glowTexture)
	{
		const light = new THREE.PointLight(settings.color, 6, 5);
		const glow = new THREE.Sprite(new THREE.SpriteMaterial({
			map: glowTexture,
			color: settings.color,
			transparent: true,
			blending: THREE.AdditiveBlending,
			depthWrite: false,
		}));
		glow.scale.setScalar(0.9);
		light.add(glow);
		this.scene.add(light);
		return { settings, light };
	}

	update()
	{
		const t = this.timer.elapsed;
		for (const { settings, light } of this.ghosts)
		{
			const angle = t * settings.angularSpeed;
			const radius = settings.radius(t);
			light.position.set(Math.cos(angle) * radius, Math.max(settings.height(t), 0) + 0.4, Math.sin(angle) * radius);
		}
	}
}
