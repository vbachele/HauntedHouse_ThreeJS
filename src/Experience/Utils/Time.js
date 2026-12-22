import * as THREE from 'three'
import EventEmitter from './EventEmitter.js'

/** Drives the render loop and exposes elapsed and delta time in seconds. */
export default class Time extends EventEmitter
{
	constructor()
	{
		super()
		this.timer = new THREE.Timer()
		this.timer.connect(document)
		this.elapsed = 0
		this.delta = 0
		this.tick = this.tick.bind(this)
		requestAnimationFrame(this.tick)
	}

	tick(timestamp)
	{
		requestAnimationFrame(this.tick)
		this.timer.update(timestamp)
		this.elapsed = this.timer.getElapsed()
		this.delta = this.timer.getDelta()
		this.trigger('tick')
	}
}
