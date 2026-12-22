import * as THREE from 'three'
import Time from './Utils/Time.js'
import Sizes from './Utils/Sizes.js'
import Renderer from './Renderer.js';
import Camera from './Camera.js';
import World from './HauntedHouse/World/World.js';
import sources from './sources.js';
import Ressources from './Utils/Ressources.js';

let instance = null;

/** Singleton holding the scene, the loop and every part of the experience. */
export default class Experience
{
	constructor(canvas)
	{
		if (instance)
			return instance
		instance = this;

		this.canvas = canvas;
		this.time = new Time();
		this.scene = new THREE.Scene();
		this.ressources = new Ressources(sources);
		this.sizes = new Sizes();
		this.camera = new Camera();
		this.renderer = new Renderer();
		this.world = new World();

		this.sizes.on('resize', () => this.resize())
		this.time.on('tick', () => this.update())
	}

	resize()
	{
		this.camera.resize();
		this.renderer.resize();
	}

	update()
	{
		this.camera.update();
		this.world.update();
		this.renderer.update();
	}
}
