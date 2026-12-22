import * as THREE from 'three';
import Experience from '../../Experience.js';

export const NIGHT_COLOR = new THREE.Color('#141a28');

/** Exponential fog matching the sky so the ground edge disappears into the night. */
export default class Fog
{
	constructor()
	{
		this.experience = new Experience();
		this.scene = this.experience.scene;
		this.scene.background = NIGHT_COLOR;
		this.scene.fog = new THREE.FogExp2(NIGHT_COLOR, 0.07);
	}
}
