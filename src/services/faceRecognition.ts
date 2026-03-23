import * as faceapi from 'face-api.js';

const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';

export async function loadModels() {
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
  ]);
}

export async function getFullFaceDescription(blob: Blob | HTMLVideoElement | HTMLImageElement) {
  const options = new faceapi.TinyFaceDetectorOptions();
  const fullDesc = await faceapi
    .detectAllFaces(blob as any, options)
    .withFaceLandmarks()
    .withFaceDescriptors();
  return fullDesc;
}

export async function createMatcher(faceProfiles: { label: string; descriptors: Float32Array[] }[]) {
  const labeledDescriptors = faceProfiles.map(
    profile => new faceapi.LabeledFaceDescriptors(profile.label, profile.descriptors)
  );
  return new faceapi.FaceMatcher(labeledDescriptors, 0.6);
}
