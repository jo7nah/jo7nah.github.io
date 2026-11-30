import * as THREE from "https://esm.sh/three@0.160.0/build/three.module.js";
import { GLTFLoader } from "https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";

const section = document.getElementById('hero-section');
const container = document.getElementById('hero-container3d');

//Create a Three.JS Scene
const scene = new THREE.Scene();
//create a new camera with positions and angles
const camera = new THREE.PerspectiveCamera(15, section.clientWidth / Math.min(Math.max(section.clientWidth, 400), 550), 10, 2000);

//Keep the 3D object on a global variable so we can access it later
let object;

//Set which object to render
let objToRender = 'hero';


//Instantiate a loader for the .gltf file
const loader = new GLTFLoader();

//Load the file
loader.load(
  `./models/${objToRender}/scene.gltf`,
  function (gltf) {
    object = gltf.scene;
    object.rotation.y = 4.7;
    
    object.traverse((child) => {
    if (child.isMesh && child.material) {
        // plastic body (Cube_1)
        if (child.name === 'Cube_1') {
        child.material.color.set(0x202020);
        }

        // Front PNG only (Cube_2)
        if (child.name === 'Cube_2') {
        child.material.transparent = true;
        child.material.depthWrite = false;
        child.material.polygonOffset = true;
        child.material.polygonOffsetUnits = -4;
        }
    }
  });

    scene.add(object);
  },
  function (xhr) {
    console.log((xhr.loaded / xhr.total * 100) + '% loaded');
  },
  function (error) {
    console.error(error);
  }
);

//Instantiate a new renderer and set its size
const renderer = new THREE.WebGLRenderer({ alpha: true }); //Alpha: true allows for the transparent background
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setSize(section.clientWidth, Math.min(Math.max(section.clientWidth, 400), 550));

//Add the renderer to the DOM
container.appendChild(renderer.domElement);


let isDragging = false;
let previousMouseX = 0;
const dragSpeed = 0.008;
let rotationSpeed = 0.003;

renderer.domElement.style.cursor = 'grab';
renderer.domElement.style.touchAction = 'pan-y'; // Allows vertical page scrolling on touch devices

renderer.domElement.addEventListener('pointerdown', (e) => {
  isDragging = true;
  previousMouseX = e.clientX;
  renderer.domElement.style.cursor = 'grabbing';
  renderer.domElement.setPointerCapture(e.pointerId);
  rotationSpeed = 0;
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (!isDragging || !object) return;

  const deltaX = e.clientX - previousMouseX;
  object.rotation.y += deltaX * dragSpeed;
  previousMouseX = e.clientX;
});

function stopDragging(e) {
  if (!isDragging) return;
  isDragging = false;
  renderer.domElement.style.cursor = 'grab';
  if (e.pointerId !== undefined) {
    renderer.domElement.releasePointerCapture(e.pointerId);
  }
  rotationSpeed = 0.003;
}

renderer.domElement.addEventListener('pointerup', stopDragging);
renderer.domElement.addEventListener('pointercancel', stopDragging);

//Set how far the camera will be from the 3D model
camera.position.y = .5;
camera.position.z = 500;

//Add lights to the scene, so we can actually see the 3D model
const topLight = new THREE.DirectionalLight(0xffffff, 1); // (color, intensity)
topLight.position.set(500, 200, 500)
topLight.castShadow = true;
scene.add(topLight);

const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

//Render the scene
function animate() {
  requestAnimationFrame(animate);

  // Slowly rotate the model on its vertical axis once loaded
  if (object) {
    object.rotation.y -= rotationSpeed;
  }

  renderer.render(scene, camera);
}


//Add a listener to the window, so we can resize the window and the camera
window.addEventListener("resize", function () {
  camera.aspect = section.clientWidth / Math.min(Math.max(section.clientWidth, 400), 550);
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(section.clientWidth, Math.min(Math.max(section.clientWidth, 400), 550));
});

//Start the 3D rendering
animate();