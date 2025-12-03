// Global variables
let video;
let faceapi;
let detections = [];
let dots = [];
let dotSize = 8;
let dotSpacing = 10;
let cols, rows;
let ready = false;

// Head position tracking
let headX = -1000;
let headY = -1000;
let headSize = 0;

// Vibrant colors for interaction
const vibrantColors = [
    [255, 50, 100],   // Hot pink
    [100, 255, 200],  // Cyan
    [255, 200, 50],   // Golden
    [150, 100, 255],  // Purple
    [255, 100, 50],   // Orange
    [50, 255, 150],   // Green
    [255, 150, 200],  // Light pink
    [100, 200, 255]   // Light blue
];

class Dot {
    constructor(x, y, index) {
        this.x = x;
        this.y = y;
        this.index = index;

        // Original properties
        this.originalSize = dotSize;
        this.originalColor = [255, 255, 255]; // Will be updated each frame

        // Current animated properties
        this.currentSize = dotSize;
        this.currentColor = [255, 255, 255];
        this.targetSize = dotSize;
        this.targetColor = [255, 255, 255];

        // Animation properties
        this.excitement = 0; // 0 to 1, how close the head is
        this.targetExcitement = 0;
        this.velocityX = 0;
        this.velocityY = 0;
        this.offsetX = 0;
        this.offsetY = 0;

        // Random color assignment for variety
        this.colorIndex = floor(random(vibrantColors.length));
    }

    update(brightness) {
        // Update original color based on video brightness
        this.originalColor = [brightness, brightness, brightness];
        this.originalSize = map(brightness, 0, 255, 2, dotSize);

        // Calculate distance to head
        let d = dist(this.x, this.y, headX, headY);
        let influenceRadius = headSize * 3; // Area of influence

        // Calculate target excitement based on distance
        if (d < influenceRadius) {
            this.targetExcitement = map(d, 0, influenceRadius, 1, 0);
            this.targetExcitement = constrain(this.targetExcitement, 0, 1);
        } else {
            this.targetExcitement = 0;
        }

        // Smooth excitement transition
        this.excitement = lerp(this.excitement, this.targetExcitement, 0.1);

        // Calculate target properties based on excitement
        if (this.excitement > 0.01) {
            // Enlarge the dot
            let sizeMultiplier = map(this.excitement, 0, 1, 1, 3);
            this.targetSize = this.originalSize * sizeMultiplier;

            // Blend towards vibrant color
            let vibrant = vibrantColors[this.colorIndex];
            this.targetColor = [
                lerp(this.originalColor[0], vibrant[0], this.excitement),
                lerp(this.originalColor[1], vibrant[1], this.excitement),
                lerp(this.originalColor[2], vibrant[2], this.excitement)
            ];

            // Add slight movement towards/away from head
            let angle = atan2(this.y - headY, this.x - headX);
            let pushForce = this.excitement * 0.5;
            this.velocityX += cos(angle) * pushForce;
            this.velocityY += sin(angle) * pushForce;
        } else {
            // Return to original state
            this.targetSize = this.originalSize;
            this.targetColor = [...this.originalColor];
        }

        // Apply velocity with damping
        this.velocityX *= 0.9;
        this.velocityY *= 0.9;
        this.offsetX += this.velocityX;
        this.offsetY += this.velocityY;

        // Pull back to original position
        this.offsetX *= 0.95;
        this.offsetY *= 0.95;

        // Smooth size and color transitions
        this.currentSize = lerp(this.currentSize, this.targetSize, 0.15);
        this.currentColor[0] = lerp(this.currentColor[0], this.targetColor[0], 0.15);
        this.currentColor[1] = lerp(this.currentColor[1], this.targetColor[1], 0.15);
        this.currentColor[2] = lerp(this.currentColor[2], this.targetColor[2], 0.15);
    }

    display() {
        push();
        translate(this.offsetX, this.offsetY);

        // Add glow effect when excited
        if (this.excitement > 0.3) {
            let glowSize = this.currentSize * 1.5;
            let glowAlpha = map(this.excitement, 0.3, 1, 0, 100);
            fill(this.currentColor[0], this.currentColor[1], this.currentColor[2], glowAlpha);
            noStroke();
            circle(this.x, this.y, glowSize);
        }

        // Draw main dot
        fill(this.currentColor[0], this.currentColor[1], this.currentColor[2]);
        noStroke();
        circle(this.x, this.y, this.currentSize);

        pop();
    }
}

function setup() {
    createCanvas(640, 480);

    // Calculate grid dimensions
    cols = floor(width / dotSpacing);
    rows = floor(height / dotSpacing);

    // Initialize video capture
    video = createCapture(VIDEO);
    video.size(cols, rows);
    video.hide();

    // Initialize dots grid
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            let dotX = x * dotSpacing + dotSpacing / 2;
            let dotY = y * dotSpacing + dotSpacing / 2;
            dots.push(new Dot(dotX, dotY, y * cols + x));
        }
    }

    // Initialize face detection
    const detectionOptions = {
        withLandmarks: true,
        withDescriptors: false,
        minConfidence: 0.5,
        MODEL_URLS: {
            Mobilenetv1Model: 'https://raw.githubusercontent.com/ml5js/ml5-data-and-models/main/models/faceapi/ssd_mobilenetv1_model-weights_manifest.json',
            FaceLandmarkModel: 'https://raw.githubusercontent.com/ml5js/ml5-data-and-models/main/models/faceapi/face_landmark_68_model-weights_manifest.json',
        }
    };

    faceapi = ml5.faceApi(video, detectionOptions, modelReady);
}

function modelReady() {
    console.log('Face detection model ready!');
    document.getElementById('loading').classList.add('hidden');
    ready = true;
    detectFaces();
}

function detectFaces() {
    faceapi.detect(gotFaces);
}

function gotFaces(error, results) {
    if (error) {
        console.log(error);
        return;
    }

    detections = results;

    // Update head position
    if (detections.length > 0) {
        let face = detections[0];

        // Get nose position (landmark 30 is approximately the nose)
        if (face.parts && face.parts.nose) {
            let nose = face.parts.nose[3]; // Middle of nose

            // Map from video coordinates to canvas coordinates
            headX = map(nose._x, 0, video.width, 0, width);
            headY = map(nose._y, 0, video.height, 0, height);

            // Flip horizontally for mirror effect
            headX = width - headX;
        }

        // Estimate head size from bounding box
        let box = face.alignedRect._box;
        let boxWidth = map(box._width, 0, video.width, 0, width);
        let boxHeight = map(box._height, 0, video.height, 0, height);
        headSize = (boxWidth + boxHeight) / 2;
    }

    detectFaces();
}

function draw() {
    background(0);

    if (!ready) {
        return;
    }

    // Load video pixels
    video.loadPixels();

    // Update and display dots
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            let index = y * cols + x;

            // Get brightness from video (flipped horizontally)
            let pixelX = cols - 1 - x;
            let pixelIndex = (y * video.width + pixelX) * 4;

            // Calculate brightness
            let r = video.pixels[pixelIndex];
            let g = video.pixels[pixelIndex + 1];
            let b = video.pixels[pixelIndex + 2];
            let brightness = (r + g + b) / 3;

            // Update dot
            dots[index].update(brightness);
        }
    }

    // Display all dots
    for (let dot of dots) {
        dot.display();
    }

    // Optional: Draw head position indicator for debugging
    // if (headX > 0 && headY > 0) {
    //     noFill();
    //     stroke(255, 0, 0);
    //     circle(headX, headY, headSize * 2);
    // }
}
