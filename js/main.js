export class Camera {
constructor(video, view, onLost) {
this.video = video; this.view = view; this.onLost = onLost;
this.facing = 'user'; this.stream = null; this.request = 0;
}
async start(facing = this.facing) {
if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera needs HTTPS and a current browser.');
this.stop();
const id = ++this.request;
const stream = await navigator.mediaDevices.getUserMedia({
audio: false,
video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } }
});
const drop = () => stream.getTracks().forEach(t => t.stop());
if (id !== this.request) { drop(); return false; }
this.stream = stream;
this.video.srcObject = stream;
try { await this.video.play(); }
catch (e) { if (id !== this.request) return false; this.stop(); throw e; }
if (id !== this.request) return false;
const track = stream.getVideoTracks()[0];
this.facing = facing;
const actual = track.getSettings().facingMode || facing;
this.view.classList.toggle('mirror', actual === 'user');
track.onended = () => { this.stop(); this.onLost(); };
return true;
}
stop() {
this.request++;
this.stream?.getTracks().forEach(t => { t.onended = null; t.stop(); });
this.stream = null;
this.video.srcObject = null;
}
static message(e) {
return {
NotAllowedError: 'Camera permission denied. Allow it in Chrome site settings, then tap Start camera.',
NotFoundError: 'No camera found.',
NotReadableError: 'Camera is busy. Close other camera apps and try again.'
}[e.name] || e.message;
}
}
