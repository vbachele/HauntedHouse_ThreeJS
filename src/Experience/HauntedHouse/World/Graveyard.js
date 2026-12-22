import * as THREE from "three";
import Experience from "../../Experience";

export default class Graveyard
{
	constructor()
	{
		this.experience = new Experience();
		this.scene = this.experience.scene;
		this.ressources = this.experience.ressources;
		this.setGeometry();
		this.setMaterial();
		this.setMeshes();
	}

	setGeometry()
	{
		this.graveGeometry = new THREE.BoxGeometry(0.6, 0.8, 0.2);

	}

	setMaterial()
	{
		this.ressources.items.graveyardColorTexture.colorSpace = THREE.SRGBColorSpace;
		this.graveMaterial = new THREE.MeshStandardMaterial({
			map: this.ressources.items.graveyardColorTexture, // color texture
			aoMap: this.ressources.items.graveyardAmbientOcclusionTexture, // ambient occlusion texture (darken the corners)
			normalMap: this.ressources.items.graveyardNormalTexture, // normal texture (add some details)
			roughnessMap: this.ressources.items.graveyardRoughnessTexture, // roughness texture (add some roughness)
		});
	}

	setMeshes()
	{
		const count = 50;
		this.graves = new THREE.InstancedMesh(this.graveGeometry, this.graveMaterial, count);
		this.graves.castShadow = true;
		const dummy = new THREE.Object3D();
		this.gravePositions = [];
		for(let i = 0; i < count; i++)
		{
			const angle = Math.random() * Math.PI * 2;
			const radius = 3 + Math.random() * 6;
			dummy.position.set(Math.sin(angle) * radius, 0.3, Math.cos(angle) * radius);
			dummy.rotation.y = (Math.random() - 0.5) * 0.4;
			dummy.rotation.z = (Math.random() - 0.5) * 0.4;
			dummy.updateMatrix();
			this.graves.setMatrixAt(i, dummy.matrix);
			this.gravePositions.push(dummy.position.clone());
		}
		this.scene.add(this.graves);
	}
}
