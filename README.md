# PushUpCoach

## Step 1 — Camera Only

This is the camera foundation for PushUpCoach.

### Files

- `index.html` — Main application page.
- `styles.css` — Full-screen camera layout and controls.
- `js/main.js` — Camera controls, status, fullscreen and wake lock.
- `js/camera.js` — Camera stream management.

### Current features

- Front camera by default, mirrored. Rear camera is not mirrored.
- Portrait and landscape layouts.
- Full camera frame displayed using `object-fit: contain`.
- Fullscreen toggle and screen wake lock where supported.
- Camera release and recovery when switching apps.
- Camera error messages.

### Requirements

- Android Chrome.
- GitHub Pages HTTPS deployment.
- Camera permission granted.

### Android Chrome testing checklist

- [ ] Start: permission prompt appears, front camera is mirrored.
- [ ] Use rear: rear camera is not mirrored. Switch 10 times.
- [ ] Rotate both ways with each camera: whole frame visible, nothing stretched.
- [ ] Landscape: all three buttons and the status text are readable.
- [ ] Stop: the camera indicator turns off.
- [ ] Go to the home screen: indicator turns off. Return: camera resumes.
- [ ] Tap Use rear and leave Chrome at once. Return: rear camera resumes.
- [ ] Lock and unlock the phone: camera resumes.
- [ ] Press Stop, leave and return: camera stays off.
- [ ] Close the tab: indicator turns off.
- [ ] Open the camera app, then return: camera resumes, or Start works.
- [ ] Deny permission: message appears. Allow it, tap Start: camera opens.
- [ ] Full screen and Exit full work.
- [ ] With the camera on, wait past the screen timeout: screen stays on.

### Development status

Step 1 is awaiting code review and real-device testing.

MediaPipe pose tracking and repetition counting are not included in this step.
