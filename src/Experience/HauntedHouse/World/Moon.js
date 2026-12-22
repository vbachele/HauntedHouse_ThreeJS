import * as THREE from 'three';
import Experience from '../../Experience';
import { MOON_POSITION } from './Environment.js';

/** Creates a soft radial gradient texture used for glows. */
export function createGlowTexture()
{
	const canvas = document.createElement('canvas');
	canvas.width = 128;
	canvas.height = 128;
	const context = canvas.getContext('2d');
	const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
	gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
	gradient.addColorStop(0.25, 'rgba(255, 255, 255, 0.35)');
	gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
	context.fillStyle = gradient;
	context.fillRect(0, 0, 128, 128);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	return texture;
}

/** Unlit moon with a halo, placed far away in the sky. */
export default class Moon
{
	constructor()
	{
		this.experience = new Experience();
		this.scene = this.experience.scene;
		this.ressources = this.experience.ressources;
		this.setMoon();
		this.setHalo();
	}

	setMoon()
	{
		this.moon = this.ressources.items.moonModel.scene.clone();
		this.moon.scale.setScalar(0.4);
		this.moon.position.copy(MOON_POSITION);
		this.moon.traverse((child) =>
		{
			if (child.isMesh)
				child.material = new THREE.MeshBasicMaterial({ map: child.material.map, color: '#e8ecf5', fog: false });
		});
		this.scene.add(this.moon);
	}

	setHalo()
	{
		const material = new THREE.SpriteMaterial({
			map: createGlowTexture(),
			color: '#9fb6ff',
			transparent: true,
			opacity: 0.5,
			blending: THREE.AdditiveBlending,
			depthWrite: false,
			fog: false,
		});
		this.halo = new THREE.Sprite(material);
		this.halo.scale.setScalar(12);
		this.halo.position.copy(MOON_POSITION);
		this.scene.add(this.halo);
	}
}
