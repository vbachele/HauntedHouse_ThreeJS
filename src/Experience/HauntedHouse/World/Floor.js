import * as THREE from "three";
import Experience from "../../Experience";

/** Random ground position within 12 units of the center, outside the house footprint. */
function randomPositionOutsideHouse()
{
	const angle = Math.random() * Math.PI * 2;
	const radius = 4 + Math.random() * 8;
	return new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
}

export default class Floor
{
	constructor()
	{
		this.experience = new Experience();
		this.scene = this.experience.scene;
		this.ressources = this.experience.ressources;
		this.ressource = this.ressources.items.grassModel.scene;
		this.setGeometry();
		this.setTextures();
		this.setMaterial();
		this.setGrassModel();
		this.setMesh();
	}

	setGeometry()
	{
		this.geometry =  new THREE.PlaneGeometry(60, 60);
	}

	setGrassModel()
	{
		const grassMesh = this.ressource.getObjectByProperty('isMesh', true);
		grassMesh.updateWorldMatrix(true, false);
		const geometry = grassMesh.geometry.clone().applyMatrix4(grassMesh.matrixWorld);
		const count = 100;
		this.grass = new THREE.InstancedMesh(geometry, grassMesh.material, count);
		const dummy = new THREE.Object3D();
		for (let i = 0; i < count; i++)
		{
			dummy.position.copy(randomPositionOutsideHouse());
			dummy.rotation.y = Math.random() * Math.PI * 2;
			dummy.scale.set(Math.random() + 1, Math.random() + 1, 1);
			dummy.updateMatrix();
			this.grass.setMatrixAt(i, dummy.matrix);
		}
		this.scene.add(this.grass);
	}

	setTextures()
	{
		this.texture = {}
		this.texture.color = this.ressources.items.grassColorTexture;
		this.texture.color.colorSpace = THREE.SRGBColorSpace;
		this.texture.color.repeat.set(24, 24);
		this.texture.color.wrapS = THREE.RepeatWrapping;
		this.texture.color.wrapT = THREE.RepeatWrapping;

		this.texture.ambiantOcclusion = this.ressources.items.grassAmbientOcclusionTexture;
		this.texture.ambiantOcclusion.repeat.set(24, 24);
		this.texture.ambiantOcclusion.wrapS = THREE.RepeatWrapping;
		this.texture.ambiantOcclusion.wrapT = THREE.RepeatWrapping;

		this.texture.normal = this.ressources.items.grassNormalTexture;
		this.texture.normal.repeat.set(24, 24);
		this.texture.normal.wrapS = THREE.RepeatWrapping;
		this.texture.normal.wrapT = THREE.RepeatWrapping;


	}

	setMaterial()
	{
		this.material = new THREE.MeshStandardMaterial({
			map: this.texture.color, // color texture
			aoMap: this.texture.ambiantOcclusion, // ambient occlusion texture (darken the corners)
			normalMap: this.texture.normal, // normal texture (add some details)
		});
	}

	setMesh()
	{
		this.mesh = new THREE.Mesh(this.geometry, this.material);
		this.mesh.rotation.x = - Math.PI * 0.5;
		this.mesh.position.y = 0;
		this.mesh.receiveShadow = true;
		this.scene.add(this.mesh);
	}
}