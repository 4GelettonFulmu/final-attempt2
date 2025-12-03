# Interactive Halftone Webcam

An interactive art installation that transforms your webcam feed into a dynamic halftone dot matrix. The dots respond to your head movements, enlarging and changing to vibrant colors when you're near them, then smoothly returning to their original black and white state.

## Features

- **Real-time Webcam Capture**: Uses your computer's webcam to capture live video
- **Halftone Dot Matrix**: Converts video to a grid of dots that vary in size based on brightness
- **Head Tracking**: Uses ML5.js face detection to track your head position in real-time
- **Interactive Dots**: Each dot is an independent element that can:
  - Enlarge when your head is near
  - Change to vibrant colors (pink, cyan, golden, purple, orange, green)
  - Move slightly in response to your head movement
  - Smoothly transition back to original state
- **Smooth Animations**: All transitions use easing for organic, fluid movement
- **Glow Effects**: Excited dots emit a soft glow for enhanced visual appeal

## How to Run

### Option 1: Local Web Server (Recommended)

You need to run the project through a web server due to browser security restrictions on webcam access.

Using Python 3:
```bash
python -m http.server 8000
```

Using Python 2:
```bash
python -m SimpleHTTPServer 8000
```

Using Node.js (if you have `http-server` installed):
```bash
npx http-server -p 8000
```

Then open your browser to: `http://localhost:8000`

### Option 2: VS Code Live Server

If you're using Visual Studio Code:
1. Install the "Live Server" extension
2. Right-click on `index.html`
3. Select "Open with Live Server"

## How to Use

1. **Allow Camera Access**: When prompted, grant permission for the browser to access your webcam
2. **Wait for Loading**: The face detection model will load (takes a few seconds)
3. **Interact**: Move your head around the screen and watch the dots react!
   - Move closer to an area to see dots enlarge and change color
   - Move away and watch them smoothly return to normal
   - Try moving quickly or slowly for different effects

## Technical Details

### Technologies Used
- **p5.js**: For canvas rendering and webcam capture
- **ml5.js**: For face detection and head tracking
- **HTML5 Canvas**: For high-performance rendering

### How It Works
1. The webcam captures video at a reduced resolution
2. Each frame is analyzed for brightness values
3. Dots are sized based on the brightness of the corresponding video pixel
4. Face detection identifies your head position (using the nose landmark)
5. Dots calculate their distance to your head
6. Dots within the influence radius (3x head size) become excited:
   - Size increases (up to 3x original)
   - Color shifts to vibrant hues
   - Slight movement away from head position
7. When you move away, dots smoothly return to original state

### Customization

You can modify these variables in `sketch.js` to customize the effect:

- `dotSize`: Base size of dots (default: 8)
- `dotSpacing`: Space between dots (default: 10)
- `vibrantColors`: Array of RGB colors for excited dots
- Influence radius: Currently `headSize * 3` (line 87)
- Animation speeds: `lerp()` values control transition smoothness

## Browser Compatibility

Works best in modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari (may require HTTPS)

## Privacy Note

All video processing happens locally in your browser. No video data is transmitted or stored anywhere.

## Troubleshooting

**Camera not working?**
- Make sure you've granted camera permissions
- Try using HTTPS or localhost
- Check that no other application is using the camera

**Face detection not working?**
- Ensure good lighting
- Face the camera directly
- Wait for the "Loading..." message to disappear
- Check browser console for errors

**Performance issues?**
- Reduce the video resolution in `sketch.js`
- Increase `dotSpacing` for fewer dots
- Close other browser tabs

## Credits

Created using p5.js and ml5.js libraries for creative coding and machine learning.
