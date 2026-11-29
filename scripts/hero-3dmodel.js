import * as THREE from "https://esm.sh/three@0.160.0/build/three.module.js";
import { GLTFLoader } from "https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "https://esm.sh/three@0.160.0/examples/jsm/environments/RoomEnvironment.js";

const section = document.getElementById('hero-section');
const container = document.getElementById('hero-container3d');

//Create a Three.JS Scene
const scene = new THREE.Scene();
//create a new camera with positions and angles
const camera = new THREE.PerspectiveCamera(15, section.clientWidth / (section.clientWidth/1.75), 10, 2000);


//Keep track of the mouse position, so we can make the eye move
let pointerX = window.innerWidth / 2;
let pointerY = window.innerHeight / 2;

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
        // Frosted plastic body (Cube_1)
        if (child.name === 'Cube_1') {
        child.material.transmission = 0;
        child.material.opacity = 0.6;
        child.material.transparent = true;
        child.material.color.set(0x303030);
        child.material.roughness = .35;
        }

        // Front PNG only (Cube_2)
        if (child.name === 'Cube_2') {
        child.material.transparent = true;
        child.material.side = THREE.DoubleSide; // Visible from both front and through the back
        child.material.depthWrite = false;
        child.material.polygonOffset = true;
        child.material.polygonOffsetFactor = -4;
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
// renderer.outputEncoding = THREE.sRGBEncoding; // Fixes washed-out/dark glTF colors in r129
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setSize(section.clientWidth, section.clientWidth/1.75);

//Add the renderer to the DOM
container.appendChild(renderer.domElement);

//Set how far the camera will be from the 3D model
camera.position.y = .5;
camera.position.z = 500;

//Add lights to the scene, so we can actually see the 3D model
const topLight = new THREE.DirectionalLight(0xffffff, 1); // (color, intensity)
topLight.position.set(500, 200, 500)
topLight.castShadow = true;
scene.add(topLight);

const ambientLight = new THREE.AmbientLight(0xffffff, 50);
scene.add(ambientLight);

//Render the scene
function animate() {
  requestAnimationFrame(animate);

  // Slowly rotate the model on its vertical axis once loaded
  if (object) {
    object.rotation.y -= 0.003;
  }

  renderer.render(scene, camera);
}


//Add a listener to the window, so we can resize the window and the camera
window.addEventListener("resize", function () {
  camera.aspect = section.clientWidth / section.clientWidth/1.75;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(section.clientWidth, section.clientWidth/1.75);
});

//add mouse position listener, so we can make the head move
document.onpointermove = (e) => {
  pointerX = e.clientX;
  pointerY = e.clientY;
}

//Start the 3D rendering
animate();