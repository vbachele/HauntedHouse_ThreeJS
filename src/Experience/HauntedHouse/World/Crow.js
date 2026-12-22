import * as THREE from 'three';
import gsap from 'gsap';
import Experience from '../../Experience.js';

const CIRCLE_RADIUS = 6;
const CIRCLE_HEIGHT = 4.5;
const ANGULAR_SPEED = 0.35;
const BANK_ANGLE = 0.35;
const FLIGHT_DURATION = 3.5;
const CAMERA_SCARE_DISTANCE = 3;
const FLYING_PITCH = Math.PI * 0.5;
const ROOF_PERCH_SPOTS = [new THREE.Vector2(-2.5, 1.5), new THREE.Vector2(2.2, -1), new THREE.Vector2(0.5, 2)];

/** A crow circling the house, landing on the roof or graves, scared away by thunder or the camera. */
export default class Crow
{
	constructor()
	{
		this.experience = new Experience();
		this.scene = this.experience.scene;
		this.ressources = this.experience.ressources;
		this.timer = this.experience.time;
		this.camera = this.experience.camera.instance;
		this.angle = 0;
		this.state = 'circling';
		this.stateEndsAt = Infinity;
		this.nextCawAt = Infinity;
		this.setCrow();
		this.setSound();
	}

	setCrow()
	{
		this.model = this.ressources.items.crowModel.scene.clone();
		this.model.scale.setScalar(3);
		this.model.rotation.x = FLYING_PITCH;
		this.crow = new THREE.Group();
		this.crow.add(this.model);
		this.scene.add(this.crow);
	}

	setSound()
	{
		this.sound = new THREE.PositionalAudio(this.experience.camera.listener);
		this.sound.setBuffer(this.ressources.items.crowSound);
		this.sound.setRefDistance(4);
		this.sound.setVolume(0.6);
		this.crow.add(this.sound);
	}

	/** Perch spots: a few points on the roof (found by raycasting the house) and the top of some graves. */
	setPerches(house, gravePositions)
	{
		house.updateMatrixWorld(true);
		const raycaster = new THREE.Raycaster();
		const down = new THREE.Vector3(0, -1, 0);
		const roofPerches = ROOF_PERCH_SPOTS.flatMap((spot) =>
		{
			raycaster.set(new THREE.Vector3(spot.x, 20, spot.y), down);
			const hit = raycaster.intersectObject(house, true)[0];
			return hit ? [hit.point] : [];
		});
		const gravePerches = gravePositions.slice(0, 3).map((position) => new THREE.Vector3(position.x, 0.7, position.z));
		this.perches = [...roofPerches, ...gravePerches];
	}

	startCawing()
	{
		this.nextCawAt = this.timer.elapsed + 1;
		this.stateEndsAt = this.timer.elapsed + 8;
	}

	/** One to three caws, each with a slightly different pitch. */
	caw()
	{
		if (!this.sound.isPlaying)
		{
			this.sound.setPlaybackRate(0.85 + Math.random() * 0.3);
			this.sound.play();
		}
		const isCawSeries = Math.random() < 0.4;
		this.nextCawAt = this.timer.elapsed + (isCawSeries ? 0.5 : 4 + Math.random() * 8);
	}

	circlePosition(angle)
	{
		return new THREE.Vector3(
			Math.cos(angle) * CIRCLE_RADIUS,
			CIRCLE_HEIGHT + Math.sin(this.timer.elapsed * 0.8) * 0.4,
			Math.sin(angle) * CIRCLE_RADIUS,
		);
	}

	/** Flies along a curve that rises above the straight path between both points. */
	flyTo(target, onArrival)
	{
		const start = this.crow.position.clone();
		const control = start.clone().lerp(target, 0.5);
		control.y = Math.max(start.y, target.y) + 1.5;
		const curve = new THREE.QuadraticBezierCurve3(start, control, target);
		const progress = { value: 0 };
		this.state = 'flying';
		gsap.to(this.model.rotation, { x: FLYING_PITCH, duration: 0.4 });
		gsap.to(progress, {
			value: 1,
			duration: FLIGHT_DURATION,
			ease: 'power1.inOut',
			onUpdate: () => this.followCurve(curve, progress.value),
			onComplete: onArrival,
		});
	}

	followCurve(curve, t)
	{
		const position = curve.getPointAt(t);
		const tangent = curve.getTangentAt(t);
		this.crow.position.copy(position);
		this.crow.lookAt(position.add(tangent));
	}

	land()
	{
		const perch = this.perches[Math.floor(Math.random() * this.perches.length)];
		this.flyTo(perch, () =>
		{
			this.state = 'perched';
			this.stateEndsAt = this.timer.elapsed + 6 + Math.random() * 8;
			this.crow.rotation.set(0, Math.random() * Math.PI * 2, 0);
			gsap.to(this.model.rotation, { x: 0, duration: 0.5 });
		});
	}

	takeOff()
	{
		this.caw();
		const perch = this.crow.position;
		const departureAngle = Math.atan2(perch.z, perch.x) + 0.8;
		this.flyTo(this.circlePosition(departureAngle), () =>
		{
			this.angle = departureAngle;
			this.state = 'circling';
			this.stateEndsAt = this.timer.elapsed + 10 + Math.random() * 10;
		});
	}

	/** Thunder makes a perched crow fly away at once. */
	startle()
	{
		if (this.state === 'perched')
			this.takeOff();
	}

	updateCircling()
	{
		this.angle += ANGULAR_SPEED * this.timer.delta;
		const position = this.circlePosition(this.angle);
		const direction = new THREE.Vector3(-Math.sin(this.angle), 0, Math.cos(this.angle));
		this.crow.position.copy(position);
		this.crow.lookAt(position.add(direction));
		this.crow.rotateZ(BANK_ANGLE + Math.sin(this.timer.elapsed * 1.7) * 0.1);
		if (this.timer.elapsed > this.stateEndsAt)
			this.land();
	}

	updatePerched()
	{
		const isCameraClose = this.camera.position.distanceTo(this.crow.position) < CAMERA_SCARE_DISTANCE;
		if (isCameraClose || this.timer.elapsed > this.stateEndsAt)
			this.takeOff();
	}

	update()
	{
		if (this.state === 'circling')
			this.updateCircling();
		else if (this.state === 'perched')
			this.updatePerched();

		if (this.timer.elapsed > this.nextCawAt)
			this.caw();
	}
}
