import * as THREE from 'three';
import EventEmitter from "./EventEmitter.js";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/** Loads every source, emits 'progress' (0 to 1) after each file and 'ready' when all are loaded. */
export default class Ressources extends EventEmitter
{
	constructor(sources)
	{
		super();
		this.sources = sources;
		this.items = {};
		this.loaded = 0;
		this.setLoaders();
		this.startLoading();
	}

	setLoaders()
	{
		const gltfLoader = new GLTFLoader();
		gltfLoader.setMeshoptDecoder(MeshoptDecoder);
		this.loaders = {
			gltfModel: gltfLoader,
			texture: new THREE.TextureLoader(),
			audio: new THREE.AudioLoader(),
		};
	}

	startLoading()
	{
		for (const source of this.sources)
		{
			this.loaders[source.type].load(source.path, (file) => this.sourceLoaded(source, file));
		}
	}

	sourceLoaded(source, file)
	{
		this.items[source.name] = file;
		this.loaded++;
		this.trigger('progress', [this.loaded / this.sources.length]);
		if (this.loaded === this.sources.length)
			this.trigger('ready');
	}
}
