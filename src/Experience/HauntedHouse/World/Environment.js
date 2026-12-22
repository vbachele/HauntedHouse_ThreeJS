import * as THREE from 'three';
import Experience from "../../Experience.js";

export const MOON_POSITION = new THREE.Vector3(-15, 12, -20);

/** Cold sky light plus a moonlight that casts the scene shadows. */
export default class Environment
{
	constructor()
	{
		this.experience = new Experience();
		this.scene = this.experience.scene;
		this.setSkyLight();
		this.setMoonLight();
	}

	setSkyLight()
	{
		this.skyLight = new THREE.HemisphereLight('#5a6c99', '#0c0e16', 0.6);
		this.scene.add(this.skyLight);
	}

	setMoonLight()
	{
		this.moonLight = new THREE.DirectionalLight('#9db4e8', 1);
		this.moonLight.position.copy(MOON_POSITION).normalize().multiplyScalar(20);
		this.moonLight.castShadow = true;
		this.moonLight.shadow.mapSize.set(1024, 1024);
		this.moonLight.shadow.camera.left = -10;
		this.moonLight.shadow.camera.right = 10;
		this.moonLight.shadow.camera.top = 10;
		this.moonLight.shadow.camera.bottom = -10;
		this.moonLight.shadow.camera.far = 50;
		this.moonLight.shadow.normalBias = 0.02;
		this.scene.add(this.moonLight);
	}
}
