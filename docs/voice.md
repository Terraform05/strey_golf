Yes, Kokoro-82M is free (Apache 2.0 License). It is arguably the best "bang for your buck" TTS model right now because it’s tiny (82M parameters), incredibly fast, and runs locally in a browser without a server.

To set this up for a broadcast-quality "Ryder Cup" experience, you need more than just the raw voice. You need an Audio Processing Chain to give it that "radio booth" punch and "ducking" (where the crowd noise gets quieter when the announcer speaks).

Here is the implementation guide for you to give to Codex.

1. The Voice Selection
For a professional broadcast feel, you want voices that are authoritative and clear.

Primary Choice: am_michael (American Male - very clear, professional).

Alternative: bm_george (British Male - perfect for that classic prestigious golf vibe).

Deep Tone: am_onyx (Great for a more "bass-heavy" radio voice).

2. Technical Implementation (The Roadmap)
Codex should use kokoro-js (a wrapper for Transformers.js). This allows the model to run in a Web Worker so the UI doesn't freeze.

Step A: The Broadcast Chain (Web Audio API)
Standard TTS sounds "flat." To make it sound like a broadcast, Codex needs to route the audio through these nodes:

High-Pass Filter: Removes "mud" below 100Hz.

Peaking Filter: Boosts the "Proximity Effect" (80Hz–150Hz) for that deep radio voice.

Dynamics Compressor: This is the "secret sauce." It squashes the audio to make it sound professional and consistent.

Step B: The "Ducking" Logic
When the announcer starts talking, the "Ryder Cup Crowd" ambient track should automatically drop by about 15–20dB.

3. Data for Codex (Code Blueprint)
Tell Codex: "Implement Kokoro-82M using kokoro-js with a Web Audio API processing chain for a broadcast effect."

The Audio Graph Logic:

JavaScript

// 1. Setup Context and Nodes
const ctx = new AudioContext();
const announcerGain = ctx.createGain();
const ambientGain = ctx.createGain();

// 2. Broadcast EQ (The "Radio" Sound)
const lowBump = ctx.createBiquadFilter();
lowBump.type = "peaking";
lowBump.frequency.value = 120; // The 'manly' broadcast frequency
lowBump.gain.value = 5; 

const compressor = ctx.createDynamicsCompressor();
compressor.threshold.setValueAtTime(-24, ctx.currentTime);
compressor.knee.setValueAtTime(30, ctx.currentTime);
compressor.ratio.setValueAtTime(12, ctx.currentTime); // High ratio for broadcast punch

// 3. Routing
// [TTS Source] -> lowBump -> compressor -> announcerGain -> Destination
// [Crowd Ambient] -> ambientGain -> Destination
The Ducking Function:

JavaScript

function speakWithDucking(text) {
    const fadeTime = 0.4; // seconds
    // Duck the crowd
    ambientGain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + fadeTime);
    
    // Play TTS
    playTTS(text).onEnded(() => {
        // Bring crowd back up
        ambientGain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + fadeTime);
    });
}