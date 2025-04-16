window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('renderCanvas');
  const engine = new BABYLON.Engine(canvas, true);
  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color3(0.1, 0.1, 0.1); // Dark background

  // Kamera
  const camera = new BABYLON.ArcRotateCamera("camera", Math.PI / 2.5, Math.PI / 3, 15, new BABYLON.Vector3(0, 10, 0), scene);
  camera.attachControl(canvas, true);

  // Sunlight
  const sunLight = new BABYLON.DirectionalLight("sunLight", new BABYLON.Vector3(-1, -2, -1), scene);
  sunLight.position = new BABYLON.Vector3(1, 40, 20);
  sunLight.intensity = 1.2;

  // Shadow
  const shadowGenerator = new BABYLON.ShadowGenerator(2048, sunLight);
  shadowGenerator.useBlurExponentialShadowMap = true;
  shadowGenerator.blurKernel = 16;
  shadowGenerator.setDarkness(0.4);

  // Ground
  const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 10, height: 10 }, scene);
  ground.receiveShadows = true;

  // Ambient Light Model
  const ambientLight = new BABYLON.HemisphericLight("ambient", new BABYLON.Vector3(100, 1, 100), scene); // Otak-atik light
  ambientLight.intensity = 0.7; // nilai ideal biasanya 0.1 - 0.3
  
  
  // Skybox 
  const skybox = BABYLON.MeshBuilder.CreateBox("skyBox", { size: 100 }, scene);
  const skyboxMaterial = new BABYLON.StandardMaterial("skyBoxMaterial", scene);
  skyboxMaterial.backFaceCulling = false;
  skyboxMaterial.disableLighting = true;
  skyboxMaterial.diffuseColor = new BABYLON.Color3(0, 0, 0);
  skyboxMaterial.specularColor = new BABYLON.Color3(0, 0, 0);
  skyboxMaterial.emissiveColor = new BABYLON.Color3(0.5, 0.7, 1); // Soft blue sky
  skybox.material = skyboxMaterial;

  // Load model
  const modelPath = "assets/";
  const modelName = "scene.gltf"; // bisa ganti jadi "model.glb" atau "model.gltf"

  BABYLON.SceneLoader.ImportMesh(null, modelPath, modelName, scene, (meshes, particleSystems, skeletons, animationGroups) => {
    meshes.forEach(mesh => {
      if (mesh !== ground && mesh !== skybox) {
        mesh.position.y = 0;
        mesh.receiveShadows = true;
  
        if (!mesh.material) {
          const defaultMat = new BABYLON.StandardMaterial("defaultMat", scene);
          defaultMat.diffuseColor = new BABYLON.Color3(0.8, 0.8, 0.8);
          mesh.material = defaultMat;
        }
  
        shadowGenerator.addShadowCaster(mesh);
      }
    });
  
    // Ganti animasi default ke animasi 0-34
    if (animationGroups.length >= 0) {
      // Stop semua animasi dulu
      animationGroups.forEach(group => group.stop());
  
      // Mulai animasi (index ke-0)
      animationGroups[9].start(true); // true = looping
    }
  
    // Animasi rotasi
    scene.registerBeforeRender(() => {
      meshes.forEach(mesh => {
        mesh.rotation.y += 0; //ubah value rotasi
      });
    });
  
    // Interaktif: klik untuk ubah warna mesh
    scene.onPointerObservable.add(pointerInfo => {
      if (pointerInfo.type === BABYLON.PointerEventTypes.POINTERPICK) {
        const pickedMesh = pointerInfo.pickInfo.pickedMesh;
        if (pickedMesh && meshes.includes(pickedMesh)) {
          const newMat = new BABYLON.StandardMaterial("mat", scene);
          newMat.diffuseColor = new BABYLON.Color3(Math.random(), Math.random(), Math.random());
          pickedMesh.material = newMat;
        }
      }
    });
  
    // Fokus kamera ke model
    if (meshes.length > 0) {
      const center = meshes[0].getBoundingInfo().boundingBox.centerWorld;
      camera.setTarget(center);
    }
  }, null, (scene, message) => {
    console.error("Error loading model:", message);
  });
  

  // Render loop
  engine.runRenderLoop(() => {
    scene.render();
  });

  // Resize handler
  window.addEventListener('resize', () => {
    engine.resize();
  });
});