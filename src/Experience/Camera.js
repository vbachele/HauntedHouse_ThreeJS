import * as THREE from 'three';
import gsap from 'gsap';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import Experience from './Experience.js';

const INTRO_POSITION = new THREE.Vector3(0, 18, 21);
const SCENE_POSITION = new THREE.Vector3(0, 2, 8.5);

export default class Camera
{
	constructor()
	{
		this.experience = new Experience();
		this.sizes = this.experience.sizes;
		this.scene = this.experience.scene;
		this.canvas = this.experience.canvas;
		this.setInstance();
		this.setOrbitControls();
	}

	setInstance()
	{
		this.instance = new THREE.PerspectiveCamera(75, this.sizes.width / this.sizes.height, 0.1, 100)
		this.instance.position.copy(INTRO_POSITION);
		this.scene.add(this.instance);
		this.listener = new THREE.AudioListener();
		this.instance.add(this.listener);
	}

	setOrbitControls()
	{
		this.controls = new OrbitControls(this.instance, this.canvas)
		this.controls.enableDamping = true;
		this.controls.enabled = false;
	}

	/** Flies from the sky down to the house, then hands over to the orbit controls. */
	flyToScene()
	{
		gsap.to(this.instance.position, {
			...SCENE_POSITION,
			duration: 4,
			ease: 'power2.inOut',
			onComplete: () => { this.controls.enabled = true },
		});
	}

	resize()
	{
		this.instance.aspect = this.sizes.width / this.sizes.height;
		this.instance.updateProjectionMatrix();
	}

	update()
	{
		this.controls.update();
	}
}
