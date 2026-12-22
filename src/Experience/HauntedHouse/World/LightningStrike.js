import * as THREE from 'three';
import Experience from '../../Experience';
import EventEmitter from '../../Utils/EventEmitter.js';

const BOLT_SEGMENTS = 24;
const STRIKE_DURATION = 0.35;

/** Random lightning bolts on the horizon with a sky flash and delayed thunder. Emits 'strike'. */
export default class LightningStrikes extends EventEmitter
{
	constructor()
	{
		super();
		this.experience = new Experience();
		this.scene = this.experience.scene;
		this.ressources = this.experience.ressources;
		this.timer = this.experience.time;
		this.nextStrikeAt = Infinity;
		this.strikeStartedAt = -Infinity;
		this.setFlashLight();
		this.setBolt();
		this.setThunder();
	}

	setFlashLight()
	{
		this.flash = new THREE.DirectionalLight('#9fb8ff', 0);
		this.scene.add(this.flash);
	}

	setBolt()
	{
		this.boltMaterial = new THREE.MeshBasicMaterial({
			color: '#d8e4ff',
			transparent: true,
			blending: THREE.AdditiveBlending,
			depthWrite: false,
			fog: false,
		});
		this.bolt = new THREE.Mesh(new THREE.BufferGeometry(), this.boltMaterial);
		this.bolt.visible = false;
		this.scene.add(this.bolt);
	}

	setThunder()
	{
		this.thunder = new THREE.Audio(this.experience.camera.listener);
		this.thunder.setVolume(0.4);
		this.thunder.setBuffer(this.ressources.items.thunderSound);
	}

	scheduleFirstStrike()
	{
		this.nextStrikeAt = this.timer.elapsed + 2;
	}

	createBoltGeometry(top, bottom)
	{
		const path = new THREE.CurvePath();
		let previous = top.clone();
		for (let i = 1; i <= BOLT_SEGMENTS; i++)
		{
			const point = top.clone().lerp(bottom, i / BOLT_SEGMENTS);
			if (i < BOLT_SEGMENTS)
			{
				point.x += (Math.random() - 0.5) * 3;
				point.z += (Math.random() - 0.5) * 3;
			}
			path.add(new THREE.LineCurve3(previous, point));
			previous = point;
		}
		return new THREE.TubeGeometry(path, BOLT_SEGMENTS * 2, 0.12, 4, false);
	}

	strike()
	{
		const angle = Math.random() * Math.PI * 2;
		const distance = 30 + Math.random() * 15;
		const ground = new THREE.Vector3(Math.cos(angle) * distance, 0, Math.sin(angle) * distance);
		const sky = ground.clone().add(new THREE.Vector3((Math.random() - 0.5) * 10, 40, (Math.random() - 0.5) * 10));

		this.bolt.geometry.dispose();
		this.bolt.geometry = this.createBoltGeometry(sky, ground);
		this.flash.position.copy(sky);
		this.strikeStartedAt = this.timer.elapsed;
		this.nextStrikeAt = this.timer.elapsed + 4 + Math.random() * 8;

		this.trigger('strike');
		const thunderDelayMs = 400 + distance * 20;
		setTimeout(() => this.playThunder(), thunderDelayMs);
	}

	playThunder()
	{
		if (this.thunder.isPlaying)
			this.thunder.stop();
		this.thunder.play();
	}

	update()
	{
		if (this.timer.elapsed > this.nextStrikeAt)
			this.strike();

		const strikeAge = this.timer.elapsed - this.strikeStartedAt;
		const isStriking = strikeAge < STRIKE_DURATION;
		const flicker = isStriking ? Math.random() : 0;
		this.bolt.visible = isStriking && flicker > 0.25;
		this.boltMaterial.opacity = flicker;
		this.flash.intensity = flicker * 6;
	}
}
