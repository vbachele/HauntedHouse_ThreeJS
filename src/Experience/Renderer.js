import * as THREE from 'three';
import Experience from './Experience.js';

export default class Renderer
{
	constructor()
	{
		this.experience = new Experience();
		this.scene = this.experience.scene;
		this.sizes = this.experience.sizes;
		this.canvas = this.experience.canvas;
		this.camera = this.experience.camera;
		this.setInstance();
	}

	setInstance()
	{
		this.instance = new THREE.WebGLRenderer({
			canvas: this.canvas,
			antialias: true,
			powerPreference: 'high-performance',
		});
		this.instance.toneMapping = THREE.ACESFilmicToneMapping
		this.instance.toneMappingExposure = 1
		this.instance.shadowMap.enabled = true
		this.instance.shadowMap.type = THREE.PCFShadowMap
		this.resize();
	}

	/** Compiles every material of the scene so the first frames after Play do not stutter. */
	precompile()
	{
		return this.instance.compileAsync(this.scene, this.camera.instance);
	}

	resize()
	{
		this.instance.setSize(this.sizes.width, this.sizes.height)
		this.instance.setPixelRatio(this.sizes.pixelRatio)
	}

	update()
	{
		this.instance.render(this.scene, this.camera.instance);
	}
}
