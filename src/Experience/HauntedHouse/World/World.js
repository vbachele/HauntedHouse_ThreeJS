import * as THREE from 'three';
import Experience from "../../Experience.js"
import Floor from "./Floor.js";
import Environment from "./Environment.js";
import House from "./House.js";
import Graveyard from "./Graveyard.js";
import Ghost from "./Ghost.js";
import Fog from "./Fog.js";
import Bush from "./Bush.js";
import LightningStrikes from "./LightningStrike.js";
import Rain from "./Rain.js";
import Crow from "./Crow.js";
import Moon from "./Moon.js";
import Wind from "./Wind.js";

/** Builds the whole haunted scene once resources are loaded; animations run after start(). */
export default class World
{
	constructor()
	{
		this.experience = new Experience();
		this.ressources = this.experience.ressources;
		this.started = false;
		this.ressources.on('ready', async () =>
		{
			this.build();
			await this.experience.renderer.precompile();
			this.start();
		});
	}

	build()
	{
		this.environment = new Environment();
		this.fog = new Fog();
		this.floor = new Floor();
		this.rain = new Rain();
		this.moon = new Moon();
		this.house = new House();
		this.graveyard = new Graveyard();
		this.bushes = new Bush();
		this.ghosts = new Ghost();
		this.crow = new Crow();
		this.lightningStrike = new LightningStrikes();
		this.wind = new Wind();
		this.crow.setPerches(this.house.house, this.graveyard.gravePositions);
		this.lightningStrike.on('strike', () => this.crow.startle());
	}

	/** Browsers only allow audio after a user gesture: shows a hint until the audio actually runs. */
	unlockAudioOnFirstInteraction()
	{
		const audioContext = THREE.AudioContext.getContext();
		const soundHint = document.querySelector('.soundHint');
		const showHintWhileSuspended = () => soundHint.classList.toggle('visible', audioContext.state !== 'running');
		showHintWhileSuspended();
		audioContext.addEventListener('statechange', showHintWhileSuspended);
		const resumeAudio = () => audioContext.resume();
		window.addEventListener('pointerdown', resumeAudio, { once: true });
		window.addEventListener('keydown', resumeAudio, { once: true });
	}

	start()
	{
		this.experience.canvas.classList.add('visible');
		this.unlockAudioOnFirstInteraction();
		this.experience.camera.flyToScene();
		this.rain.playSound();
		this.wind.start();
		this.crow.startCawing();
		this.lightningStrike.scheduleFirstStrike();
		this.started = true;
	}

	update()
	{
		if (!this.rain)
			return;
		this.wind.update();
		this.rain.update(this.wind.strength);
		if (!this.started)
			return;
		this.house.doorLightUpdate();
		this.ghosts.update();
		this.lightningStrike.update();
		this.crow.update();
	}
}
