import * as THREE from 'three';
import Experience from "../../Experience.js";

/** The ruined house, with a warm flickering light above its door. */
export default class House
{
	constructor()
	{
		this.experience = new Experience();
		this.scene = this.experience.scene;
		this.timer = this.experience.time;
		this.ressources = this.experience.ressources;
		this.setHouse();
		this.setDoorLight();
	}

	setHouse()
	{
		this.house = this.ressources.items.houseModel.scene.clone();
		this.house.scale.setScalar(0.4);
		this.house.position.set(0, 0.2, 0);
		this.house.traverse((child) =>
		{
			child.castShadow = true;
			child.receiveShadow = true;
		});
		this.scene.add(this.house);
	}

	setDoorLight()
	{
		this.doorLight = new THREE.PointLight('#ff7d46', 4, 7);
		this.doorLight.position.set(0, 2.2, 2.5);
		this.scene.add(this.doorLight);
	}

	/** Candle-like flicker with rare short blackouts. */
	doorLightUpdate()
	{
		const t = this.timer.elapsed;
		const flicker = 0.8 + Math.sin(t * 9) * Math.sin(t * 23.7) * 0.2;
		const isBlackout = Math.sin(t * 0.7) * Math.sin(t * 3.1) > 0.85;
		this.doorLight.intensity = isBlackout ? 0.3 : 4 * flicker;
	}
}
